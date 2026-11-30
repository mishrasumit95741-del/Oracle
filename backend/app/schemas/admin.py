import uuid
from datetime import datetime

from app.core.constants import Role
from app.schemas.common import ORMModel


class AdminUserItem(ORMModel):
    id: uuid.UUID
    email: str
    role: Role
    created_at: datetime


class AdminJobItem(ORMModel):
    id: uuid.UUID
    type: str
    status: str
    created_at: datetime


class AdminOverview(ORMModel):
    total_users: int
    total_jobs: int
    jobs_by_status: dict[str, int]