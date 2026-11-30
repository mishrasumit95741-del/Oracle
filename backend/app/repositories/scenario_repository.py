import uuid

from sqlalchemy import select

from app.models.scenario import Scenario
from app.repositories.base import BaseRepository


class ScenarioRepository(BaseRepository[Scenario]):
    model = Scenario

    def get_for_owner(
        self, scenario_id: uuid.UUID, owner_id: uuid.UUID
    ) -> Scenario | None:
        return self.session.scalar(
            select(Scenario).where(
                Scenario.id == scenario_id, Scenario.owner_id == owner_id
            )
        )

    def list_for_owner(
        self, owner_id: uuid.UUID, offset: int = 0, limit: int = 20
    ) -> list[Scenario]:
        stmt = (
            select(Scenario)
            .where(Scenario.owner_id == owner_id)
            .order_by(Scenario.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.session.scalars(stmt).all())

    def list_for_run(self, run_id: uuid.UUID) -> list[Scenario]:
        stmt = (
            select(Scenario)
            .where(Scenario.run_id == run_id)
            .order_by(Scenario.created_at.asc())
        )
        return list(self.session.scalars(stmt).all())