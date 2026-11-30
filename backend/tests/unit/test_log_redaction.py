import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

from app.core.log_redaction import redact, redact_string


def test_redact_string_masks_database_url():
    raw = "connecting to postgresql+psycopg://oracle:oracle@db:5432/oracle"
    cleaned = redact_string(raw)
    assert "oracle:oracle" not in cleaned
    assert "***" in cleaned


def test_redact_string_masks_bearer_token():
    raw = "Authorization: Bearer abc123XYZ"
    cleaned = redact_string(raw)
    assert "abc123XYZ" not in cleaned
    assert "***" in cleaned


def test_redact_dict_masks_sensitive_keys():
    payload = {
        "username": "alice",
        "password": "p@ss",
        "token": "t0k",
        "nested": {"secret_key": "s", "keep": "visible"},
    }
    cleaned = redact(payload)
    assert cleaned["username"] == "alice"
    assert cleaned["password"] == "***"
    assert cleaned["token"] == "***"
    assert cleaned["nested"]["secret_key"] == "***"
    assert cleaned["nested"]["keep"] == "visible"