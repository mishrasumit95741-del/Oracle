import importlib.util
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

_VERSIONS_DIR = (
    pathlib.Path(__file__).resolve().parents[2] / "migrations" / "versions"
)

_EXPECTED = [
    ("0001_create_users.py", "0001", None),
    ("0002_create_auth_token_tables.py", "0002", "0001"),
    ("0003_create_datasets.py", "0003", "0002"),
    ("0004_create_dataset_versions.py", "0004", "0003"),
    ("0005_create_models.py", "0005", "0004"),
    ("0006_create_forecast_runs.py", "0006", "0005"),
    ("0007_create_forecast_points.py", "0007", "0006"),
    ("0008_create_scenarios.py", "0008", "0007"),
    ("0009_create_audit_logs.py", "0009", "0008"),
    ("0010_create_jobs.py", "0010", "0009"),
]


def _load(filename: str):
    path = _VERSIONS_DIR / filename
    spec = importlib.util.spec_from_file_location(path.stem, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def test_migration_chain_is_valid():
    for filename, revision, down_revision in _EXPECTED:
        module = _load(filename)
        assert module.revision == revision
        assert module.down_revision == down_revision
        assert callable(module.upgrade)
        assert callable(module.downgrade)


def test_all_migration_files_present():
    files = {p.name for p in _VERSIONS_DIR.glob("*.py")}
    expected = {name for name, _, _ in _EXPECTED}
    assert expected.issubset(files)