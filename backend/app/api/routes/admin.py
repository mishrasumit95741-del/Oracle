import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_admin, get_db
from app.schemas.admin import AdminJobItem, AdminOverview, AdminUserItem
from app.schemas.audit_log import AuditLogDetail, AuditLogListItem
from app.schemas.pagination import Page, PaginationParams
from app.services.admin_service import AdminService

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/overview", response_model=AdminOverview)
def admin_overview(
    user=Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> AdminOverview:
    return AdminService(db).overview()


@router.get("/users", response_model=Page[AdminUserItem])
def admin_users(
    pagination: PaginationParams = Depends(),
    user=Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Page[AdminUserItem]:
    return AdminService(db).list_users(
        offset=pagination.offset, limit=pagination.limit
    )


@router.get("/jobs", response_model=Page[AdminJobItem])
def admin_jobs(
    pagination: PaginationParams = Depends(),
    user=Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Page[AdminJobItem]:
    return AdminService(db).list_jobs(
        offset=pagination.offset, limit=pagination.limit
    )


@router.get("/audit-logs", response_model=Page[AuditLogListItem])
def admin_audit_logs(
    pagination: PaginationParams = Depends(),
    user=Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> Page[AuditLogListItem]:
    return AdminService(db).list_audit_logs(
        offset=pagination.offset, limit=pagination.limit
    )


@router.get("/audit-logs/{log_id}", response_model=AuditLogDetail)
def admin_audit_log_detail(
    log_id: uuid.UUID,
    user=Depends(get_current_admin),
    db: Session = Depends(get_db),
) -> AuditLogDetail:
    return AdminService(db).get_audit_log(log_id)