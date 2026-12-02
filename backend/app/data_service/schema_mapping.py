from app.core.errors import ValidationAppError
from app.data_service.numeric_validation import validate_numeric
from app.data_service.timestamp_validation import validate_timestamps
from app.schemas.column_mapping import ColumnMapping

_TIMESTAMP_ALIASES = {"timestamp", "date", "datetime", "time", "ds"}
_TARGET_ALIASES = {"target", "value", "y", "load", "demand", "usage", "consumption"}
_FEATURE_EXCLUDE = {"id", "index"}


def _column_index(headers: list[str], name: str) -> int | None:
    try:
        return headers.index(name)
    except ValueError:
        return None


def _looks_like_timestamp(headers: list[str], rows: list[list[str]]) -> str | None:
    for candidate in _TIMESTAMP_ALIASES:
        if candidate in headers:
            return candidate
    for index, header in enumerate(headers):
        values = [row[index] for row in rows[:50] if index < len(row) and row[index].strip()]
        if values and all(_is_timestamp(value) for value in values):
            return header
    return None


def _looks_like_target(headers: list[str], rows: list[list[str]], timestamp: str | None) -> str | None:
    for candidate in _TARGET_ALIASES:
        if candidate in headers and candidate != timestamp:
            return candidate
    for index, header in enumerate(headers):
        if header == timestamp or header.lower() in _FEATURE_EXCLUDE:
            continue
        values = [row[index] for row in rows[:50] if index < len(row) and row[index].strip()]
        if values and all(_is_numeric(value) for value in values):
            return header
    return None


def _is_timestamp(value: str) -> bool:
    from app.data_service.timestamp_validation import parse_timestamp

    return parse_timestamp(value) is not None


def _is_numeric(value: str) -> bool:
    from app.data_service.numeric_validation import parse_numeric

    return parse_numeric(value) is not None


def infer_mapping(headers: list[str], rows: list[list[str]]) -> ColumnMapping:
    timestamp = _looks_like_timestamp(headers, rows)
    if timestamp is None:
        raise ValidationAppError("Could not detect a timestamp column; provide a mapping")
    target = _looks_like_target(headers, rows, timestamp)
    if target is None:
        raise ValidationAppError("Could not detect a numeric target column; provide a mapping")
    features = [
        header
        for header in headers
        if header not in {timestamp, target} and header.lower() not in _FEATURE_EXCLUDE
    ]
    return ColumnMapping(timestamp=timestamp, target=target, features=features)


def validate_mapping(mapping: ColumnMapping, headers: list[str], rows: list[list[str]]) -> None:
    unknown = [
        name
        for name in [mapping.timestamp, mapping.target, *mapping.features]
        if name not in headers
    ]
    if unknown:
        raise ValidationAppError(f"Unknown columns in mapping: {', '.join(unknown)}")

    if mapping.timestamp == mapping.target:
        raise ValidationAppError("Timestamp and target columns must differ")

    if len(set(mapping.features)) != len(mapping.features):
        raise ValidationAppError("Feature columns must be unique")

    for name in (mapping.timestamp, mapping.target):
        if name in mapping.features:
            raise ValidationAppError(f"Column '{name}' cannot be both a feature and timestamp/target")

    timestamp_index = _column_index(headers, mapping.timestamp) or 0
    ts_report = validate_timestamps(rows, timestamp_index)
    if not ts_report["is_parseable"]:
        first = ts_report["invalid_rows"][0]
        raise ValidationAppError(
            f"Column '{mapping.timestamp}' has unparseable timestamps "
            f"(row {first['row']}: {first['value']!r})"
        )

    target_index = _column_index(headers, mapping.target) or 0
    num_report = validate_numeric(rows, target_index)
    if not num_report["is_numeric"]:
        first = num_report["invalid_rows"][0]
        raise ValidationAppError(
            f"Target column '{mapping.target}' has non-numeric values "
            f"(row {first['row']}: {first['value']!r})"
        )