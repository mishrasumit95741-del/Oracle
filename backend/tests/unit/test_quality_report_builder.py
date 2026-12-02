from app.data_service.csv_reader import parse_csv_bytes
from app.data_service.quality_report_builder import build_quality_report
from app.schemas.column_mapping import ColumnMapping

CLEAN_CSV = (
    b"timestamp,target,feature\n"
    b"2024-01-01T00:00:00Z,10,1.0\n"
    b"2024-01-01T01:00:00Z,20,2.0\n"
    b"2024-01-01T02:00:00Z,30,3.0\n"
)


def _mapping(**overrides):
    data = {
        "timestamp": "timestamp",
        "target": "target",
        "features": ["feature"],
    }
    data.update(overrides)
    return ColumnMapping(**data)


def test_clean_report_fields():
    report = build_quality_report(parse_csv_bytes(CLEAN_CSV), _mapping())
    assert report.row_count == 3
    assert report.column_count == 3
    assert report.duplicate_timestamps == 0
    assert report.irregular_intervals == 0
    assert report.non_numeric_features == []
    assert report.missing_values == []
    assert report.is_valid is True
    assert report.warnings == []
    assert report.date_start is not None
    assert report.date_end is not None


def test_duplicate_timestamps_and_missing_values_generate_warnings():
    data = parse_csv_bytes(
        b"timestamp,target,feature\n"
        b"2024-01-01T00:00:00Z,10,1.0\n"
        b"2024-01-01T00:00:00Z,20,\n"
        b"2024-01-01T01:00:00Z,30,3.0\n"
    )
    report = build_quality_report(data, _mapping())
    assert report.duplicate_timestamps == 1
    assert report.is_valid is False
    assert any("duplicate" in warning.lower() for warning in report.warnings)
    assert any("missing" in warning.lower() for warning in report.warnings)
    assert len(report.missing_values) >= 1


def test_non_numeric_target_is_flagged():
    data = parse_csv_bytes(
        b"timestamp,target\n"
        b"2024-01-01T00:00:00Z,10\n"
        b"2024-01-01T01:00:00Z,abc\n"
    )
    report = build_quality_report(data, _mapping(features=[]))
    assert report.non_numeric_features == ["target"]
    assert report.is_valid is False
    assert any("non-numeric" in warning.lower() for warning in report.warnings)


def test_irregular_intervals_generate_warning():
    data = parse_csv_bytes(
        b"timestamp,target\n"
        b"2024-01-01T00:00:00Z,1\n"
        b"2024-01-01T01:00:00Z,2\n"
        b"2024-01-01T03:00:00Z,3\n"
    )
    report = build_quality_report(data, _mapping(features=[]))
    assert report.irregular_intervals >= 1
    assert any(
        "irregular" in warning.lower() or "gap" in warning.lower()
        for warning in report.warnings
    )


def test_invalid_timestamp_makes_report_invalid():
    data = parse_csv_bytes(
        b"timestamp,target\n"
        b"2024-01-01T00:00:00Z,1\n"
        b"not-a-date,2\n"
    )
    report = build_quality_report(data, _mapping(features=[]))
    assert report.is_valid is False
    assert any("timestamp" in warning.lower() for warning in report.warnings)


def test_report_without_mapping_uses_default_columns():
    report = build_quality_report(parse_csv_bytes(CLEAN_CSV))
    assert report.row_count == 3
    assert report.column_count == 3
    assert report.is_valid is True