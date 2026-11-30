import uuid
from datetime import datetime, timedelta, timezone


def _build_csv() -> bytes:
    base = datetime(2024, 1, 1, 0, 0, 0, tzinfo=timezone.utc)
    lines = ["timestamp,target,feature"]
    for index in range(48):
        stamp = (base + timedelta(hours=index)).strftime("%Y-%m-%dT%H:%M:%SZ")
        lines.append(f"{stamp},{index * 2},1.0")
    return ("\n".join(lines) + "\n").encode("utf-8")


SERIES_CSV = _build_csv()


def _auth(client, email, password="password1"):
    client.post(
        "/api/auth/register",
        json={"name": email.split("@")[0], "email": email, "password": password},
    )
    response = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def _upload(client, headers, name="series.csv"):
    response = client.post(
        "/api/datasets/upload",
        files={"file": (name, SERIES_CSV, "text/csv")},
        headers=headers,
    )
    assert response.status_code == 201
    return response.json()["id"]


def _map(client, headers, dataset_id):
    response = client.put(
        f"/api/datasets/{dataset_id}/mapping",
        json={"timestamp": "timestamp", "target": "target", "features": ["feature"]},
        headers=headers,
    )
    assert response.status_code == 200


def _version_id(client, headers, dataset_id):
    response = client.get(f"/api/datasets/{dataset_id}/versions", headers=headers)
    assert response.status_code == 200
    return response.json()[0]["id"]


def _model_id(client, headers, algorithm):
    response = client.get("/api/models", headers=headers)
    assert response.status_code == 200
    for model in response.json():
        if model["algorithm"] == algorithm:
            return model["id"]
    raise AssertionError(f"model {algorithm} not found")


def test_owner_can_create_list_and_view_forecast(client, storage_root):
    headers = _auth(client, "alice@example.com")
    dataset_id = _upload(client, headers)
    _map(client, headers, dataset_id)
    version_id = _version_id(client, headers, dataset_id)
    model_id = _model_id(client, headers, "naive")

    created = client.post(
        "/api/forecasts",
        json={"dataset_version_id": version_id, "model_id": model_id, "horizon": 6},
        headers=headers,
    )
    assert created.status_code == 201
    body = created.json()
    run_id = body["id"]
    assert body["status"] == "completed"
    assert body["horizon"] == 6
    assert len(body["points"]) == 6
    assert body["points"][0]["actual"] is not None
    assert body["metrics_json"]["mae"] >= 0
    assert body["metrics_json"]["rmse"] >= 0

    listing = client.get("/api/forecasts", headers=headers)
    assert listing.status_code == 200
    assert listing.json()["total"] == 1
    assert listing.json()["items"][0]["id"] == run_id

    detail = client.get(f"/api/forecasts/{run_id}", headers=headers)
    assert detail.status_code == 200
    assert detail.json()["model_name"] == "naive-baseline"


def test_seasonal_naive_model_is_available(client, storage_root):
    headers = _auth(client, "alice@example.com")
    dataset_id = _upload(client, headers)
    _map(client, headers, dataset_id)
    version_id = _version_id(client, headers, dataset_id)
    model_id = _model_id(client, headers, "seasonal_naive")

    created = client.post(
        "/api/forecasts",
        json={"dataset_version_id": version_id, "model_id": model_id, "horizon": 6},
        headers=headers,
    )
    assert created.status_code == 201
    assert created.json()["metrics_json"]["season"] == 24


def test_non_owner_cannot_view_or_create(client, storage_root):
    alice = _auth(client, "alice@example.com")
    dataset_id = _upload(client, alice)
    _map(client, alice, dataset_id)
    version_id = _version_id(client, alice, dataset_id)
    model_id = _model_id(client, alice, "naive")

    created = client.post(
        "/api/forecasts",
        json={"dataset_version_id": version_id, "model_id": model_id, "horizon": 6},
        headers=alice,
    )
    run_id = created.json()["id"]

    bob = _auth(client, "bob@example.com")
    assert client.get(f"/api/forecasts/{run_id}", headers=bob).status_code == 404
    assert client.get("/api/forecasts", headers=bob).json()["total"] == 0

    forbidden = client.post(
        "/api/forecasts",
        json={"dataset_version_id": version_id, "model_id": model_id, "horizon": 6},
        headers=bob,
    )
    assert forbidden.status_code == 404


def test_invalid_horizon_is_rejected(client, storage_root):
    headers = _auth(client, "alice@example.com")
    dataset_id = _upload(client, headers)
    _map(client, headers, dataset_id)
    version_id = _version_id(client, headers, dataset_id)
    model_id = _model_id(client, headers, "naive")

    zero = client.post(
        "/api/forecasts",
        json={"dataset_version_id": version_id, "model_id": model_id, "horizon": 0},
        headers=headers,
    )
    assert zero.status_code == 422
    assert zero.json()["error"]["code"] == "validation_error"

    too_large = client.post(
        "/api/forecasts",
        json={"dataset_version_id": version_id, "model_id": model_id, "horizon": 1000},
        headers=headers,
    )
    assert too_large.status_code == 422


def test_missing_mapping_is_rejected(client, storage_root):
    headers = _auth(client, "alice@example.com")
    dataset_id = _upload(client, headers)
    version_id = _version_id(client, headers, dataset_id)
    model_id = _model_id(client, headers, "naive")

    response = client.post(
        "/api/forecasts",
        json={"dataset_version_id": version_id, "model_id": model_id, "horizon": 6},
        headers=headers,
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_unknown_model_is_rejected(client, storage_root):
    headers = _auth(client, "alice@example.com")
    dataset_id = _upload(client, headers)
    _map(client, headers, dataset_id)
    version_id = _version_id(client, headers, dataset_id)

    response = client.post(
        "/api/forecasts",
        json={
            "dataset_version_id": version_id,
            "model_id": str(uuid.uuid4()),
            "horizon": 6,
        },
        headers=headers,
    )
    assert response.status_code == 422


def test_forecasts_require_authentication(client, storage_root):
    assert client.get("/api/forecasts").status_code == 401
    assert client.get("/api/models").status_code == 401