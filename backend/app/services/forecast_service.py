import uuid

from sqlalchemy.orm import Session

from app.core.errors import NotFoundError, ValidationAppError
from app.data_service.csv_reader import read_csv_file
from app.data_service.numeric_validation import parse_numeric
from app.data_service.schema_mapping import validate_mapping
from app.data_service.timestamp_validation import parse_timestamp
from app.forecasting.baseline import (
    NAIVE,
    SEASONAL_NAIVE,
    run_baseline,
)
from app.models.forecast_point import ForecastPoint
from app.models.forecast_run import ForecastRun
from app.models.ml_model import MLModel
from app.repositories.dataset_version_repository import DatasetVersionRepository
from app.repositories.forecast_point_repository import ForecastPointRepository
from app.repositories.forecast_run_repository import ForecastRunRepository
from app.repositories.model_repository import ModelRepository
from app.schemas.column_mapping import ColumnMapping
from app.schemas.forecast import (
    ForecastCreate,
    ForecastRunDetail,
    ForecastRunList,
    ForecastRunListItem,
)
from app.schemas.forecast_point import ForecastPointDetail
from app.storage.storage_interface import StorageInterface

BASELINE_MODEL_SPECS = (
    ("naive-baseline", NAIVE, "1.0"),
    ("seasonal-naive-baseline", SEASONAL_NAIVE, "1.0"),
)


def ensure_baseline_models(session: Session) -> dict[str, MLModel]:
    repository = ModelRepository(session)
    models: dict[str, MLModel] = {}
    for name, algorithm, version in BASELINE_MODEL_SPECS:
        model = repository.get_by_name_version(name, version)
        if model is None:
            model = repository.create(
                MLModel(
                    name=name,
                    algorithm=algorithm,
                    version=version,
                    config_json={"type": "baseline"},
                )
            )
        models[algorithm] = model
    session.commit()
    return models


class ForecastService:
    def __init__(self, session: Session, storage: StorageInterface):
        self.session = session
        self.storage = storage
        self.models = ModelRepository(session)
        self.versions = DatasetVersionRepository(session)
        self.runs = ForecastRunRepository(session)
        self.points = ForecastPointRepository(session)

    def list_models(self) -> list[MLModel]:
        ensure_baseline_models(self.session)
        return self.models.list_ordered()

    def _load_series(self, dataset_version_id: uuid.UUID, owner_id: uuid.UUID):
        version = self.versions.get(dataset_version_id)
        if version is None:
            raise NotFoundError("Dataset version not found")
        dataset = version.dataset
        if dataset.owner_id != owner_id:
            raise NotFoundError("Dataset not found")

        mapping_raw = (dataset.schema_json or {}).get("mapping")
        if not mapping_raw:
            raise ValidationAppError(
                "Dataset has no saved column mapping; configure mapping first"
            )
        mapping = ColumnMapping.model_validate(mapping_raw)

        data = read_csv_file(self.storage.resolve(dataset.file_path))
        validate_mapping(mapping, data.headers, data.rows)

        timestamp_index = data.headers.index(mapping.timestamp)
        target_index = data.headers.index(mapping.target)

        timestamps = []
        values: list[float] = []
        for row_number, row in enumerate(data.rows, start=1):
            raw_timestamp = row[timestamp_index] if timestamp_index < len(row) else ""
            raw_value = row[target_index] if target_index < len(row) else ""
            if raw_timestamp.strip() == "" or raw_value.strip() == "":
                continue
            timestamp = parse_timestamp(raw_timestamp)
            value = parse_numeric(raw_value)
            if timestamp is None or value is None:
                raise ValidationAppError(
                    f"Row {row_number} has an invalid timestamp or target value"
                )
            timestamps.append(timestamp)
            values.append(value)

        order = sorted(range(len(timestamps)), key=lambda index: timestamps[index])
        timestamps = [timestamps[index] for index in order]
        values = [values[index] for index in order]
        return timestamps, values

    def create_run(self, owner_id: uuid.UUID, payload: ForecastCreate) -> ForecastRunDetail:
        ensure_baseline_models(self.session)
        model = self.models.get(payload.model_id)
        if model is None:
            raise ValidationAppError("Unknown model")
        if model.algorithm not in (NAIVE, SEASONAL_NAIVE):
            raise ValidationAppError(
                f"Model '{model.algorithm}' is not a supported baseline model"
            )

        timestamps, values = self._load_series(payload.dataset_version_id, owner_id)
        result = run_baseline(timestamps, values, payload.horizon, model.algorithm)

        metrics = {
            "mae": result.mae,
            "rmse": result.rmse,
            "count": len(result.points),
            "train_size": result.train_size,
            "test_size": result.test_size,
            "season": result.season,
            "model": result.model,
            "horizon": result.horizon,
        }

        run = ForecastRun(
            owner_id=owner_id,
            dataset_version_id=payload.dataset_version_id,
            model_id=model.id,
            horizon=payload.horizon,
            status="completed",
            metrics_json=metrics,
        )
        self.session.add(run)
        self.session.flush()

        self.points.create_many(
            [
                ForecastPoint(
                    run_id=run.id,
                    timestamp=point.timestamp,
                    actual=point.actual,
                    predicted=point.predicted,
                )
                for point in result.points
            ]
        )
        self.session.commit()
        self.session.refresh(run)
        return self._detail(run)

    def list_runs(
        self, owner_id: uuid.UUID, offset: int = 0, limit: int = 20
    ) -> ForecastRunList:
        ensure_baseline_models(self.session)
        runs = self.runs.list_for_owner(owner_id, offset=offset, limit=limit)
        total = self.runs.count_for_owner(owner_id)
        return ForecastRunList(
            items=[self._list_item(run) for run in runs],
            total=total,
            page=1,
            page_size=limit,
        )

    def get_run(self, owner_id: uuid.UUID, run_id: uuid.UUID) -> ForecastRunDetail:
        run = self.runs.get_for_owner(run_id, owner_id)
        if run is None:
            raise NotFoundError("Forecast run not found")
        return self._detail(run)

    def _list_item(self, run: ForecastRun) -> ForecastRunListItem:
        return ForecastRunListItem(
            id=run.id,
            model_id=run.model_id,
            model_name=run.model.name,
            algorithm=run.model.algorithm,
            dataset_version_id=run.dataset_version_id,
            horizon=run.horizon,
            status=run.status,
            metrics_json=run.metrics_json,
            created_at=run.created_at,
        )

    def _detail(self, run: ForecastRun) -> ForecastRunDetail:
        points = self.points.list_for_run(run.id)
        return ForecastRunDetail(
            id=run.id,
            owner_id=run.owner_id,
            dataset_version_id=run.dataset_version_id,
            model_id=run.model_id,
            model_name=run.model.name,
            algorithm=run.model.algorithm,
            horizon=run.horizon,
            status=run.status,
            metrics_json=run.metrics_json,
            error_details=run.error_details,
            created_at=run.created_at,
            updated_at=run.updated_at,
            points=[ForecastPointDetail.model_validate(point) for point in points],
        )