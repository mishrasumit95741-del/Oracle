from datetime import datetime, timedelta, timezone

import pytest

from app.core.errors import ValidationAppError
from app.forecasting.baseline import (
    NAIVE,
    SEASONAL_NAIVE,
    chronological_split,
    infer_season,
    mean_absolute_error,
    naive_predict,
    root_mean_squared_error,
    run_baseline,
    seasonal_naive_predict,
)


def _hourly(count: int, start_hour: int = 0) -> list[datetime]:
    base = datetime(2024, 1, 1, start_hour, 0, 0, tzinfo=timezone.utc)
    return [base + timedelta(hours=index) for index in range(count)]


def test_chronological_split_uses_last_rows_as_test():
    values = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    train, test = chronological_split(values, 3)
    assert train == [1, 2, 3, 4, 5, 6, 7]
    assert test == [8, 9, 10]


def test_chronological_split_rejects_short_series():
    with pytest.raises(ValidationAppError):
        chronological_split([1, 2, 3], 3)
    with pytest.raises(ValidationAppError):
        chronological_split([1, 2, 3], 0)


def test_naive_baseline_repeats_last_training_value():
    assert naive_predict([10, 20, 30], 4) == [30, 30, 30, 30]


def test_seasonal_naive_baseline_uses_previous_season():
    train = list(range(48))
    predictions = seasonal_naive_predict(train, 6, 24)
    assert predictions == [24, 25, 26, 27, 28, 29]


def test_seasonal_naive_requires_full_season():
    with pytest.raises(ValidationAppError):
        seasonal_naive_predict([1, 2, 3], 2, 24)


def test_infer_season_detects_daily_cycle_for_hourly_data():
    assert infer_season(_hourly(48)) == 24


def test_infer_season_returns_none_without_enough_periods():
    assert infer_season(_hourly(10)) is None
    assert infer_season([]) is None


def test_mae_and_rmse():
    actual = [10, 20, 30]
    predicted = [12, 18, 33]
    assert mean_absolute_error(actual, predicted) == pytest.approx(7 / 3)
    assert root_mean_squared_error(actual, predicted) == pytest.approx(
        ((4 + 4 + 9) / 3) ** 0.5
    )


def test_run_baseline_naive_produces_points_and_metrics():
    timestamps = _hourly(48)
    values = [float(index) for index in range(48)]
    result = run_baseline(timestamps, values, 6, NAIVE)
    assert result.model == NAIVE
    assert result.horizon == 6
    assert result.train_size == 42
    assert result.test_size == 6
    assert result.points[0].actual == 42.0
    assert result.points[0].predicted == 41.0
    assert result.mae == pytest.approx(3.5)
    assert result.rmse == pytest.approx((91 / 6) ** 0.5)


def test_run_baseline_seasonal_uses_season():
    timestamps = _hourly(48)
    values = [float(index) for index in range(48)]
    result = run_baseline(timestamps, values, 6, SEASONAL_NAIVE)
    assert result.season == 24
    assert result.points[0].predicted == 18.0
    assert result.points[0].actual == 42.0


def test_run_baseline_seasonal_requires_periodic_data():
    timestamps = _hourly(10)
    values = [float(index) for index in range(10)]
    with pytest.raises(ValidationAppError):
        run_baseline(timestamps, values, 3, SEASONAL_NAIVE)


def test_run_baseline_rejects_unknown_model():
    timestamps = _hourly(48)
    values = [float(index) for index in range(48)]
    with pytest.raises(ValidationAppError):
        run_baseline(timestamps, values, 6, "xgboost")