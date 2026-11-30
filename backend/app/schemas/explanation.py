import uuid

from pydantic import BaseModel

from app.schemas.common import ORMModel


class FeatureImportance(BaseModel):
    feature: str
    importance: float


class ExplanationResponse(ORMModel):
    model_id: uuid.UUID
    method: str
    features: list[FeatureImportance]
    limitations: str | None = None