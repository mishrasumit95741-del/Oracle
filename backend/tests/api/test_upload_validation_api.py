import pathlib

from app.core.config import get_settings


def _auth(client, register, auth_headers):
    register()
    return auth_headers()


def test_upload_requires_authentication(client, storage_root):
    response = client.post(
        "/api/datasets/upload",
        files={"file": ("data.csv", b"a,b\n1,2\n", "text/csv")},
    )
    assert response.status_code == 401


def test_upload_success(client, register, auth_headers, storage_root):
    headers = _auth(client, register, auth_headers)
    response = client.post(
        "/api/datasets/upload",
        files={"file": ("demand.csv", b"a,b\n1,2\n3,4\n", "text/csv")},
        headers=headers,
    )
    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "demand.csv"
    assert body["owner_id"]
    assert len(body["file_hash"]) == 64
    assert (storage_root / body["file_path"]).exists()


def test_upload_rejects_non_csv(client, register, auth_headers, storage_root):
    headers = _auth(client, register, auth_headers)
    response = client.post(
        "/api/datasets/upload",
        files={"file": ("data.txt", b"a,b\n1,2\n", "text/plain")},
        headers=headers,
    )
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "unsupported_file_type"


def test_upload_rejects_empty_csv(client, register, auth_headers, storage_root):
    headers = _auth(client, register, auth_headers)
    response = client.post(
        "/api/datasets/upload",
        files={"file": ("empty.csv", b"", "text/csv")},
        headers=headers,
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_upload_rejects_oversized(client, register, auth_headers, storage_root, monkeypatch):
    headers = _auth(client, register, auth_headers)
    monkeypatch.setattr(get_settings(), "max_upload_size", 10)
    response = client.post(
        "/api/datasets/upload",
        files={"file": ("big.csv", b"a,b\n1,2\n3,4\n", "text/csv")},
        headers=headers,
    )
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"


def test_oversized_content_length_rejected_before_processing(
    client, storage_root, monkeypatch
):
    monkeypatch.setattr(get_settings(), "max_upload_size", 10)
    response = client.post(
        "/api/datasets/upload",
        content=b"x" * 100,
        headers={"Content-Type": "text/csv", "Content-Length": "100"},
    )
    assert response.status_code == 413
    assert response.json()["error"]["code"] == "file_too_large"


def test_upload_path_traversal_is_neutralized(client, register, auth_headers, storage_root):
    headers = _auth(client, register, auth_headers)
    response = client.post(
        "/api/datasets/upload",
        files={"file": ("../../evil.csv", b"a,b\n1,2\n", "text/csv")},
        headers=headers,
    )
    assert response.status_code == 201
    body = response.json()
    assert ".." not in body["file_path"]
    assert "/" not in body["file_path"]
    assert (storage_root / body["file_path"]).exists()
    assert not (storage_root.parent / "evil.csv").exists()