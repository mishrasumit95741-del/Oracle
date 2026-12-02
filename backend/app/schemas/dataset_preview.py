from datetime import datetime

from pydantic import BaseModel, Field

from app.schemas.common import ORMModel


class DatasetPreview(ORMModel):
    columns: list[str]
    rows: list[dict]
    row_count: int
    date_start: datetime | None = None
    date_end: datetime | None = None


class PreviewRequest(BaseModel):
    limit: int = Field(20, ge=1, le=500)