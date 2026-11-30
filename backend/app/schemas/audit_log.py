import uuid
from datetime import datetime

from app.schemas.common import ORMModel


class AuditLogListItem(ORMModel):
    id: uuid.UUID
    user_id: uuid.UUID | None
    action: str
    target_type: str | None
    target_id: str | None
    created_at: datetime


class AuditLogDetail(AuditLogListItem):
    request_id: str | None = None
    meta: dict | None = None