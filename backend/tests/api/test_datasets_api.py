import uuid

from app.models.dataset import Dataset
from app.repositories.dataset_version_repository import DatasetVersionRepository

SERIES_CSV = (
    b"timestamp,target,feature1\n"
    b"2024-01-01T00:00:00Z,10,1.5\n"
    b"2024-01-01T01:00:00Z,20,2.5\n"
    b"2024-01-01T02:00:00Z,30,3.5\n"
)

VALID_MAPPING = {
    "timestamp": "timestamp",
    "target": "target",
    "features": ["feature1"],
}


def _register_and_login(client, email, password="password1"):
    client.post(
        "/api/auth/register",
        json={"name": email.split("@")[0], "email": email, "password": password},
    )
    response = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def _upload(client, headers, name="demand.csv"):
    return client.post(
        "/api/datasets/upload",
        files={"file": (name, b"a,b\n1,2\n3,4\n", "text/csv")},
        headers=headers,
    )


def _upload_series(client, headers, name="series.csv"):
    response = client.post(
        "/api/datasets/upload",
        files={"file": (name, SERIES_CSV, "text/csv")},
        headers=headers,
    )
    assert response.status_code == 201
    return response.json()["id"]


def test_owner_can_list_get_and_delete(client, storage_root):
    headers = _register_and_login(client, "alice@example.com")
    upload = _upload(client, headers)
    assert upload.status_code == 201
    dataset_id = upload.json()["id"]
    file_path = upload.json()["file_path"]

    listing = client.get("/api/datasets", headers=headers)
    assert listing.status_code == 200
    assert any(item["id"] == dataset_id for item in listing.json())

    detail = client.get(f"/api/datasets/{dataset_id}", headers=headers)
    assert detail.status_code == 200
    assert detail.json()["id"] == dataset_id

    deleted = client.delete(f"/api/datasets/{dataset_id}", headers=headers)
    assert deleted.status_code == 204
    assert not (storage_root / file_path).exists()

    empty = client.get("/api/datasets", headers=headers)
    assert empty.json() == []


def test_other_user_cannot_access_or_delete(client, storage_root):
    alice = _register_and_login(client, "alice@example.com")
    dataset_id = _upload(client, alice).json()["id"]

    bob = _register_and_login(client, "bob@example.com")

    assert client.get(f"/api/datasets/{dataset_id}", headers=bob).status_code == 404
    assert client.delete(f"/api/datasets/{dataset_id}", headers=bob).status_code == 404

    bob_list = client.get("/api/datasets", headers=bob)
    assert bob_list.json() == []


def test_list_requires_authentication(client, storage_root):
    assert client.get("/api/datasets").status_code == 401


def test_owner_can_inspect_columns_save_mapping_preview_and_quality(client, storage_root):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, headers)

    columns = client.get(f"/api/datasets/{dataset_id}/columns", headers=headers)
    assert columns.status_code == 200
    names = [column["name"] for column in columns.json()["columns"]]
    assert names == ["timestamp", "target", "feature1"]
    assert columns.json()["row_count"] == 3

    mapping = client.put(
        f"/api/datasets/{dataset_id}/mapping", json=VALID_MAPPING, headers=headers
    )
    assert mapping.status_code == 200

    preview = client.get(
        f"/api/datasets/{dataset_id}/preview?limit=2", headers=headers
    )
    assert preview.status_code == 200
    assert preview.json()["row_count"] == 3
    assert len(preview.json()["rows"]) == 2

    quality = client.get(f"/api/datasets/{dataset_id}/quality", headers=headers)
    assert quality.status_code == 200
    assert quality.json()["row_count"] == 3
    assert quality.json()["is_valid"] is True


def test_non_owner_receives_404_for_all_phase_7a_endpoints(client, storage_root):
    alice = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, alice)
    bob = _register_and_login(client, "bob@example.com")

    assert client.get(f"/api/datasets/{dataset_id}/columns", headers=bob).status_code == 404
    assert (
        client.put(
            f"/api/datasets/{dataset_id}/mapping",
            json=VALID_MAPPING,
            headers=bob,
        ).status_code
        == 404
    )
    assert client.get(f"/api/datasets/{dataset_id}/preview", headers=bob).status_code == 404
    assert client.get(f"/api/datasets/{dataset_id}/quality", headers=bob).status_code == 404


def test_invalid_mapping_returns_422_with_standard_error_format(client, storage_root):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, headers)

    overlap = client.put(
        f"/api/datasets/{dataset_id}/mapping",
        json={
            "timestamp": "timestamp",
            "target": "target",
            "features": ["target"],
        },
        headers=headers,
    )
    assert overlap.status_code == 422
    body = overlap.json()
    assert body["error"]["code"] == "validation_error"
    assert "request_id" in body

    unknown = client.put(
        f"/api/datasets/{dataset_id}/mapping",
        json={
            "timestamp": "missing",
            "target": "target",
            "features": [],
        },
        headers=headers,
    )
    assert unknown.status_code == 422
    assert unknown.json()["error"]["code"] == "validation_error"

    same = client.put(
        f"/api/datasets/{dataset_id}/mapping",
        json={
            "timestamp": "target",
            "target": "target",
            "features": [],
        },
        headers=headers,
    )
    assert same.status_code == 422
    assert same.json()["error"]["code"] == "validation_error"


def test_invalid_preview_limit_returns_422(client, storage_root):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, headers)

    too_small = client.get(f"/api/datasets/{dataset_id}/preview?limit=0", headers=headers)
    assert too_small.status_code == 422
    assert too_small.json()["error"]["code"] == "validation_error"

    too_large = client.get(
        f"/api/datasets/{dataset_id}/preview?limit=501", headers=headers
    )
    assert too_large.status_code == 422
    assert too_large.json()["error"]["code"] == "validation_error"


