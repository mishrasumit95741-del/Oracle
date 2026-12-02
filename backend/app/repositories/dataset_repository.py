import uuid

from sqlalchemy import func, select

from app.models.dataset import Dataset
from app.repositories.base import BaseRepository


class DatasetRepository(BaseRepository[Dataset]):
    model = Dataset

    def get_for_owner(self, dataset_id: uuid.UUID, owner_id: uuid.UUID) -> Dataset | None:
        return self.session.scalar(
            select(Dataset).where(
                Dataset.id == dataset_id, Dataset.owner_id == owner_id
            )
        )

    def list_for_owner(
        self, owner_id: uuid.UUID, offset: int = 0, limit: int = 20
    ) -> list[Dataset]:
        stmt = (
            select(Dataset)
            .where(Dataset.owner_id == owner_id)
            .order_by(Dataset.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.session.scalars(stmt).all())

    def count_for_owner(self, owner_id: uuid.UUID) -> int:
        return (
            self.session.scalar(
                select(func.count())
                .select_from(Dataset)
                .where(Dataset.owner_id == owner_id)
            )
            or 0
        )