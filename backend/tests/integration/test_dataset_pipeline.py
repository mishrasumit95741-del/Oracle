import uuid

from app.models.dataset import Dataset
from app.repositories.dataset_repository import DatasetRepository
from app.repositories.dataset_version_repository import DatasetVersionRepository

SERIES_CSV = (
    b"timestamp,target,feature1,feature2\n"
    b"2024-01-01T00:00:00Z,10,1.0,a\n"
    b"2024-01-01T01:00:00Z,20,2.0,b\n"
    b"2024-01-01T02:00:00Z,30,3.0,c\n"
    b"2024-01-01T03:00:00Z,40,4.0,d\n"
)

MAPPING = {
    "timestamp": "timestamp",
    "target": "target",
    "features": ["feature1", "feature2"],
}


def _register_and_login(client, email="pipeline@example.com", password="password1"):
    client.post(
        "/api/auth/register",
        json={"name": "pipeline", "email": email, "password": password},
    )
    response = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_full_dataset_pipeline(client, storage_root, db_session):
    headers = _register_and_login(client)

    upload = client.post(
        "/api/datasets/upload",
        files={"file": ("pipeline.csv", SERIES_CSV, "text/csv")},
        headers=headers,
    )
    assert upload.status_code == 201
    dataset_id = upload.json()["id"]
    file_path = upload.json()["file_path"]
    assert (storage_root / file_path).exists()

    columns = client.get(f"/api/datasets/{dataset_id}/columns", headers=headers)
    assert columns.status_code == 200
    assert [column["name"] for column in columns.json()["columns"]] == [
        "timestamp",
        "target",
        "feature1",
        "feature2",
    ]
    assert columns.json()["row_count"] == 4

    mapping = client.put(
        f"/api/datasets/{dataset_id}/mapping", json=MAPPING, headers=headers
    )
    assert mapping.status_code == 200

    preview = client.get(
        f"/api/datasets/{dataset_id}/preview?limit=2", headers=headers
    )
    assert preview.status_code == 200
    assert preview.json()["row_count"] == 4
    assert len(preview.json()["rows"]) == 2
    assert preview.json()["date_start"] is not None
    assert preview.json()["date_end"] is not None

    quality = client.get(f"/api/datasets/{dataset_id}/quality", headers=headers)
    assert quality.status_code == 200
    body = quality.json()
    assert body["row_count"] == 4
    assert body["column_count"] == 4
    assert body["duplicate_timestamps"] == 0
    assert body["irregular_intervals"] == 0
    assert body["is_valid"] is True

    dataset = db_session.get(Dataset, uuid.UUID(dataset_id))
    assert dataset is not None
    assert dataset.schema_json["mapping"] == MAPPING

    versions = DatasetVersionRepository(db_session).list_for_dataset(uuid.UUID(dataset_id))
    assert len(versions) == 1
    assert versions[0].quality_json["row_count"] == 4
    assert versions[0].quality_json["is_valid"] is True

    listed = DatasetRepository(db_session).list_for_owner(dataset.owner_id)
    assert any(item.id == dataset.id for item in listed)


def test_invalid_mapping_does_not_persist(client, storage_root, db_session):
    headers = _register_and_login(client, email="pipeline2@example.com")

    upload = client.post(
        "/api/datasets/upload",
        files={"file": ("pipeline2.csv", SERIES_CSV, "text/csv")},
        headers=headers,
    )
    assert upload.status_code == 201
    dataset_id = upload.json()["id"]

    invalid = client.put(
        f"/api/datasets/{dataset_id}/mapping",
        json={
            "timestamp": "timestamp",
            "target": "target",
            "features": ["target"],
        },
        headers=headers,
    )
    assert invalid.status_code == 422
    assert invalid.json()["error"]["code"] == "validation_error"

    dataset = db_session.get(Dataset, uuid.UUID(dataset_id))
    assert dataset.schema_json is None or "mapping" not in dataset.schema_json