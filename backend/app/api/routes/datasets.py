import uuid

from fastapi import APIRouter, Depends, File, Query, UploadFile, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.core.config import get_settings
from app.schemas.column_mapping import ColumnMapping
from app.schemas.dataset import DatasetDetail, DatasetListItem
from app.schemas.dataset_preview import DatasetPreview
from app.schemas.dataset_version import DatasetVersionDetail
from app.schemas.pagination import PaginationParams
from app.schemas.quality_report import QualityReport
from app.services.dataset_service import DatasetService
from app.services.dataset_upload_service import DatasetUploadService
from app.storage.local_storage import LocalStorage
from app.storage.storage_interface import StorageInterface

router = APIRouter(prefix="/datasets", tags=["datasets"])


def get_storage() -> StorageInterface:
    return LocalStorage(get_settings().storage_root)


def _service(db: Session, storage: StorageInterface) -> DatasetService:
    return DatasetService(db, storage)


@router.post("/upload", response_model=DatasetDetail, status_code=status.HTTP_201_CREATED)
async def upload_dataset(
    file: UploadFile = File(...),
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> DatasetDetail:
    data = await file.read()
    dataset, _version = DatasetUploadService(db, storage).upload(
        user.id, file.filename, file.content_type, data
    )
    return DatasetDetail.model_validate(dataset)


@router.get("", response_model=list[DatasetListItem])
def list_datasets(
    pagination: PaginationParams = Depends(),
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> list[DatasetListItem]:
    service = _service(db, storage)
    datasets = service.list_for_owner(user.id, pagination.offset, pagination.limit)
    return [DatasetListItem.model_validate(dataset) for dataset in datasets]


@router.get("/{dataset_id}", response_model=DatasetDetail)
def get_dataset(
    dataset_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> DatasetDetail:
    dataset = _service(db, storage).get_for_owner(user.id, dataset_id)
    return DatasetDetail.model_validate(dataset)


@router.get("/{dataset_id}/columns", response_model=dict)
def get_dataset_columns(
    dataset_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> dict:
    return _service(db, storage).get_columns(user.id, dataset_id)


@router.put("/{dataset_id}/mapping", response_model=DatasetDetail)
def save_dataset_mapping(
    dataset_id: uuid.UUID,
    mapping: ColumnMapping,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> DatasetDetail:
    dataset = _service(db, storage).save_mapping(user.id, dataset_id, mapping)
    return DatasetDetail.model_validate(dataset)


@router.get("/{dataset_id}/versions", response_model=list[DatasetVersionDetail])
def list_dataset_versions(
    dataset_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> list[DatasetVersionDetail]:
    versions = _service(db, storage).list_versions(user.id, dataset_id)
    return [DatasetVersionDetail.model_validate(version) for version in versions]


@router.get("/{dataset_id}/preview", response_model=DatasetPreview)
def get_dataset_preview(
    dataset_id: uuid.UUID,
    limit: int = Query(20, ge=1, le=500),
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> DatasetPreview:
    return _service(db, storage).get_preview(user.id, dataset_id, limit=limit)


@router.get("/{dataset_id}/quality", response_model=QualityReport)
def get_dataset_quality(
    dataset_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> QualityReport:
    return _service(db, storage).get_quality(user.id, dataset_id)


@router.delete("/{dataset_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_dataset(
    dataset_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
    storage: StorageInterface = Depends(get_storage),
) -> None:
    _service(db, storage).delete_for_owner(user.id, dataset_id)