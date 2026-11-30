import uuid

from sqlalchemy.orm import Session

from app.repositories.audit_log_repository import AuditLogRepository
from app.repositories.job_repository import JobRepository
from app.repositories.user_repository import UserRepository
from app.schemas.admin import AdminJobItem, AdminOverview, AdminUserItem
from app.schemas.audit_log import AuditLogDetail, AuditLogListItem
from app.schemas.pagination import Page

JOB_STATUSES = ("pending", "running", "completed", "failed")


class AdminService:
    def __init__(self, session: Session):
        self.session = session
        self.users = UserRepository(session)
        self.jobs = JobRepository(session)
        self.audit = AuditLogRepository(session)

    def overview(self) -> AdminOverview:
        jobs_by_status = {
            status: self.jobs.count_by_status(status) for status in JOB_STATUSES
        }
        return AdminOverview(
            total_users=self.users.count(),
            total_jobs=self.jobs.count(),
            jobs_by_status=jobs_by_status,
        )

    def list_users(self, offset: int = 0, limit: int = 20) -> Page[AdminUserItem]:
        users = self.users.list_ordered(offset=offset, limit=limit)
        total = self.users.count()
        items = [AdminUserItem.model_validate(user) for user in users]
        pages = (total + limit - 1) // limit if limit else 1
        return Page[AdminUserItem](
            items=items, total=total, page=1, page_size=limit, pages=pages
        )

    def list_jobs(self, offset: int = 0, limit: int = 20) -> Page[AdminJobItem]:
        jobs = self.jobs.list_recent(offset=offset, limit=limit)
        total = self.jobs.count()
        items = [AdminJobItem.model_validate(job) for job in jobs]
        pages = (total + limit - 1) // limit if limit else 1
        return Page[AdminJobItem](
            items=items, total=total, page=1, page_size=limit, pages=pages
        )

    def list_audit_logs(
        self, offset: int = 0, limit: int = 20
    ) -> Page[AuditLogListItem]:
        logs = self.audit.list_recent(offset=offset, limit=limit)
        total = self.audit.count()
        items = [AuditLogListItem.model_validate(log) for log in logs]
        pages = (total + limit - 1) // limit if limit else 1
        return Page[AuditLogListItem](
            items=items, total=total, page=1, page_size=limit, pages=pages
        )

    def get_audit_log(self, log_id: uuid.UUID) -> AuditLogDetail:
        from app.core.errors import NotFoundError

        log = self.audit.get(log_id)
        if log is None:
            raise NotFoundError("Audit log not found")
        return AuditLogDetail.model_validate(log)