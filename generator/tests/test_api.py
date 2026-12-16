from fastapi.testclient import TestClient

import api

client = TestClient(api.app)


def test_generate_endpoint_returns_animation(monkeypatch):
    animation = {"frame_1": {"initialization": {"name": "value"}}}
    monkeypatch.setattr(
        api,
        "generate_animation",
        lambda code, filename: animation,
    )

    response = client.post(
        "/generate",
        json={"filename": "main.cpp", "code": "int value = 1;"},
    )

    assert response.status_code == 200
    assert response.json() == {"animation": animation}


def test_generate_endpoint_rejects_blank_code():
    response = client.post(
        "/generate",
        json={"filename": "main.cpp", "code": " \n "},
    )

    assert response.status_code == 422


def test_generate_endpoint_exposes_generation_error(monkeypatch):
    def fail_generation(code, filename):
        raise ValueError("Generator returned invalid JSON.")

    monkeypatch.setattr(api, "generate_animation", fail_generation)

    response = client.post(
        "/generate",
        json={"filename": "main.cpp", "code": "int value = 1;"},
    )

    assert response.status_code == 502
    assert response.json()["detail"] == "Generator returned invalid JSON."
