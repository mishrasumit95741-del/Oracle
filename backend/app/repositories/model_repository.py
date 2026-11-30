from sqlalchemy import select

from app.models.ml_model import MLModel
from app.repositories.base import BaseRepository


class ModelRepository(BaseRepository[MLModel]):
    model = MLModel

    def get_by_name_version(self, name: str, version: str) -> MLModel | None:
        return self.session.scalar(
            select(MLModel).where(
                MLModel.name == name, MLModel.version == version
            )
        )

    def list_ordered(self, offset: int = 0, limit: int = 20) -> list[MLModel]:
        stmt = (
            select(MLModel)
            .order_by(MLModel.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.session.scalars(stmt).all())