import pytest

from app.core.errors import ValidationAppError
from app.data_service.csv_reader import parse_csv_bytes
from app.data_service.schema_mapping import infer_mapping, validate_mapping
from app.schemas.column_mapping import ColumnMapping

CSV = (
    b"timestamp,target,feature1,feature2\n"
    b"2024-01-01T00:00:00Z,10,1.0,a\n"
    b"2024-01-01T01:00:00Z,20,2.0,b\n"
)


def _data():
    return parse_csv_bytes(CSV)


def test_valid_mapping_is_accepted():
    data = _data()
    mapping = ColumnMapping(
        timestamp="timestamp", target="target", features=["feature1", "feature2"]
    )
    validate_mapping(mapping, data.headers, data.rows)


def test_infer_mapping_detects_columns():
    data = _data()
    mapping = infer_mapping(data.headers, data.rows)
    assert mapping.timestamp == "timestamp"
    assert mapping.target == "target"
    assert set(mapping.features) == {"feature1", "feature2"}


def test_nonexistent_column_is_rejected():
    data = _data()
    mapping = ColumnMapping(timestamp="missing", target="target", features=[])
    with pytest.raises(ValidationAppError):
        validate_mapping(mapping, data.headers, data.rows)


def test_unknown_feature_is_rejected():
    data = _data()
    mapping = ColumnMapping(
        timestamp="timestamp", target="target", features=["ghost"]
    )
    with pytest.raises(ValidationAppError):
        validate_mapping(mapping, data.headers, data.rows)


def test_timestamp_equal_to_target_is_rejected():
    data = _data()
    mapping = ColumnMapping(timestamp="target", target="target", features=[])
    with pytest.raises(ValidationAppError):
        validate_mapping(mapping, data.headers, data.rows)


def test_duplicate_feature_columns_are_rejected():
    data = _data()
    mapping = ColumnMapping(
        timestamp="timestamp", target="target", features=["feature1", "feature1"]
    )
    with pytest.raises(ValidationAppError):
        validate_mapping(mapping, data.headers, data.rows)


def test_feature_cannot_overlap_timestamp_or_target():
    data = _data()
    mapping = ColumnMapping(
        timestamp="timestamp", target="target", features=["target"]
    )
    with pytest.raises(ValidationAppError):
        validate_mapping(mapping, data.headers, data.rows)


def test_invalid_timestamp_is_rejected():
    data = parse_csv_bytes(
        b"timestamp,target\n2024-01-01T00:00:00Z,1\nnot-a-date,2\n"
    )
    mapping = ColumnMapping(timestamp="timestamp", target="target", features=[])
    with pytest.raises(ValidationAppError):
        validate_mapping(mapping, data.headers, data.rows)


def test_non_numeric_target_is_rejected():
    data = parse_csv_bytes(b"timestamp,target\n2024-01-01T00:00:00Z,abc\n")
    mapping = ColumnMapping(timestamp="timestamp", target="target", features=[])
    with pytest.raises(ValidationAppError):
        validate_mapping(mapping, data.headers, data.rows)