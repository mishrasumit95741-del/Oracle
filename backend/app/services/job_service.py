import uuid

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.models.job import Job
from app.repositories.job_repository import JobRepository
from app.schemas.job import (
    JobCreate,
    JobDetail,
    JobList,
    JobListItem,
)


class JobService:
    def __init__(self, session: Session):
        self.session = session
        self.jobs = JobRepository(session)

    def create_for_owner(self, owner_id: uuid.UUID, payload: JobCreate) -> JobDetail:
        job = Job(
            owner_id=owner_id,
            type=payload.type,
            status="pending",
            payload=payload.payload,
            max_attempts=payload.max_attempts,
        )
        created = self.jobs.create(job)
        self.session.commit()
        self.session.refresh(created)
        return self._detail(created)

    def list_for_owner(
        self, owner_id: uuid.UUID, offset: int = 0, limit: int = 20
    ) -> JobList:
        jobs = self.jobs.list_for_owner(owner_id, offset=offset, limit=limit)
        total = self.jobs.count_for_owner(owner_id)
        return JobList(
            items=[self._list_item(job) for job in jobs],
            total=total,
            page=1,
            page_size=limit,
        )

    def get_for_owner(self, owner_id: uuid.UUID, job_id: uuid.UUID) -> JobDetail:
        job = self.jobs.get_for_owner(job_id, owner_id)
        if job is None:
            raise NotFoundError("Job not found")
        return self._detail(job)

    def delete_for_owner(self, owner_id: uuid.UUID, job_id: uuid.UUID) -> None:
        job = self.jobs.get_for_owner(job_id, owner_id)
        if job is None:
            raise NotFoundError("Job not found")
        self.jobs.delete(job)
        self.session.commit()

    def _list_item(self, job: Job) -> JobListItem:
        return JobListItem(
            id=job.id,
            owner_id=job.owner_id,
            type=job.type,
            status=job.status,
            attempts=job.attempts,
            created_at=job.created_at,
        )

    def _detail(self, job: Job) -> JobDetail:
        return JobDetail.model_validate(job)