from sqlalchemy.orm import Session

from app.models.dataset import Dataset
from app.models.dataset_version import DatasetVersion
from app.repositories.dataset_repository import DatasetRepository
from app.repositories.dataset_version_repository import DatasetVersionRepository
from app.storage.file_validation import validate_csv_upload
from app.storage.storage_interface import StorageInterface


class DatasetUploadService:
    def __init__(self, session: Session, storage: StorageInterface):
        self.session = session
        self.storage = storage
        self.datasets = DatasetRepository(session)
        self.versions = DatasetVersionRepository(session)

    def upload(
        self,
        owner_id,
        filename: str | None,
        content_type: str | None,
        data: bytes,
    ) -> tuple[Dataset, DatasetVersion]:
        meta = validate_csv_upload(filename, content_type, data)

        stored = self.storage.save(filename, data)

        dataset = self.datasets.create(
            Dataset(
                owner_id=owner_id,
                name=stored.display_name,
                source="upload",
                file_path=stored.relative_path,
                file_hash=stored.sha256,
                schema_json=None,
            )
        )
        version = self.versions.create(
            DatasetVersion(
                dataset_id=dataset.id,
                version=1,
                row_count=meta["row_count"],
                quality_json={
                    "column_count": meta["column_count"],
                    "columns": meta["columns"],
                },
            )
        )
        self.session.commit()
        return dataset, version