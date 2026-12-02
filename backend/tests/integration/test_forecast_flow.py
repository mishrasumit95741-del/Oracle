import uuid
from datetime import datetime, timedelta, timezone

from app.models.forecast_point import ForecastPoint
from app.models.forecast_run import ForecastRun
from app.repositories.dataset_repository import DatasetRepository


def _csv() -> bytes:
    base = datetime(2024, 1, 1, 0, 0, 0, tzinfo=timezone.utc)
    lines = ["timestamp,target,feature"]
    for index in range(48):
        stamp = (base + timedelta(hours=index)).strftime("%Y-%m-%dT%H:%M:%SZ")
        lines.append(f"{stamp},{index * 2},1.0")
    return ("\n".join(lines) + "\n").encode("utf-8")


def _auth(client, email):
    client.post(
        "/api/auth/register",
        json={"name": "flow", "email": email, "password": "password1"},
    )
    response = client.post(
        "/api/auth/login", json={"email": email, "password": "password1"}
    )
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_forecast_run_and_points_persist(client, storage_root, db_session):
    headers = _auth(client, "flow@example.com")

    upload = client.post(
        "/api/datasets/upload",
        files={"file": ("flow.csv", _csv(), "text/csv")},
        headers=headers,
    )
    assert upload.status_code == 201
    dataset_id = upload.json()["id"]

    mapping = client.put(
        f"/api/datasets/{dataset_id}/mapping",
        json={"timestamp": "timestamp", "target": "target", "features": ["feature"]},
        headers=headers,
    )
    assert mapping.status_code == 200

    quality = client.get(f"/api/datasets/{dataset_id}/quality", headers=headers)
    assert quality.status_code == 200
    assert quality.json()["is_valid"] is True

    versions = client.get(f"/api/datasets/{dataset_id}/versions", headers=headers)
    version_id = versions.json()[0]["id"]

    models = client.get("/api/models", headers=headers).json()
    naive = next(model for model in models if model["algorithm"] == "naive")

    created = client.post(
        "/api/forecasts",
        json={
            "dataset_version_id": version_id,
            "model_id": naive["id"],
            "horizon": 6,
        },
        headers=headers,
    )
    assert created.status_code == 201
    run_id = created.json()["id"]

    run = db_session.get(ForecastRun, uuid.UUID(run_id))
    assert run is not None
    assert run.status == "completed"
    assert run.horizon == 6
    assert run.metrics_json["mae"] >= 0
    assert run.metrics_json["rmse"] >= 0
    assert run.metrics_json["model"] == "naive"

    points = (
        db_session.query(ForecastPoint)
        .filter(ForecastPoint.run_id == run.id)
        .order_by(ForecastPoint.timestamp.asc())
        .all()
    )
    assert len(points) == 6
    assert points[0].actual is not None
    assert points[0].predicted == points[1].predicted

    dataset = DatasetRepository(db_session).get_for_owner(
        uuid.UUID(dataset_id), run.owner_id
    )
    assert dataset is not None