import uuid
from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import ORMModel


class JobCreate(BaseModel):
    type: str = Field(min_length=1)
    payload: dict | None = None
    max_attempts: int = Field(3, ge=1)

    @field_validator("type")
    @classmethod
    def type_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("type must not be blank")
        return value


class JobListItem(ORMModel):
    id: uuid.UUID
    owner_id: uuid.UUID
    type: str
    status: str
    attempts: int
    created_at: datetime


class JobDetail(ORMModel):
    id: uuid.UUID
    owner_id: uuid.UUID
    type: str
    status: str
    payload: dict | None
    result: dict | None
    error_details: str | None
    attempts: int
    max_attempts: int
    available_at: datetime | None
    started_at: datetime | None
    finished_at: datetime | None
    created_at: datetime
    updated_at: datetime


class JobList(BaseModel):
    items: list[JobListItem]
    total: int
    page: int
    page_size: int