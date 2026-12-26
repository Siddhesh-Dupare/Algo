import json
import sys
from pathlib import Path

from languages.Initializer import Initializer
from languages.python_tracer import PythonTracer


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
    frames = PythonTracer().trace_file(str(source))

    with output.open("w", encoding="utf-8") as trace_file:
        json.dump(frames, trace_file, indent=2)

    print(f"Saved {len(frames)} frames to {output}")


if __name__ == "__main__":
    main()
