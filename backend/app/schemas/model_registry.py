import uuid
from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import ORMModel


class ModelRegister(BaseModel):
    name: str = Field(min_length=1)
    algorithm: str = Field(min_length=1)
    version: str = Field(min_length=1)
    config_json: dict | None = None
    metrics_json: dict | None = None
    preprocessing_json: dict | None = None
    artifact_path: str | None = None

    @field_validator("name", "algorithm", "version")
    @classmethod
    def not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("value must not be blank")
        return value


class ModelListItem(ORMModel):
    id: uuid.UUID
    name: str
    algorithm: str
    version: str
    created_at: datetime


class ModelDetail(ORMModel):
    id: uuid.UUID
    name: str
    algorithm: str
    version: str
    config_json: dict | None
    metrics_json: dict | None
    preprocessing_json: dict | None
    artifact_path: str | None
    created_at: datetime
    updated_at: datetime