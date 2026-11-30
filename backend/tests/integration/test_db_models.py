import pathlib
import sys
import uuid
from datetime import datetime, timezone

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.core.constants import Role
from app.db import all_models  # noqa: F401  (ensures metadata is populated)
from app.db.base import Base
from app.models.audit_log import AuditLog
from app.models.dataset import Dataset
from app.models.dataset_version import DatasetVersion
from app.models.forecast_point import ForecastPoint
from app.models.forecast_run import ForecastRun
from app.models.job import Job
from app.models.ml_model import MLModel
from app.models.scenario import Scenario
from app.models.user import User


def _session() -> Session:
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    return Session(engine)


def test_model_graph_inserts_and_relationships():
    with _session() as session:
        user = User(name="Alice", email="alice@example.com", password_hash="hash")
        session.add(user)
        session.flush()

        assert isinstance(user.id, uuid.UUID)
        assert user.role == Role.USER
        assert user.created_at is not None

        dataset = Dataset(
            owner_id=user.id,
            name="demand",
            source="public",
            file_path="storage/uploads/x.csv",
            file_hash="abc123",
            schema_json={"timestamp": "timestamp", "demand": "demand_mw"},
        )
        session.add(dataset)
        session.flush()

        version = DatasetVersion(
            dataset_id=dataset.id, version=1, row_count=100, quality_json={"missing": 2}
        )
        session.add(version)
        session.flush()

        model = MLModel(
            name="naive",
            algorithm="seasonal_naive",
            version="1",
            config_json={"season": 24},
            metrics_json={"mae": 1.0},
            preprocessing_json={"impute": "forward"},
            artifact_path="storage/model_artifacts/naive",
        )
        session.add(model)
        session.flush()

        run = ForecastRun(
            owner_id=user.id,
            dataset_version_id=version.id,
            model_id=model.id,
            horizon=24,
            status="pending",
        )
        session.add(run)
        session.flush()

        session.add(
            ForecastPoint(
                run_id=run.id,
                timestamp=datetime(2025, 1, 2, tzinfo=timezone.utc),
                actual=10.0,
                predicted=9.5,
                lower_bound=8.0,
                upper_bound=11.0,
            )
        )
        session.flush()

        scenario = Scenario(
            owner_id=user.id,
            run_id=run.id,
            model_id=model.id,
            name="warm",
            assumptions_json={"temperature": 30},
            result_summary={"delta_pct": 2.5},
        )
        job = Job(
            owner_id=user.id,
            type="forecast",
            status="pending",
            payload={"run_id": str(run.id)},
        )
        audit = AuditLog(
            user_id=user.id,
            action="forecast.create",
            target_type="forecast_run",
            target_id=str(run.id),
            request_id="req-1",
            meta={"horizon": 24},
        )
        session.add_all([scenario, job, audit])
        session.commit()

        assert user.datasets[0].id == dataset.id
        assert dataset.versions[0].id == version.id
        assert version.forecast_runs[0].id == run.id
        assert run.points[0].predicted == 9.5
        assert run.scenarios[0].name == "warm"
        assert run.owner.id == user.id
        assert audit.user.id == user.id
        assert audit.meta == {"horizon": 24}
        assert job.attempts == 0