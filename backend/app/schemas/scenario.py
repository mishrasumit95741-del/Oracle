import uuid
from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from app.schemas.common import ORMModel


class ScenarioCreate(BaseModel):
    name: str = Field(min_length=1)
    run_id: uuid.UUID
    model_id: uuid.UUID
    assumptions_json: dict = Field(default_factory=dict)

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("name must not be blank")
        return value

    @field_validator("assumptions_json")
    @classmethod
    def assumptions_not_empty(cls, value: dict) -> dict:
        if not value:
            raise ValueError("assumptions_json must not be empty")
        return value


class ScenarioListItem(ORMModel):
    id: uuid.UUID
    name: str
    run_id: uuid.UUID
    created_at: datetime


class ScenarioDetail(ORMModel):
    id: uuid.UUID
    owner_id: uuid.UUID
    run_id: uuid.UUID
    model_id: uuid.UUID
    name: str
    assumptions_json: dict | None
    result_summary: dict | None
    created_at: datetime
    updated_at: datetime