def test_accepted_mapping_persists_in_schema_json(client, storage_root, db_session):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, headers)

    response = client.put(
        f"/api/datasets/{dataset_id}/mapping", json=VALID_MAPPING, headers=headers
    )
    assert response.status_code == 200

    dataset = db_session.get(Dataset, uuid.UUID(dataset_id))
    assert dataset is not None
    assert dataset.schema_json["mapping"] == VALID_MAPPING


def test_quality_report_persists_in_latest_version(client, storage_root, db_session):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, headers)
    client.put(
        f"/api/datasets/{dataset_id}/mapping", json=VALID_MAPPING, headers=headers
    )

    response = client.get(f"/api/datasets/{dataset_id}/quality", headers=headers)
    assert response.status_code == 200

    latest = DatasetVersionRepository(db_session).get_latest(uuid.UUID(dataset_id))
    assert latest is not None
    assert latest.quality_json["row_count"] == 3
    assert latest.quality_json["is_valid"] is True
    assert latest.quality_json["duplicate_timestamps"] == 0


def test_remapping_safely_replaces_prior_mapping_and_report(client, storage_root, db_session):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, headers)

    first = client.put(
        f"/api/datasets/{dataset_id}/mapping", json=VALID_MAPPING, headers=headers
    )
    assert first.status_code == 200
    client.get(f"/api/datasets/{dataset_id}/quality", headers=headers)

    replacement = {
        "timestamp": "timestamp",
        "target": "target",
        "features": [],
    }
    second = client.put(
        f"/api/datasets/{dataset_id}/mapping", json=replacement, headers=headers
    )
    assert second.status_code == 200

    dataset = db_session.get(Dataset, uuid.UUID(dataset_id))
    assert dataset.schema_json["mapping"] == replacement

    quality = client.get(f"/api/datasets/{dataset_id}/quality", headers=headers)
    assert quality.status_code == 200
    assert quality.json()["is_valid"] is True

    versions = DatasetVersionRepository(db_session).list_for_dataset(uuid.UUID(dataset_id))
    assert len(versions) == 1


def test_full_upload_mapping_preview_quality_workflow(client, storage_root):
    headers = _register_and_login(client, "alice@example.com")

    upload = client.post(
        "/api/datasets/upload",
        files={"file": ("workflow.csv", SERIES_CSV, "text/csv")},
        headers=headers,
    )
    assert upload.status_code == 201
    dataset_id = upload.json()["id"]

    assert client.get(
        f"/api/datasets/{dataset_id}/columns", headers=headers
    ).status_code == 200
    assert client.put(
        f"/api/datasets/{dataset_id}/mapping", json=VALID_MAPPING, headers=headers
    ).status_code == 200

    preview = client.get(
        f"/api/datasets/{dataset_id}/preview?limit=10", headers=headers
    )
    assert preview.status_code == 200
    assert preview.json()["row_count"] == 3
    assert len(preview.json()["rows"]) == 3

    quality = client.get(f"/api/datasets/{dataset_id}/quality", headers=headers)
    assert quality.status_code == 200
    assert quality.json()["is_valid"] is True
    assert quality.json()["column_count"] == 3


def _create_forecast(client, headers, dataset_id):
    client.put(
        f"/api/datasets/{dataset_id}/mapping", json=VALID_MAPPING, headers=headers
    )
    versions = client.get(f"/api/datasets/{dataset_id}/versions", headers=headers)
    version_id = versions.json()[0]["id"]
    models = client.get("/api/models", headers=headers).json()
    model_id = models[0]["id"]
    response = client.post(
        "/api/forecasts",
        json={
            "dataset_version_id": version_id,
            "model_id": model_id,
            "horizon": 2,
        },
        headers=headers,
    )
    assert response.status_code == 201
    return response.json()["id"]


def test_delete_dataset_without_forecast_runs(client, storage_root):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload(client, headers).json()["id"]

    deleted = client.delete(f"/api/datasets/{dataset_id}", headers=headers)
    assert deleted.status_code == 204
    assert client.get(f"/api/datasets/{dataset_id}", headers=headers).status_code == 404


def test_delete_dataset_with_one_forecast_run(client, storage_root):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, headers)
    _create_forecast(client, headers, dataset_id)

    deleted = client.delete(f"/api/datasets/{dataset_id}", headers=headers)
    assert deleted.status_code == 204

    remaining = client.get("/api/forecasts", headers=headers)
    assert remaining.status_code == 200
    assert remaining.json()["total"] == 0


def test_delete_dataset_with_multiple_forecast_runs(client, storage_root):
    headers = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, headers)
    _create_forecast(client, headers, dataset_id)
    _create_forecast(client, headers, dataset_id)

    deleted = client.delete(f"/api/datasets/{dataset_id}", headers=headers)
    assert deleted.status_code == 204
    assert client.get("/api/forecasts", headers=headers).json()["total"] == 0


def test_delete_other_users_dataset_is_rejected(client, storage_root):
    alice = _register_and_login(client, "alice@example.com")
    dataset_id = _upload_series(client, alice)
    _create_forecast(client, alice, dataset_id)

    bob = _register_and_login(client, "bob@example.com")
    denied = client.delete(f"/api/datasets/{dataset_id}", headers=bob)
    assert denied.status_code == 404

    still_there = client.get(f"/api/datasets/{dataset_id}", headers=alice)
    assert still_there.status_code == 200