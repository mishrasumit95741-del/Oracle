from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import ORMModel


class MissingValuesSummary(BaseModel):
    column: str
    count: int
    percentage: float


class QualityReport(ORMModel):
    row_count: int
    column_count: int
    duplicate_timestamps: int
    irregular_intervals: int
    non_numeric_features: list[str]
    missing_values: list[MissingValuesSummary]
    date_start: datetime | None = None
    date_end: datetime | None = None
    is_valid: bool
    warnings: list[str]


class ValidationSummary(BaseModel):
    is_valid: bool
    errors: list[str]
    warnings: list[str]