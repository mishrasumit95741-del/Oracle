import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.schemas.job import JobCreate, JobDetail, JobList
from app.schemas.pagination import PaginationParams
from app.services.job_service import JobService

router = APIRouter(prefix="/jobs", tags=["jobs"])


@router.post("", response_model=JobDetail, status_code=status.HTTP_201_CREATED)
def create_job(
    payload: JobCreate,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JobDetail:
    return JobService(db).create_for_owner(user.id, payload)


@router.get("", response_model=JobList)
def list_jobs(
    pagination: PaginationParams = Depends(),
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JobList:
    return JobService(db).list_for_owner(
        user.id, offset=pagination.offset, limit=pagination.limit
    )


@router.get("/{job_id}", response_model=JobDetail)
def get_job(
    job_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> JobDetail:
    return JobService(db).get_for_owner(user.id, job_id)


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_job(
    job_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    JobService(db).delete_for_owner(user.id, job_id)