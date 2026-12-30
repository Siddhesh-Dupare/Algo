import ast
from pathlib import Path

from .Initializer import Initializer


class PythonTracer:
    @staticmethod
    def _if_conditions(source_text: str) -> dict[int, ast.expr]:
        tree = ast.parse(source_text)
        return {
            node.lineno: node.test
            for node in ast.walk(tree)
            if isinstance(node, ast.If)
        }

    @staticmethod
    def _describe_condition(condition: ast.expr) -> str:
        return ast.unparse(condition)

    @staticmethod
    def _typed_value(value: str) -> dict:
        try:
            parsed = ast.literal_eval(value)
        except (ValueError, SyntaxError):
            if value == "set()":
                return {"type": "set", "value": []}
            return {"type": "unknown", "value": value}

        if parsed is None:
            value_type = "null"
        elif isinstance(parsed, bool):
            value_type = "bool"
        elif isinstance(parsed, int):
            value_type = "int"
        elif isinstance(parsed, float):
            value_type = "float"
        elif isinstance(parsed, str):
            value_type = "string"
        elif isinstance(parsed, list):
            value_type = "array"
        elif isinstance(parsed, tuple):
            value_type = "tuple"
            parsed = list(parsed)
        elif isinstance(parsed, set):
            value_type = "set"
            parsed = sorted(parsed, key=repr)
        elif isinstance(parsed, dict):
            value_type = "dict"
        else:
            value_type = "unknown"

        if value_type in {"null", "bool", "int", "float", "string"}:
            return {
                "type": "variable",
                "data-type": value_type,
                "value": parsed,
            }

        return {"type": value_type, "value": parsed}

    @staticmethod
    def _condition_result(
        initializer: Initializer, condition: ast.expr, frame_id: int
    ) -> bool:
        expression = f"bool({ast.unparse(condition)})"
        sequence = initializer.send(
            "evaluate",
            {
                "expression": expression,
                "frameId": frame_id,
                "context": "watch",
            },
        )
        response = initializer.wait_for_response(sequence)
        result = response.get("body", {}).get("result")
        if result not in {"True", "False"}:
            raise RuntimeError(
                f"Could not evaluate if condition {ast.unparse(condition)!r}: {result!r}"
            )
        return result == "True"

    @staticmethod
    def _indexed_iterables(
        source_text: str,
    ) -> list[
        tuple[int, int, str, str, int, int | None, bool, tuple[str, ...], bool]
    ]:
        tree = ast.parse(source_text)
        indexed_iterables = []

        for node in ast.walk(tree):
            if not isinstance(node, ast.For):
                continue

            index_name = None
            iterable_name = None
            start_index = 0
            iteration_line = None
            inferred_index = False
            loop_variables = ()
            range_iterator = False

            if (
                isinstance(node.iter, ast.Call)
                and isinstance(node.iter.func, ast.Attribute)
                and node.iter.func.attr == "items"
                and isinstance(node.iter.func.value, ast.Name)
                and isinstance(node.target, (ast.Tuple, ast.List))
                and node.target.elts
                and isinstance(node.target.elts[0], ast.Name)
            ):
                index_name = node.target.elts[0].id
                iterable_name = node.iter.func.value.id
                loop_variables = tuple(
                    target.id
                    for target in node.target.elts
                    if isinstance(target, ast.Name)
                )
                iteration_line = node.body[0].lineno if node.body else None
                inferred_index = True
            elif (
                isinstance(node.iter, ast.Call)
                and isinstance(node.iter.func, ast.Attribute)
                and node.iter.func.attr in {"keys", "values"}
                and isinstance(node.iter.func.value, ast.Name)
                and isinstance(node.target, ast.Name)
            ):
                index_name = node.target.id
                iterable_name = node.iter.func.value.id
                loop_variables = (node.target.id,)
                iteration_line = node.body[0].lineno if node.body else None
                inferred_index = True
            elif (
                isinstance(node.iter, ast.Call)
                and isinstance(node.iter.func, ast.Name)
                and node.iter.func.id == "enumerate"
                and node.iter.args
                and isinstance(node.iter.args[0], ast.Name)
                and isinstance(node.target, (ast.Tuple, ast.List))
                and len(node.target.elts) >= 2
                and isinstance(node.target.elts[0], ast.Name)
            ):
                index_name = node.target.elts[0].id
                iterable_name = node.iter.args[0].id
                loop_variables = tuple(
                    target.id
                    for target in node.target.elts
                    if isinstance(target, ast.Name)
                )
                start_arg = node.iter.args[1] if len(node.iter.args) > 1 else None
                if start_arg is None:
                    start_arg = next(
                        (
                            keyword.value
                            for keyword in node.iter.keywords
                            if keyword.arg == "start"
                        ),
                        None,
                    )
                if isinstance(start_arg, ast.Constant) and isinstance(
                    start_arg.value, int
                ):
                    start_index = start_arg.value
            elif (
                isinstance(node.target, ast.Name)
                and isinstance(node.iter, ast.Call)
                and isinstance(node.iter.func, ast.Name)
                and node.iter.func.id == "range"
            ):
                for argument in node.iter.args:
                    if (
                        isinstance(argument, ast.Call)
                        and isinstance(argument.func, ast.Name)
                        and argument.func.id == "len"
                        and argument.args
                        and isinstance(argument.args[0], ast.Name)
                    ):
                        index_name = node.target.id
                        iterable_name = argument.args[0].id
                        loop_variables = (node.target.id,)
                        break
                if index_name is None:
                    index_name = node.target.id
                    iterable_name = ast.unparse(node.iter)
                    loop_variables = (node.target.id,)
                    indexed_name = next(
                        (
                            subscript.value.id
                            for statement in node.body
                            for subscript in ast.walk(statement)
                            if isinstance(subscript, ast.Subscript)
                            and isinstance(subscript.value, ast.Name)
                            and isinstance(subscript.slice, ast.Name)
                            and subscript.slice.id == index_name
                        ),
                        None,
                    )
                    if indexed_name is not None:
                        iterable_name = indexed_name
                    else:
                        range_iterator = True
            elif isinstance(node.target, ast.Name) and isinstance(
                node.iter, ast.Name
            ):
                index_name = node.target.id
                iterable_name = node.iter.id
                loop_variables = (node.target.id,)
                iteration_line = node.body[0].lineno if node.body else None
                inferred_index = True

            if index_name and iterable_name:
                body_end_line = max(
                    (
                        getattr(statement, "end_lineno", statement.lineno)
                        for statement in node.body
                    ),
                    default=node.lineno,
                )
                indexed_iterables.append(
                    (
                        node.lineno,
                        body_end_line,
                        index_name,
                        iterable_name,
                        start_index,
                        iteration_line,
                        inferred_index,
                        loop_variables,
                        range_iterator,
                    )
                )

        return indexed_iterables

    def trace_file(self, source_path: str, max_steps: int = 1000) -> list[dict]:
        source = Path(source_path).resolve()
        if not source.is_file():
            raise FileNotFoundError(f"Source file not found: {source}")
        if source.suffix.lower() != ".py":
            raise ValueError(f"PythonTracer only supports .py files: {source}")

        source_text = source.read_text(encoding="utf-8")
        indexed_iterables = self._indexed_iterables(source_text)
        if_conditions = self._if_conditions(source_text)
        initializer = Initializer()
        iteration_counts = {
            start_line: -1
            for (
                start_line,
                _,
                _,
                _,
                _,
                iteration_line,
                inferred_index,
                _,
                _,
            ) in indexed_iterables
            if inferred_index and iteration_line is not None
        }
        try:
            initializer.initialize("python")
            initializer.send(
                "launch",
                {
                    "program": str(source),
                    "stopOnEntry": True,
                    "justMyCode": True,
                    "console": "internalConsole",
                },
            )
            initializer.wait_for_event({"initialized"})

            source_lines = source_text.splitlines()
            breakpoint_sequence = initializer.send(
                "setBreakpoints",
                {
                    "source": {"name": source.name, "path": str(source)},
                    "breakpoints": [
                        {"line": line_number}
                        for line_number in range(1, len(source_lines) + 1)
                    ],
                },
            )
            initializer.wait_for_response(breakpoint_sequence)

            exception_breakpoints_sequence = initializer.send(
                "setExceptionBreakpoints",
                {"filters": ["uncaught"]},
            )
            initializer.wait_for_response(exception_breakpoints_sequence)

            configuration_sequence = initializer.send("configurationDone")
            initializer.wait_for_response(configuration_sequence)

            frames = []
            has_visible_locals = False
            for _ in range(max_steps):
                event = initializer.wait_for_event(
                    {"stopped", "terminated", "exited"}
                )
                if event["event"] in {"terminated", "exited"}:
                    break

                body = event.get("body", {})
                thread_id = body.get("threadId", 1)

                stack_sequence = initializer.send(
                    "stackTrace", {"threadId": thread_id, "levels": 5}
                )
                stack_response = initializer.wait_for_response(stack_sequence)
                stack_frames = stack_response.get("body", {}).get("stackFrames", [])
                if not stack_frames:
                    break

                top_frame = stack_frames[0]
                scopes_sequence = initializer.send(
                    "scopes", {"frameId": top_frame["id"]}
                )
                scopes_response = initializer.wait_for_response(scopes_sequence)
                scopes = scopes_response.get("body", {}).get("scopes", [])

                locals_map = {}
                for scope in scopes:
                    if scope.get("name") != "Locals":
                        continue

                    variables_sequence = initializer.send(
                        "variables",
                        {"variablesReference": scope["variablesReference"]},
                    )
                    variables_response = initializer.wait_for_response(
                        variables_sequence
                    )
                    for variable in variables_response.get("body", {}).get(
                        "variables", []
                    ):
                        name = variable["name"]
                        if (
                            name not in {"special variables", "function variables"}
                            and not name.startswith("__")
                        ):
                            locals_map[name] = variable["value"]

                if locals_map:
                    has_visible_locals = True

                is_exception = body.get("reason") == "exception"
                if has_visible_locals or is_exception:
                    frame_record = {
                        "step": len(frames),
                        "line": top_frame.get("line"),
                        "function": top_frame.get("name"),
                        "locals": locals_map,
                    }
                    current_line = top_frame.get("line")
                    for (
                        start_line,
                        end_line,
                        index_name,
                        iterable_name,
                        offset,
                        iteration_line,
                        inferred_index,
                        loop_variables,
                        range_iterator,
                    ) in reversed(indexed_iterables):
                        if (
                            current_line is None
                            or not start_line <= current_line <= end_line
                            or (
                                not range_iterator
                                and iterable_name not in locals_map
                            )
                        ):
                            continue

                        if range_iterator:
                            if index_name not in locals_map:
                                continue
                            try:
                                highlight_index = int(locals_map[index_name])
                            except ValueError:
                                continue
                        elif inferred_index:
                            collection_value = locals_map[iterable_name].lstrip()
                            if not collection_value.startswith(("[", "(", "{")):
                                continue
                            if current_line < iteration_line:
                                continue
                            if current_line == iteration_line:
                                iteration_counts[start_line] += 1
                            highlight_index = iteration_counts[start_line]
                            if highlight_index < 0 and not range_iterator:
                                continue
                        else:
                            if index_name not in locals_map:
                                continue
                            try:
                                highlight_index = int(locals_map[index_name]) - offset
                            except ValueError:
                                continue

                        if highlight_index < 0:
                            continue

                        frame_record["highlight"] = {
                            "iterable": iterable_name,
                            "index": highlight_index,
                            "variables": {
                                name: self._typed_value(locals_map[name])
                                for name in loop_variables
                                if name in locals_map
                            },
                        }
                        break

                    condition = if_conditions.get(current_line)
                    if condition is not None:
                        frame_record["condition"] = {
                            "expression": self._describe_condition(
                                condition
                            ),
                            "result": self._condition_result(
                                initializer, condition, top_frame["id"]
                            ),
                        }

                    frame_record["locals"] = {
                        name: self._typed_value(value)
                        for name, value in locals_map.items()
                    }
                if is_exception:
                    error_message = body.get("description", "Exception occurred")
                    frame_record["error"] = {
                        "type": "exception",
                        "message": error_message,
                        "line": top_frame.get("line"),
                    }
                    if body.get("text"):
                        frame_record["error"]["exception"] = body["text"]
                        if body["text"] not in error_message:
                            frame_record["error"]["message"] = (
                                f"{body['text']}: {error_message}"
                            )
                    frames.append(frame_record)
                    break

                if has_visible_locals:
                    frames.append(frame_record)

                continue_sequence = initializer.send(
                    "continue", {"threadId": thread_id}
                )
                initializer.wait_for_response(continue_sequence)

            return frames
        finally:
            initializer.stop_adapter()