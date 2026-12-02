import uuid

from sqlalchemy import func, select

from app.models.forecast_run import ForecastRun
from app.repositories.base import BaseRepository


class ForecastRunRepository(BaseRepository[ForecastRun]):
    model = ForecastRun

    def get_for_owner(
        self, run_id: uuid.UUID, owner_id: uuid.UUID
    ) -> ForecastRun | None:
        return self.session.scalar(
            select(ForecastRun).where(
                ForecastRun.id == run_id, ForecastRun.owner_id == owner_id
            )
        )

    def list_for_owner(
        self, owner_id: uuid.UUID, offset: int = 0, limit: int = 20
    ) -> list[ForecastRun]:
        stmt = (
            select(ForecastRun)
            .where(ForecastRun.owner_id == owner_id)
            .order_by(ForecastRun.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.session.scalars(stmt).all())

    def count_for_owner(self, owner_id: uuid.UUID) -> int:
        return (
            self.session.scalar(
                select(func.count())
                .select_from(ForecastRun)
                .where(ForecastRun.owner_id == owner_id)
            )
            or 0
        )