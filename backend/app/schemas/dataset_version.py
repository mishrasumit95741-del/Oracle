import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import ORMModel


class DatasetVersionCreate(BaseModel):
    version: int = Field(ge=1)
    row_count: int | None = Field(default=None, ge=0)
    date_start: datetime | None = None
    date_end: datetime | None = None
    quality_json: dict | None = None


class DatasetVersionListItem(ORMModel):
    id: uuid.UUID
    dataset_id: uuid.UUID
    version: int
    row_count: int | None
    created_at: datetime


class DatasetVersionDetail(ORMModel):
    id: uuid.UUID
    dataset_id: uuid.UUID
    version: int
    row_count: int | None
    date_start: datetime | None
    date_end: datetime | None
    quality_json: dict | None
    created_at: datetime
    updated_at: datetime