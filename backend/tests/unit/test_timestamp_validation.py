from datetime import datetime, timezone

from app.data_service.timestamp_validation import parse_timestamp, validate_timestamps


def test_parse_iso_timestamp_with_z():
    parsed = parse_timestamp("2024-01-01T00:00:00Z")
    assert parsed == datetime(2024, 1, 1, 0, 0, 0, tzinfo=timezone.utc)


def test_parse_naive_timestamp_is_treated_as_utc():
    parsed = parse_timestamp("2024-01-01T00:00:00")
    assert parsed is not None
    assert parsed.tzinfo is not None


def test_blank_and_invalid_values_return_none():
    assert parse_timestamp("") is None
    assert parse_timestamp("   ") is None
    assert parse_timestamp("not-a-date") is None
    assert parse_timestamp(None) is None


def test_validate_timestamps_reports_invalid_rows():
    rows = [
        ["2024-01-01T00:00:00Z"],
        ["not-a-date"],
        ["2024-01-01T02:00:00Z"],
        [""],
    ]
    report = validate_timestamps(rows, 0)
    assert report["is_parseable"] is False
    assert report["invalid_rows"] == [{"row": 2, "value": "not-a-date"}]
    assert len(report["parsed"]) == 2


def test_validate_timestamps_min_max_and_blank_skipped():
    rows = [
        ["2024-01-01T01:00:00Z"],
        [""],
        ["2024-01-01T00:00:00Z"],
    ]
    report = validate_timestamps(rows, 0)
    assert report["is_parseable"] is True
    assert report["invalid_rows"] == []
    assert report["min"] == datetime(2024, 1, 1, 0, 0, 0, tzinfo=timezone.utc)
    assert report["max"] == datetime(2024, 1, 1, 1, 0, 0, tzinfo=timezone.utc)


def test_validate_timestamps_all_blank_is_parseable():
    report = validate_timestamps([[""], ["  "]], 0)
    assert report["is_parseable"] is True
    assert report["parsed"] == []
    assert report["min"] is None
    assert report["max"] is None