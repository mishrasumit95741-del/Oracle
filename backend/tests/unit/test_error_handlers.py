import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.error_handlers import register_error_handlers
from app.core.errors import BadRequestError, NotFoundError


def _build_client() -> TestClient:
    app = FastAPI()
    register_error_handlers(app)

    @app.get("/boom")
    def boom():
        raise BadRequestError("bad input", details={"field": "x"})

    @app.get("/missing")
    def missing():
        raise NotFoundError("nope")

    return TestClient(app)


def test_app_error_returns_consistent_json():
    client = _build_client()
    response = client.get("/boom")
    assert response.status_code == 400
    body = response.json()
    assert body["error"]["code"] == "bad_request"
    assert body["error"]["message"] == "bad input"
    assert body["error"]["details"] == {"field": "x"}
    assert "request_id" in body


def test_not_found_error_maps_status():
    client = _build_client()
    response = client.get("/missing")
    assert response.status_code == 404
    assert response.json()["error"]["code"] == "not_found"