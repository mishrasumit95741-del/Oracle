from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.schemas.model_registry import ModelListItem
from app.services.forecast_service import ForecastService
from app.core.config import get_settings
from app.storage.local_storage import LocalStorage
from app.storage.storage_interface import StorageInterface

router = APIRouter(prefix="/models", tags=["models"])


def get_storage() -> StorageInterface:
    return LocalStorage(get_settings().storage_root)


@router.get("", response_model=list[ModelListItem])
def list_models(
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> list[ModelListItem]:
    models = ForecastService(db, storage).list_models()
    return [ModelListItem.model_validate(model) for model in models]