import logging
import re
from typing import Any

_SENSITIVE_KEYS = {
    "password",
    "password_hash",
    "passwd",
    "secret",
    "secret_key",
    "token",
    "access_token",
    "refresh_token",
    "authorization",
    "api_key",
    "database_url",
    "postgres_url",
}

_DB_URL_RE = re.compile(
    r"(?i)\b(postgres(?:ql)?(?:\+[a-z0-9]+)?://)([^:@/\s]+):([^@/\s]+)@"
)
_BEARER_RE = re.compile(r"(?i)(bearer\s+)[A-Za-z0-9._\-]+")

_REDACTED = "***"


def redact_string(value: str) -> str:
    value = _DB_URL_RE.sub(rf"\1{_REDACTED}:{_REDACTED}@", value)
    value = _BEARER_RE.sub(rf"\1{_REDACTED}", value)
    return value


def redact(value: Any) -> Any:
    if isinstance(value, dict):
        cleaned: dict[Any, Any] = {}
        for key, item in value.items():
            if isinstance(key, str) and key.lower() in _SENSITIVE_KEYS:
                cleaned[key] = _REDACTED
            else:
                cleaned[key] = redact(item)
        return cleaned
    if isinstance(value, (list, tuple)):
        return type(value)(redact(item) for item in value)
    if isinstance(value, str):
        return redact_string(value)
    return value


class RedactionFilter(logging.Filter):
    def filter(self, record: logging.LogRecord) -> bool:
        if isinstance(record.msg, str):
            record.msg = redact_string(record.msg)
        if isinstance(record.args, dict):
            record.args = redact(record.args)
        return True