from datetime import datetime, timezone

from app.data_service.interval_check import analyze_intervals


def _dt(hour: int, minute: int = 0) -> datetime:
    return datetime(2024, 1, 1, hour, minute, 0, tzinfo=timezone.utc)


def test_regular_hourly_interval():
    parsed = [_dt(0), _dt(1), _dt(2), _dt(3)]
    result = analyze_intervals(parsed)
    assert result["frequency_seconds"] == 3600
    assert result["irregular_intervals"] == 0
    assert result["gap_count"] == 0
    assert result["min"] == _dt(0)
    assert result["max"] == _dt(3)


def test_single_timestamp_has_no_frequency():
    result = analyze_intervals([_dt(5)])
    assert result["frequency_seconds"] is None
    assert result["irregular_intervals"] == 0
    assert result["min"] == _dt(5)
    assert result["max"] == _dt(5)


def test_empty_input():
    result = analyze_intervals([])
    assert result["frequency_seconds"] is None
    assert result["min"] is None
    assert result["max"] is None


def test_gap_is_detected():
    parsed = [_dt(0), _dt(1), _dt(3)]
    result = analyze_intervals(parsed)
    assert result["frequency_seconds"] == 3600
    assert result["gap_count"] == 1
    assert result["max_gap_seconds"] == 7200


def test_irregular_intervals_are_counted():
    parsed = [_dt(0), _dt(1), _dt(1, 15), _dt(2)]
    result = analyze_intervals(parsed)
    assert result["frequency_seconds"] == 3600
    assert result["irregular_intervals"] >= 1


def test_unsorted_input_is_ordered_before_analysis():
    parsed = [_dt(2), _dt(0), _dt(1)]
    result = analyze_intervals(parsed)
    assert result["min"] == _dt(0)
    assert result["max"] == _dt(2)
    assert result["frequency_seconds"] == 3600