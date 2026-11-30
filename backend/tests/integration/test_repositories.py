import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

from sqlalchemy import create_engine
from sqlalchemy.orm import Session

from app.db import all_models  # noqa: F401
from app.db.base import Base
from app.models.dataset import Dataset
from app.models.dataset_version import DatasetVersion
from app.models.forecast_run import ForecastRun
from app.models.job import Job
from app.models.ml_model import MLModel
from app.models.user import User
from app.repositories.dataset_repository import DatasetRepository
from app.repositories.dataset_version_repository import DatasetVersionRepository
from app.repositories.forecast_run_repository import ForecastRunRepository
from app.repositories.job_repository import JobRepository
from app.repositories.model_repository import ModelRepository
from app.repositories.user_repository import UserRepository


def _session() -> Session:
    engine = create_engine("sqlite+pysqlite:///:memory:")
    Base.metadata.create_all(engine)
    return Session(engine)


def test_user_and_dataset_owner_filtering():
    with _session() as session:
        users = UserRepository(session)
        datasets = DatasetRepository(session)

        alice = users.create(User(name="Alice", email="alice@example.com", password_hash="h"))
        bob = users.create(User(name="Bob", email="bob@example.com", password_hash="h"))
        session.commit()

        assert users.get_by_email("alice@example.com").id == alice.id

        datasets.create(
            Dataset(owner_id=alice.id, name="a", source="s", file_path="p", file_hash="h")
        )
        session.commit()

        assert datasets.count_for_owner(alice.id) == 1
        assert datasets.count_for_owner(bob.id) == 0

        alice_dataset = datasets.list_for_owner(alice.id)[0]
        assert alice_dataset.owner_id == alice.id
        assert datasets.get_for_owner(alice_dataset.id, alice.id) is not None
        assert datasets.get_for_owner(alice_dataset.id, bob.id) is None


def test_forecast_and_job_repositories():
    with _session() as session:
        users = UserRepository(session)
        datasets = DatasetRepository(session)
        versions = DatasetVersionRepository(session)
        models = ModelRepository(session)
        runs = ForecastRunRepository(session)
        jobs = JobRepository(session)

        user = users.create(User(name="A", email="a@x.com", password_hash="h"))
        dataset = datasets.create(
            Dataset(owner_id=user.id, name="d", source="s", file_path="p", file_hash="h")
        )
        version = versions.create(DatasetVersion(dataset_id=dataset.id, version=1))
        model = models.create(MLModel(name="naive", algorithm="naive", version="1"))
        run = runs.create(
            ForecastRun(
                owner_id=user.id,
                dataset_version_id=version.id,
                model_id=model.id,
                horizon=24,
                status="pending",
            )
        )
        jobs.create(Job(owner_id=user.id, type="forecast", status="pending"))
        session.commit()

        assert runs.get_for_owner(run.id, user.id) is not None
        assert runs.count_for_owner(user.id) == 1
        assert models.get_by_name_version("naive", "1").id == model.id
        assert jobs.claim_next() is not None