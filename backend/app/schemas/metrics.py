from pydantic import BaseModel


class Metrics(BaseModel):
    mae: float
    rmse: float
    mape: float | None = None
    count: int | None = None


class BaselineComparison(BaseModel):
    baseline_mae: float
    model_mae: float
    improvement_pct: float | None = None