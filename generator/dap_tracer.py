import json
import shutil
import subprocess
import sys
import tempfile
from collections import deque
from pathlib import Path


class DAPTracer:
    def __init__(self):
        self.proc = None
        self.seq = 1
        self.pending_events = deque()

    def start_adapter(self, command: list[str]) -> None:
        self.proc = subprocess.Popen(
            command,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )

    def send(self, command: str, arguments: dict | None = None) -> int:
        seq = self.seq
        self.seq += 1

        message = {
            "seq": seq,
            "type": "request",
            "command": command
        };

        if arguments is not None:
            message["arguments"] = arguments

        payload = json.dumps(message).encode("utf-8")
        header = f"Content-Length: {len(payload)}\r\n\r\n".encode("ascii")
        self.proc.stdin.write(header + payload)
        self.proc.stdin.flush()

        return seq

    def read_message(self):
        headers = {}

        while True:
            line = self.proc.stdout.readline()
            if not line:
                return None
            if line == b"\r\n":
                break
            key, value = line.decode("ascii").split(":", 1)
            headers[key.strip().lower()] = value.strip()

        length = int(headers["content-length"])
        body = self.proc.stdout.read(length)
        return json.loads(body.decode("utf-8"))

    def wait_for_response(self, target_sequence: int) -> dict:
        while True:
            message = self.read_message()
            if message is None:
                stderr = self.proc.stderr.read().decode("utf-8", errors="replace").strip()
                detail = f": {stderr}" if stderr else ""
                raise RuntimeError(f"DAP adapter closed unexpectedly{detail}")
            if message.get("type") == "event":
                self.pending_events.append(message)
                continue
            if message.get("type") == "response" and message.get("request_seq") == target_sequence:
                if not message.get("success", False):
                    raise RuntimeError(
                        f"DAP request failed: {message.get('message', 'unknown error')}"
                    )
                return message

    def wait_for_event(self, event_names: set[str]) -> dict:
        while True:
            for index, message in enumerate(self.pending_events):
                if message.get("event") in event_names:
                    del self.pending_events[index]
                    return message

            message = self.read_message()
            if message is None:
                return {"event": "terminated"}
            if message.get("type") != "event":
                continue
            if message.get("event") in event_names:
                return message
            self.pending_events.append(message)

    def wait_for_stop_or_exit(self) -> dict:
        return self.wait_for_event({"stopped", "terminated", "exited"})

    def trace_file(self, source_path: str, max_steps: int = 1000) -> list[dict]:
        try:
            return self._trace_file(source_path, max_steps)
        finally:
            self.stop_adapter()

    def stop_adapter(self) -> None:
        if self.proc is None or self.proc.poll() is not None:
            return

        try:
            disconnect_sequence = self.send(
                "disconnect", {"terminateDebuggee": True}
            )
            self.wait_for_response(disconnect_sequence)
        except (BrokenPipeError, OSError, RuntimeError):
            pass

        if self.proc.poll() is None:
            self.proc.terminate()
        try:
            self.proc.wait(timeout=2)
        except subprocess.TimeoutExpired:
            self.proc.kill()
            self.proc.wait()

    def _trace_file(self, source_path: str, max_steps: int) -> list[dict]:
        source = Path(source_path).resolve()
        if not source.is_file():
            raise FileNotFoundError(f"Source file not found: {source}")

        extension = source.suffix.lower()
        if extension == ".py":
            return self._trace_program(
                [sys.executable, "-m", "debugpy.adapter"],
                "python",
                source,
                {
                    "program": str(source),
                    "stopOnEntry": True,
                    "justMyCode": True,
                    "console": "internalConsole",
                },
                max_steps,
            )

        if extension == ".c":
            compiler = "gcc"
            compile_flags = ["-std=c17"]
        elif extension in {".cc", ".cpp", ".cxx", ".c++"}:
            compiler = "g++"
            compile_flags = ["-std=c++20"]
        else:
            raise ValueError(
                f"Unsupported source extension '{extension}'. Use .py, .c, .cc, .cpp, or .cxx."
            )

        compiler_path = shutil.which(compiler)
        if compiler_path is None:
            raise RuntimeError(
                f"Cannot trace {extension} files because '{compiler}' is not installed."
            )

        gdb_path = shutil.which("gdb")
        if gdb_path is None:
            raise RuntimeError("Cannot trace C/C++ files because 'gdb' is not installed.")

        with tempfile.TemporaryDirectory(prefix="dap-tracer-") as build_dir:
            executable = Path(build_dir) / "program"
            compilation = subprocess.run(
                [
                    compiler_path,
                    *compile_flags,
                    "-g",
                    "-O0",
                    str(source),
                    "-o",
                    str(executable),
                ],
                cwd=source.parent,
                capture_output=True,
                text=True,
                check=False,
            )
            if compilation.returncode != 0:
                details = compilation.stderr.strip() or compilation.stdout.strip()
                raise RuntimeError(f"Compilation failed:\n{details}")

            return self._trace_program(
                [gdb_path, "--interpreter=dap", "--quiet", "--nx"],
                "gdb",
                source,
                {
                    "program": str(executable),
                    "stopAtBeginningOfMainSubprogram": True,
                    "cwd": str(source.parent),
                },
                max_steps,
            )

    def _trace_program(
        self,
        adapter_command: list[str],
        adapter_id: str,
        source_path: Path,
        launch_arguments: dict,
        max_steps: int,
    ) -> list[dict]:
        self.start_adapter(adapter_command)
        frames = []

        initial_sequence = self.send(
            "initialize",
            {
                "clientID": "learnbytrace-tracer",
                "adapterID": adapter_id,
                "pathFormat": "path",
                "linesStartAt1": True,
                "columnsStartAt1": True
            }
        )

        self.wait_for_response(initial_sequence)

        self.send("launch", launch_arguments)

        self.wait_for_event({"initialized"})

        source_lines = source_path.read_text(encoding="utf-8").splitlines()
        breakpoint_sequence = self.send(
            "setBreakpoints",
            {
                "source": {
                    "name": source_path.name,
                    "path": str(source_path),
                },
                "breakpoints": [
                    {"line": line_number}
                    for line_number in range(1, len(source_lines) + 1)
                ],
            },
        )
        self.wait_for_response(breakpoint_sequence)

        cfg_seq = self.send("configurationDone")
        self.wait_for_response(cfg_seq)

        for step in range(max_steps):
            event = self.wait_for_stop_or_exit()
            if event["event"] in ("terminated", "exited"):
                break

            thread_id = event["body"].get("threadId", 1)
            reason = event["body"].get("reason", "")

            st_seq = self.send("stackTrace", {"threadId": thread_id, "levels": 5})
            st_resp = self.wait_for_response(st_seq)
            stack_frames = st_resp.get("body", {}).get("stackFrames", [])
            if not stack_frames:
                break

            top = stack_frames[0]
            frame_id = top["id"]

            sc_seq = self.send("scopes", {"frameId": frame_id})
            sc_resp = self.wait_for_response(sc_seq)
            scopes = sc_resp.get("body", {}).get("scopes", [])

            locals_map = {}
            for scope in scopes:
                if scope.get("name") == "Locals":
                    var_seq = self.send(
                        "variables", {"variablesReference": scope["variablesReference"]}
                    )
                    var_resp = self.wait_for_response(var_seq)
                    for var in var_resp.get("body", {}).get("variables", []):
                        name = var["name"]
                        if not name.startswith("__"):
                            locals_map[name] = var["value"]

            frame_record = {
                "step": step,
                "line": top.get("line"),
                "function": top.get("name"),
                "locals": locals_map,
            }

            if reason == "exception":
                frame_record["error"] = event["body"].get("description", "Exception occurred")
                frames.append(frame_record)
                break

            frames.append(frame_record)

            continue_sequence = self.send("continue", {"threadId": thread_id})
            self.wait_for_response(continue_sequence)

        return frames

if __name__ == "__main__":
    if (len(sys.argv) < 2):
        print(
            "Usage: python dap_tracer.py <source.py|source.c|source.cpp> [output.json]"
        )
        sys.exit(1)

    target = sys.argv[1]
    out_file = sys.argv[2] if len(sys.argv) > 2 else "trace.json"

    tracer = DAPTracer()
    trace = tracer.trace_file(target)

    with open(out_file, "w", encoding="utf-8") as f:
        json.dump(trace, f, indent=2)

    print(f"Saved {len(trace)} frames to {out_file}")
