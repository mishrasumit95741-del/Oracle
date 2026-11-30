import uuid
from datetime import datetime

from pydantic import BaseModel, field_validator

from app.core.constants import Role
from app.schemas.common import ORMModel


class UserDetail(ORMModel):
    id: uuid.UUID
    name: str
    email: str
    role: Role
    created_at: datetime
    updated_at: datetime


class UserListItem(ORMModel):
    id: uuid.UUID
    name: str
    email: str
    role: Role
    created_at: datetime


class CurrentUserResponse(ORMModel):
    id: uuid.UUID
    name: str
    email: str
    role: Role
    created_at: datetime


class UserUpdateRequest(BaseModel):
    name: str | None = None

    @field_validator("name")
    @classmethod
    def name_not_blank(cls, value: str | None) -> str | None:
        if value is not None and not value.strip():
            raise ValueError("name must not be blank")
        return value