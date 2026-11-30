from datetime import datetime, timezone

from app.data_service.duplicate_detection import find_duplicate_timestamps


def _dt(hour: int) -> datetime:
    return datetime(2024, 1, 1, hour, 0, 0, tzinfo=timezone.utc)


def test_no_duplicates_returns_empty():
    parsed = [_dt(0), _dt(1), _dt(2)]
    assert find_duplicate_timestamps(parsed) == []


def test_single_duplicate_is_reported_once():
    parsed = [_dt(0), _dt(1), _dt(1), _dt(2)]
    duplicates = find_duplicate_timestamps(parsed)
    assert duplicates == [datetime(2024, 1, 1, 1, 0, 0, tzinfo=timezone.utc).isoformat()]


def test_repeated_duplicates_reported_once_per_value():
    parsed = [_dt(0), _dt(0), _dt(0), _dt(1), _dt(1)]
    duplicates = find_duplicate_timestamps(parsed)
    assert len(duplicates) == 2


def test_empty_input_returns_empty():
    assert find_duplicate_timestamps([]) == []