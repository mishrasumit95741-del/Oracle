import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

import pytest

from app.core.constants import Role
from app.core.errors import AuthenticationError
from app.core.tokens import create_access_token, decode_access_token


def test_create_and_decode_access_token():
    token = create_access_token("user-1", Role.USER.value)
    payload = decode_access_token(token)
    assert payload["sub"] == "user-1"
    assert payload["role"] == Role.USER.value
    assert payload["type"] == "access"
    assert "exp" in payload and "iat" in payload


def test_decode_rejects_garbage_token():
    with pytest.raises(AuthenticationError):
        decode_access_token("not.a.jwt")


def test_decode_rejects_expired_token():
    token = create_access_token("user-2", Role.ADMIN.value, expires_minutes=-1)
    with pytest.raises(AuthenticationError):
        decode_access_token(token)