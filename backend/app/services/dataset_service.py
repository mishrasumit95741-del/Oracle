import uuid

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError, ValidationAppError
from app.data_service.csv_reader import read_csv_file
from app.data_service.file_inspector import inspect
from app.data_service.preview_builder import build_preview
from app.data_service.quality_report_builder import build_quality_report
from app.data_service.schema_mapping import validate_mapping
from app.models.dataset import Dataset
from app.repositories.dataset_repository import DatasetRepository
from app.repositories.dataset_version_repository import DatasetVersionRepository
from app.schemas.column_mapping import ColumnMapping
from app.schemas.dataset_preview import DatasetPreview
from app.schemas.quality_report import QualityReport
from app.storage.storage_interface import StorageInterface


class DatasetService:
    def __init__(self, session: Session, storage: StorageInterface):
        self.session = session
        self.storage = storage
        self.datasets = DatasetRepository(session)
        self.versions = DatasetVersionRepository(session)

    def list_for_owner(self, owner_id, offset: int = 0, limit: int = 20) -> list[Dataset]:
        return self.datasets.list_for_owner(owner_id, offset=offset, limit=limit)

    def count_for_owner(self, owner_id) -> int:
        return self.datasets.count_for_owner(owner_id)

    def get_for_owner(self, owner_id, dataset_id: uuid.UUID) -> Dataset:
        dataset = self.datasets.get_for_owner(dataset_id, owner_id)
        if dataset is None:
            raise NotFoundError("Dataset not found")
        return dataset

    def _load_csv(self, dataset: Dataset):
        path = self.storage.resolve(dataset.file_path)
        return read_csv_file(path)

    def _stored_mapping(self, dataset: Dataset) -> ColumnMapping | None:
        if not dataset.schema_json:
            return None
        raw = dataset.schema_json.get("mapping")
        if not raw:
            return None
        try:
            return ColumnMapping.model_validate(raw)
        except Exception:
            return None

    def get_columns(self, owner_id, dataset_id: uuid.UUID) -> dict:
        dataset = self.get_for_owner(owner_id, dataset_id)
        return inspect(self._load_csv(dataset))

    def list_versions(self, owner_id, dataset_id: uuid.UUID):
        self.get_for_owner(owner_id, dataset_id)
        return self.versions.list_for_dataset(dataset_id)

    def save_mapping(self, owner_id, dataset_id: uuid.UUID, mapping: ColumnMapping) -> Dataset:
        dataset = self.get_for_owner(owner_id, dataset_id)
        data = self._load_csv(dataset)
        validate_mapping(mapping, data.headers, data.rows)
        schema = dict(dataset.schema_json or {})
        schema["mapping"] = mapping.model_dump()
        dataset.schema_json = schema
        self.session.commit()
        self.session.refresh(dataset)
        return dataset

    def get_preview(
        self, owner_id, dataset_id: uuid.UUID, limit: int = 20
    ) -> DatasetPreview:
        dataset = self.get_for_owner(owner_id, dataset_id)
        data = self._load_csv(dataset)
        return build_preview(data, limit=limit, mapping=self._stored_mapping(dataset))

    def get_quality(self, owner_id, dataset_id: uuid.UUID) -> QualityReport:
        dataset = self.get_for_owner(owner_id, dataset_id)
        data = self._load_csv(dataset)
        report = build_quality_report(data, mapping=self._stored_mapping(dataset))

        latest = self.versions.get_latest(dataset.id)
        if latest is not None:
            quality = dict(latest.quality_json or {})
            quality.update(
                {
                    "row_count": report.row_count,
                    "column_count": report.column_count,
                    "duplicate_timestamps": report.duplicate_timestamps,
                    "irregular_intervals": report.irregular_intervals,
                    "non_numeric_features": report.non_numeric_features,
                    "missing_values": [m.model_dump() for m in report.missing_values],
                    "date_start": report.date_start.isoformat() if report.date_start else None,
                    "date_end": report.date_end.isoformat() if report.date_end else None,
                    "is_valid": report.is_valid,
                    "warnings": report.warnings,
                }
            )
            latest.quality_json = quality
            self.session.commit()
        return report

    def delete_for_owner(self, owner_id, dataset_id: uuid.UUID) -> None:
        dataset = self.get_for_owner(owner_id, dataset_id)
        self.storage.delete(dataset.file_path)
        self.datasets.delete(dataset)
        self.session.commit()