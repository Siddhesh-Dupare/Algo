from types import SimpleNamespace
from unittest.mock import MagicMock

import pytest
import src.ai.response as response_module
from src.ai.response import generate_animation, generate_response


def make_response(content, finish_reason="stop"):
    return SimpleNamespace(
        choices=[
            SimpleNamespace(
                message=SimpleNamespace(content=content),
                finish_reason=finish_reason,
            )
        ]
    )


def test_generate_response(monkeypatch):
    mock_client = MagicMock()
    mock_client.chat.completions.create.return_value = make_response(
        "Hello from the model"
    )

    monkeypatch.setattr(response_module, "client", mock_client)

    result = generate_response("Say Hello")

    assert result == "Hello from the model"
    assert (
        mock_client.chat.completions.create.call_args.kwargs["max_completion_tokens"]
        >= 8192
    )


def test_generate_response_reports_truncated_completion(monkeypatch):
    mock_client = MagicMock()
    mock_client.chat.completions.create.return_value = make_response(
        '{"frame_1":', finish_reason="length"
    )
    monkeypatch.setattr(response_module, "client", mock_client)

    with pytest.raises(ValueError, match="exceeded the 8192-token limit"):
        generate_response("Generate an animation")


def test_generate_animation_validates_and_returns_engine_frames(monkeypatch):
    response = """```json
    {
      "frame_1": {
        "initialization": {
          "type": "int",
          "name": "value",
          "value": "1",
          "size": 1,
          "renderInfo": {
            "x": 0,
            "y": 0,
            "objectType": "square",
            "boxWidth": 90,
            "boxHeight": 90,
            "gap": 10
          },
          "transition": {
            "enter": "fadeIn",
            "exit": "stay",
            "durationMs": 500
          }
        }
      }
    }
    ```"""
    monkeypatch.setattr(response_module, "generate_response", lambda _: response)

    result = generate_animation("int value = 1;", "main.cpp")

    assert list(result) == ["frame_1"]
    assert result["frame_1"]["initialization"]["name"] == "value"


def test_generate_animation_normalizes_flat_action_frame(monkeypatch):
    response = """{
      "frame_1": {
        "type": "initialization",
        "name": "value",
        "value": "1",
        "size": 1,
        "renderInfo": {
          "x": 0,
          "y": 0,
          "objectType": "square",
          "boxWidth": 90,
          "boxHeight": 90,
          "gap": 10
        },
        "transition": {
          "enter": "fadeIn",
          "exit": "stay",
          "durationMs": 400
        }
      }
    }"""
    monkeypatch.setattr(response_module, "generate_response", lambda _: response)

    result = generate_animation("int value = 1;", "main.cpp")

    assert result["frame_1"]["initialization"]["name"] == "value"
    assert result["frame_1"]["initialization"]["type"] == "unknown"


def test_generate_animation_rejects_invalid_json(monkeypatch):
    monkeypatch.setattr(response_module, "generate_response", lambda _: "not JSON")

    with pytest.raises(ValueError, match="invalid JSON"):
        generate_animation("int value = 1;", "main.cpp")
