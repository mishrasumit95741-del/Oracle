import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

from app.schemas.error import ErrorDetail, ErrorResponse


def test_error_response_matches_handler_shape():
    response = ErrorResponse(
        error=ErrorDetail(code="bad_request", message="bad input", details={"x": 1}),
        request_id="req-1",
    )
    body = response.model_dump()
    assert body["error"]["code"] == "bad_request"
    assert body["error"]["message"] == "bad input"
    assert body["error"]["details"] == {"x": 1}
    assert body["request_id"] == "req-1"


def test_error_response_request_id_optional():
    response = ErrorResponse(error=ErrorDetail(code="not_found", message="nope"))
    assert response.request_id is None
    assert response.model_dump()["error"]["code"] == "not_found"