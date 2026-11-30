import uuid
from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import ORMModel


class ForecastPointCreate(BaseModel):
    run_id: uuid.UUID
    timestamp: datetime
    actual: float | None = None
    predicted: float
    lower_bound: float | None = None
    upper_bound: float | None = None


class ForecastPointDetail(ORMModel):
    id: uuid.UUID
    run_id: uuid.UUID
    timestamp: datetime
    actual: float | None
    predicted: float
    lower_bound: float | None
    upper_bound: float | None