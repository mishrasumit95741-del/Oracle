from dataclasses import dataclass
from datetime import datetime

from app.core.errors import ValidationAppError

NAIVE = "naive"
SEASONAL_NAIVE = "seasonal_naive"
SUPPORTED_MODELS = (NAIVE, SEASONAL_NAIVE)


@dataclass
class ForecastPoint:
    timestamp: datetime
    actual: float
    predicted: float


@dataclass
class ForecastResult:
    model: str
    horizon: int
    season: int | None
    train_size: int
    test_size: int
    points: list[ForecastPoint]
    mae: float
    rmse: float


def chronological_split(
    values: list[float], horizon: int
) -> tuple[list[float], list[float]]:
    if horizon <= 0:
        raise ValidationAppError("Horizon must be greater than zero")
    if len(values) <= horizon:
        raise ValidationAppError(
            "Dataset is too short for the requested horizon; "
            "need more rows than the horizon"
        )
    return values[:-horizon], values[-horizon:]


def naive_predict(train: list[float], horizon: int) -> list[float]:
    if not train:
        raise ValidationAppError("Training split is empty")
    return [train[-1]] * horizon


def seasonal_naive_predict(
    train: list[float], horizon: int, season: int
) -> list[float]:
    if season <= 0:
        raise ValidationAppError("Season must be greater than zero")
    if len(train) < season:
        raise ValidationAppError("Training split is shorter than one season")
    size = len(train)
    return [train[size - season + (index % season)] for index in range(horizon)]


def infer_season(timestamps: list[datetime]) -> int | None:
    if len(timestamps) < 4:
        return None
    intervals = [
        (timestamps[index] - timestamps[index - 1]).total_seconds()
        for index in range(1, len(timestamps))
    ]
    positive = [value for value in intervals if value > 0]
    if not positive:
        return None
    ordered = sorted(positive)
    median = ordered[len(ordered) // 2]
    if median <= 0:
        return None
    season = int(round(86400 / median))
    if season < 2:
        return None
    if len(timestamps) < 2 * season:
        return None
    return season


def mean_absolute_error(actual: list[float], predicted: list[float]) -> float:
    if not actual:
        raise ValidationAppError("Cannot compute MAE without actual values")
    total = sum(abs(a - p) for a, p in zip(actual, predicted))
    return total / len(actual)


def root_mean_squared_error(actual: list[float], predicted: list[float]) -> float:
    if not actual:
        raise ValidationAppError("Cannot compute RMSE without actual values")
    total = sum((a - p) ** 2 for a, p in zip(actual, predicted))
    return (total / len(actual)) ** 0.5


def run_baseline(
    timestamps: list[datetime],
    values: list[float],
    horizon: int,
    model: str,
) -> ForecastResult:
    if model not in SUPPORTED_MODELS:
        raise ValidationAppError(f"Unsupported baseline model: {model}")
    if len(timestamps) != len(values):
        raise ValidationAppError("Timestamps and values must be aligned")

    train_values, test_values = chronological_split(values, horizon)
    split_timestamps = timestamps[:-horizon]
    test_split_timestamps = timestamps[-horizon:]

    season: int | None = None
    if model == NAIVE:
        predicted = naive_predict(train_values, horizon)
    else:
        season = infer_season(timestamps)
        if season is None:
            raise ValidationAppError(
                "Not enough periodic data for a seasonal naive baseline"
            )
        predicted = seasonal_naive_predict(train_values, horizon, season)

    points = [
        ForecastPoint(
            timestamp=test_split_timestamps[index],
            actual=test_values[index],
            predicted=predicted[index],
        )
        for index in range(horizon)
    ]

    actuals = [point.actual for point in points]
    preds = [point.predicted for point in points]

    return ForecastResult(
        model=model,
        horizon=horizon,
        season=season,
        train_size=len(split_timestamps),
        test_size=len(test_split_timestamps),
        points=points,
        mae=mean_absolute_error(actuals, preds),
        rmse=root_mean_squared_error(actuals, preds),
    )