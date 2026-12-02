import uuid
from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import ORMModel


class DatasetCreate(BaseModel):
    name: str = Field(min_length=1)
    source: str = Field(min_length=1)
    file_path: str = Field(min_length=1)
    file_hash: str = Field(min_length=1)
    schema_json: dict | None = None

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("name must not be blank")
        return value


class DatasetUpdate(BaseModel):
    name: str | None = None
    source: str | None = None
    schema_json: dict | None = None


class DatasetListItem(ORMModel):
    id: uuid.UUID
    owner_id: uuid.UUID
    name: str
    source: str
    file_hash: str
    created_at: datetime


class DatasetDetail(ORMModel):
    id: uuid.UUID
    owner_id: uuid.UUID
    name: str
    source: str
    file_path: str
    file_hash: str
    schema_json: dict | None
    created_at: datetime
    updated_at: datetime