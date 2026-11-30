import uuid
from datetime import datetime

from pydantic import BaseModel

from app.schemas.common import ORMModel


class ScenarioDifferencePoint(BaseModel):
    timestamp: datetime
    baseline: float
    scenario: float
    absolute_diff: float
    percentage_diff: float | None = None


class ScenarioComparison(ORMModel):
    baseline_run_id: uuid.UUID
    scenario_id: uuid.UUID
    points: list[ScenarioDifferencePoint]
    mean_absolute_diff: float | None = None
    mean_percentage_diff: float | None = None