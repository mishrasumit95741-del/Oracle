import uuid

from sqlalchemy import func, select

from app.models.job import Job
from app.repositories.base import BaseRepository


class JobRepository(BaseRepository[Job]):
    model = Job

    def get_for_owner(self, job_id: uuid.UUID, owner_id: uuid.UUID) -> Job | None:
        return self.session.scalar(
            select(Job).where(Job.id == job_id, Job.owner_id == owner_id)
        )

    def list_for_owner(
        self, owner_id: uuid.UUID, offset: int = 0, limit: int = 20
    ) -> list[Job]:
        stmt = (
            select(Job)
            .where(Job.owner_id == owner_id)
            .order_by(Job.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.session.scalars(stmt).all())

    def count_for_owner(self, owner_id: uuid.UUID) -> int:
        return (
            self.session.scalar(
                select(func.count())
                .select_from(Job)
                .where(Job.owner_id == owner_id)
            )
            or 0
        )

    def claim_next(self) -> Job | None:
        stmt = (
            select(Job)
            .where(Job.status == "pending")
            .order_by(Job.created_at.asc())
            .limit(1)
        )
        return self.session.scalars(stmt).first()

    def list_by_status(
        self, status: str, offset: int = 0, limit: int = 20
    ) -> list[Job]:
        stmt = (
            select(Job)
            .where(Job.status == status)
            .order_by(Job.created_at.asc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.session.scalars(stmt).all())

    def count_by_status(self, status: str) -> int:
        return (
            self.session.scalar(
                select(func.count())
                .select_from(Job)
                .where(Job.status == status)
            )
            or 0
        )

    def list_recent(self, offset: int = 0, limit: int = 20) -> list[Job]:
        stmt = (
            select(Job)
            .order_by(Job.created_at.desc())
            .offset(offset)
            .limit(limit)
        )
        return list(self.session.scalars(stmt).all())