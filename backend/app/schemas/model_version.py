import uuid
from datetime import datetime

from app.schemas.common import ORMModel


class ModelVersionListItem(ORMModel):
    id: uuid.UUID
    name: str
    version: str
    algorithm: str
    created_at: datetime


class ModelVersionDetail(ModelVersionListItem):
    config_json: dict | None = None
    metrics_json: dict | None = None
    preprocessing_json: dict | None = None
    artifact_path: str | None = None
    updated_at: datetime