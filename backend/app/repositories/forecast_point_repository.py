import uuid

from sqlalchemy import select

from app.models.forecast_point import ForecastPoint
from app.repositories.base import BaseRepository


class ForecastPointRepository(BaseRepository[ForecastPoint]):
    model = ForecastPoint

    def list_for_run(self, run_id: uuid.UUID) -> list[ForecastPoint]:
        stmt = (
            select(ForecastPoint)
            .where(ForecastPoint.run_id == run_id)
            .order_by(ForecastPoint.timestamp.asc())
        )
        return list(self.session.scalars(stmt).all())

    def create_many(self, points: list[ForecastPoint]) -> list[ForecastPoint]:
        self.session.add_all(points)
        self.session.flush()
        return points