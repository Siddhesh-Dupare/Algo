import json
import os
import shlex
import shutil
import subprocess
import sys
from collections import deque


class Initializer:
    LANGUAGE_ALIASES = {
        "py": "python",
        "c++": "cpp",
        "js": "javascript",
    }
    EXTENSION_LANGUAGES = {
        ".py": "python",
        ".c": "c",
        ".cc": "cpp",
        ".cpp": "cpp",
        ".cxx": "cpp",
        ".java": "java",
        ".js": "javascript",
        ".mjs": "javascript",
        ".cjs": "javascript",
    }

    def __init__(self):
        self.process = None
        self.seq = 1
        self.pending_events = deque()

    @classmethod
    def normalize_language(cls, language: str) -> str:
        normalized = language.strip().lower()
        return cls.LANGUAGE_ALIASES.get(normalized, normalized)

    @classmethod
    def language_for_file(cls, source_path: str) -> str:
        extension = os.path.splitext(source_path)[1].lower()
        try:
            return cls.EXTENSION_LANGUAGES[extension]
        except KeyError as error:
            supported = ", ".join(sorted(cls.EXTENSION_LANGUAGES))
            raise ValueError(
                f"Unsupported file extension '{extension}'. Supported extensions: {supported}"
            ) from error

    def adapter_command(self, language: str) -> tuple[list[str], str]:
        language = self.normalize_language(language)

        if language == "python":
            return [sys.executable, "-m", "debugpy.adapter"], "python"

        if language in {"c", "cpp"}:
            gdb_path = shutil.which("gdb")
            if gdb_path is None:
                raise RuntimeError(
                    f"Cannot initialize the {language} DAP adapter: install GDB with DAP support."
                )
            return [gdb_path, "--interpreter=dap", "--quiet", "--nx"], "gdb"

        adapter_env = {
            "java": "JAVA_DAP_ADAPTER",
            "javascript": "JAVASCRIPT_DAP_ADAPTER",
        }.get(language)
        if adapter_env is None:
            raise ValueError(f"Unsupported language: {language}")

        configured_command = os.environ.get(adapter_env, "").strip()
        if not configured_command:
            raise RuntimeError(
                f"Set {adapter_env} to the command that starts a stdio-based {language} DAP adapter."
            )
        return shlex.split(configured_command), language

    def start_adapter(self, command: list[str]) -> None:
        self.process = subprocess.Popen(
            command,
            stdin=subprocess.PIPE,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE
        )

    def send(self, command: str, arguments: dict | None = None) -> int:
        if self.process is None or self.process.stdin is None:
            raise RuntimeError("DAP adapter has not been started")

        seq = self.seq
        self.seq += 1

        message = {
            "seq": seq,
            "type": "request",
            "command": command
        }

        if arguments is not None:
            message["arguments"] = arguments

        # convert the message into DAP message
        # first into json and then bytes
        payload = json.dumps(message).encode("utf-8")
        header = f"Content-Length: {len(payload)}\r\n\r\n".encode("ascii")

        self.process.stdin.write(header + payload)
        self.process.stdin.flush()

        return seq

    def read_message(self) -> dict | None:
        if self.process is None or self.process.stdout is None:
            raise RuntimeError("DAP adapter has not been started")

        headers = {}

        while True:
            line = self.process.stdout.readline()

            if not line:
                return None

            if line == b"\r\n":
                break

            key, value = line.decode("ascii").split(":", 1)
            headers[key.strip().lower()] = value.strip()

        if "content-length" not in headers:
            raise RuntimeError("DAP message is missing the Content-Length header")

        length = int(headers["content-length"])
        body = self.process.stdout.read(length)
        if len(body) != length:
            raise RuntimeError("DAP adapter closed before sending the full message")
        return json.loads(body.decode("utf-8"))

    def wait_for_response(self, target_sequence: int) -> dict:
        while True:
            message = self.read_message()

            if message is None:
                stderr = self.process.stderr.read().decode(
                    "utf-8", errors="replace"
                ).strip()
                detail = f": {stderr}" if stderr else ""
                raise RuntimeError(f"DAP adapter closed unexpectedly{detail}")

            if message.get("type") == "event":
                self.pending_events.append(message)
                continue

            if (
                message.get("type") == "response"
                and message.get("request_seq") == target_sequence
            ):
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
                stderr = self.process.stderr.read().decode(
                    "utf-8", errors="replace"
                ).strip()
                detail = f": {stderr}" if stderr else ""
                raise RuntimeError(f"DAP adapter closed unexpectedly{detail}")

            if message.get("type") == "event":
                if message.get("event") in event_names:
                    return message
                self.pending_events.append(message)
                continue

            if message.get("type") == "response" and not message.get("success", False):
                raise RuntimeError(
                    f"DAP request failed: {message.get('message', 'unknown error')}"
                )

    def initialize(self, language: str) -> dict:
        command, adapter_id = self.adapter_command(language)
        self.start_adapter(command)

        initialize_sequence = self.send(
            "initialize",
            {
                "clientID": "learnbytrace-tracer",
                "adapterID": adapter_id,
                "pathFormat": "path",
                "linesStartAt1": True,
                "columnsStartAt1": True,
            },
        )
        return self.wait_for_response(initialize_sequence)

    def stop_adapter(self) -> None:
        if self.process is None:
            return

        if self.process.poll() is None:
            try:
                disconnect_sequence = self.send(
                    "disconnect", {"terminateDebuggee": True}
                )
                self.wait_for_response(disconnect_sequence)
            except (BrokenPipeError, OSError, RuntimeError):
                pass

            if self.process.poll() is None:
                self.process.terminate()
            try:
                self.process.wait(timeout=2)
            except subprocess.TimeoutExpired:
                self.process.kill()
                self.process.wait()
