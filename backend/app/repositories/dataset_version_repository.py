import uuid

from sqlalchemy import select

from app.models.dataset_version import DatasetVersion
from app.repositories.base import BaseRepository


class DatasetVersionRepository(BaseRepository[DatasetVersion]):
    model = DatasetVersion

    def list_for_dataset(self, dataset_id: uuid.UUID) -> list[DatasetVersion]:
        stmt = (
            select(DatasetVersion)
            .where(DatasetVersion.dataset_id == dataset_id)
            .order_by(DatasetVersion.version.asc())
        )
        return list(self.session.scalars(stmt).all())

    def get_latest(self, dataset_id: uuid.UUID) -> DatasetVersion | None:
        stmt = (
            select(DatasetVersion)
            .where(DatasetVersion.dataset_id == dataset_id)
            .order_by(DatasetVersion.version.desc())
            .limit(1)
        )
        return self.session.scalars(stmt).first()