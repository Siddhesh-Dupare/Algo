import json
import sys
from pathlib import Path

from languages.Initializer import Initializer
from languages.python_tracer import PythonTracer


def compact_frames(frames: list[dict]) -> list[dict]:
    compacted = []
    previous_locals = {}
    visible_locals = set()

    for frame in frames:
        current_locals = frame.get("locals", {})
        highlight = frame.get("highlight")
        highlighted_variables = (
            set(highlight.get("variables", {})) if highlight is not None else set()
        )
        error = frame.get("error")
        changes = {
            name: value
            for name, value in current_locals.items()
            if name not in highlighted_variables
            and previous_locals.get(name) != value
        }
        visible_locals.update(changes)
        removed = sorted(visible_locals - current_locals.keys())
        visible_locals.difference_update(removed)
        condition = frame.get("condition")

        if (
            not changes
            and not removed
            and highlight is None
            and condition is None
            and error is None
        ):
            previous_locals = current_locals
            continue

        description_parts = []
        for name, value in changes.items():
            action = "Initialize" if name not in previous_locals else "Update"
            formatted_value = json.dumps(value["value"], ensure_ascii=False)
            description_parts.append(f"{action} {name} = {formatted_value}")

        for name in removed:
            description_parts.append(f"Remove {name}")

        if highlight is not None:
            highlight_text = (
                f"Inspect {highlight['iterable']}[{highlight['index']}]"
            )
            if highlighted_variables:
                details = ", ".join(
                    f"{name}={value['value']}"
                    for name, value in highlight["variables"].items()
                )
                highlight_text += f" ({details})"
            description_parts.append(highlight_text)

        if condition is not None:
            result = "true" if condition["result"] else "false"
            description_parts.append(f"{condition['expression']} -> {result}")
        if error is not None:
            description_parts.append(f"Error: {error['message']}")

        event = {
            "step": len(compacted),
            "changes": changes,
            "description": "; ".join(description_parts),
        }
        if removed:
            event["removed"] = removed
        if highlight is not None:
            event["highlight"] = highlight
        if condition is not None:
            event["condition"] = condition
        if error is not None:
            event["error"] = error

        compacted.append(event)
        previous_locals = current_locals

    return compacted


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(
            "Usage: python tracer.py <source.py> [output.json] "
            "(Python tracing is implemented currently)"
        )

    source = Path(sys.argv[1]).resolve()
    language = Initializer.language_for_file(str(source))
    if language != "python":
        raise SystemExit(
            f"The {language} DAP initializer is configured, but only Python tracing "
            "is implemented so far."
        )

    output = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("trace.json")
    frames = compact_frames(PythonTracer().trace_file(str(source)))

    with output.open("w", encoding="utf-8") as trace_file:
        json.dump(frames, trace_file, indent=2)

    print(f"Saved {len(frames)} frames to {output}")


if __name__ == "__main__":
    main()
