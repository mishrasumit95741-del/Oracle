import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import ORMModel
from app.schemas.forecast_point import ForecastPointDetail


class ForecastCreate(BaseModel):
    dataset_version_id: uuid.UUID
    model_id: uuid.UUID
    horizon: int = Field(gt=0)


class ForecastRunListItem(ORMModel):
    id: uuid.UUID
    model_id: uuid.UUID
    model_name: str
    algorithm: str
    dataset_version_id: uuid.UUID
    horizon: int
    status: str
    metrics_json: dict | None
    created_at: datetime


class ForecastRunDetail(ORMModel):
    id: uuid.UUID
    owner_id: uuid.UUID
    dataset_version_id: uuid.UUID
    model_id: uuid.UUID
    model_name: str
    algorithm: str
    horizon: int
    status: str
    metrics_json: dict | None
    error_details: str | None
    created_at: datetime
    updated_at: datetime
    points: list[ForecastPointDetail]


class ForecastRunList(BaseModel):
    items: list[ForecastRunListItem]
    total: int
    page: int
    page_size: int