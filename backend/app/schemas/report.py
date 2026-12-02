import uuid
from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import ORMModel
from app.schemas.metrics import Metrics


class ReportMetadata(BaseModel):
    run_id: uuid.UUID
    dataset_version_id: uuid.UUID
    model_id: uuid.UUID
    horizon: int
    metrics: Metrics | None = None
    generated_at: datetime


class ReportSummary(ORMModel):
    metadata: ReportMetadata
    sections: list[str]
    caveats: list[str]