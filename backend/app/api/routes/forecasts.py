import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.core.config import get_settings
from app.schemas.forecast import ForecastCreate, ForecastRunDetail, ForecastRunList
from app.schemas.pagination import PaginationParams
from app.services.forecast_service import ForecastService
from app.storage.local_storage import LocalStorage
from app.storage.storage_interface import StorageInterface

router = APIRouter(prefix="/forecasts", tags=["forecasts"])


def get_storage() -> StorageInterface:
    return LocalStorage(get_settings().storage_root)


def _service(db: Session, storage: StorageInterface) -> ForecastService:
    return ForecastService(db, storage)


@router.post("", response_model=ForecastRunDetail, status_code=status.HTTP_201_CREATED)
def create_forecast(
    payload: ForecastCreate,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> ForecastRunDetail:
    return _service(db, storage).create_run(user.id, payload)


@router.get("", response_model=ForecastRunList)
def list_forecasts(
    pagination: PaginationParams = Depends(),
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> ForecastRunList:
    return _service(db, storage).list_runs(
        user.id, offset=pagination.offset, limit=pagination.limit
    )


@router.get("/{run_id}", response_model=ForecastRunDetail)
def get_forecast(
    run_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> ForecastRunDetail:
    return _service(db, storage).get_run(user.id, run_id)