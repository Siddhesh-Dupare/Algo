import json

from groq import BadRequestError, RateLimitError
from pydantic import ValidationError

from src.ai.prompt import SYSTEM_PROMPT
from src.config import client
from src.schema import validate_animation_json

MAX_COMPLETION_TOKENS = 8192

ACTION_TYPES = {"initialization", "comparison", "update", "result"}


def generate_response(user_input: str) -> str:
    try:
        response = client.chat.completions.create(
            model="qwen/qwen3.8-27b",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {
                    "role": "user",
                    "content": user_input,
                },
            ],
            temperature=0.6,
            max_completion_tokens=MAX_COMPLETION_TOKENS,
            top_p=0.95,
            reasoning_effort="default",
            stream=False,
            stop=None,
        )

    except RateLimitError:
        raise RuntimeError("[Error]: Rate limit exceeded")
    except BadRequestError as e:
        raise RuntimeError(f"[Error]: Bad request {e}")
    except Exception as e:
        raise ValueError(f"[Error]: Exception {e}")

    if not response.choices:
        raise ValueError("The model returned no completion choices.")

    choice = response.choices[0]
    if choice.finish_reason == "length":
        raise ValueError(
            f"The model response exceeded the {MAX_COMPLETION_TOKENS}-token limit. "
            "Try a shorter source file."
        )

    return choice.message.content or ""


def generate_animation(source_code: str, filename: str) -> dict:
    prompt = (
        f"Analyze the source code in {filename} and create its step-by-step "
        "algorithm visualization.\n\n"
        f"Source code:\n{source_code}"
    )
    response = generate_response(prompt).strip()

    lines = response.splitlines()
    if lines and lines[0].strip().startswith("```"):
        lines = lines[1:]
    if lines and lines[-1].strip() == "```":
        lines = lines[:-1]

    try:
        data = json.loads("\n".join(lines))
    except json.JSONDecodeError as error:
        raise ValueError("Generator returned invalid JSON.") from error

    if not isinstance(data, dict):
        raise ValueError("Generator response must be a JSON object.")

    for frame_key, frame in data.items():
        if (
            frame_key.startswith("frame_")
            and isinstance(frame, dict)
            and isinstance(frame.get("type"), str)
            and frame.get("type") in ACTION_TYPES
            and not ACTION_TYPES.intersection(frame)
        ):
            action = frame["type"]
            payload = dict(frame)
            data_type = payload.pop("dataType", None)
            if data_type is None:
                data_type = payload.pop("variableType", None)
            if not isinstance(data_type, str):
                data_type = "unknown"
            payload.pop("variableType", None)
            payload["type"] = data_type
            data[frame_key] = {action: payload}

    try:
        animation = validate_animation_json(data)
    except (ValidationError, ValueError) as error:
        raise ValueError("Generator returned animation data that does not match the engine schema.") from error

    if not animation.frames:
        raise ValueError("Generator returned no animation frames.")

    return {
        frame_key: frame.model_dump(exclude_none=True)
        for frame_key, frame in animation.items()
    }
