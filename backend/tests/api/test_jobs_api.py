def _auth_headers(client, email="alice@example.com", password="password1"):
    client.post(
        "/api/auth/register",
        json={"name": email.split("@")[0], "email": email, "password": password},
    )
    response = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_create_job_persists_and_returns_detail(client):
    headers = _auth_headers(client)
    response = client.post(
        "/api/jobs",
        json={"type": "forecast", "payload": {"run_id": "x"}, "max_attempts": 5},
        headers=headers,
    )
    assert response.status_code == 201
    body = response.json()
    assert body["type"] == "forecast"
    assert body["status"] == "pending"
    assert body["max_attempts"] == 5
    assert body["owner_id"]

    fetched = client.get(f"/api/jobs/{body['id']}", headers=headers)
    assert fetched.status_code == 200
    assert fetched.json()["id"] == body["id"]


def test_owner_id_is_derived_from_authenticated_user(client):
    headers = _auth_headers(client)
    created = client.post(
        "/api/jobs",
        json={"type": "forecast", "owner_id": "00000000-0000-0000-0000-000000000000"},
        headers=headers,
    )
    assert created.status_code == 201
    me = client.get("/api/auth/me", headers=headers).json()
    assert created.json()["owner_id"] == me["id"]


def test_list_jobs_returns_only_own_jobs(client):
    alice = _auth_headers(client, "alice@example.com")
    bob = _auth_headers(client, "bob@example.com")

    client.post("/api/jobs", json={"type": "forecast"}, headers=alice)
    client.post("/api/jobs", json={"type": "report"}, headers=alice)
    client.post("/api/jobs", json={"type": "forecast"}, headers=bob)

    alice_list = client.get("/api/jobs", headers=alice)
    assert alice_list.status_code == 200
    assert alice_list.json()["total"] == 2

    bob_list = client.get("/api/jobs", headers=bob)
    assert bob_list.json()["total"] == 1


def test_other_user_cannot_get_or_delete_job(client):
    alice = _auth_headers(client, "alice@example.com")
    job_id = client.post(
        "/api/jobs", json={"type": "forecast"}, headers=alice
    ).json()["id"]

    bob = _auth_headers(client, "bob@example.com")
    assert client.get(f"/api/jobs/{job_id}", headers=bob).status_code == 404
    assert client.delete(f"/api/jobs/{job_id}", headers=bob).status_code == 404

    assert client.get(f"/api/jobs/{job_id}", headers=alice).status_code == 200


def test_delete_job_removes_it(client):
    headers = _auth_headers(client)
    job_id = client.post(
        "/api/jobs", json={"type": "forecast"}, headers=headers
    ).json()["id"]

    deleted = client.delete(f"/api/jobs/{job_id}", headers=headers)
    assert deleted.status_code == 204
    assert client.get(f"/api/jobs/{job_id}", headers=headers).status_code == 404


def test_jobs_require_authentication(client):
    assert client.get("/api/jobs").status_code == 401
    assert client.post("/api/jobs", json={"type": "forecast"}).status_code == 401


def test_create_job_validation_errors(client):
    headers = _auth_headers(client)
    blank = client.post("/api/jobs", json={"type": "  "}, headers=headers)
    assert blank.status_code == 422
    assert blank.json()["error"]["code"] == "validation_error"

    bad_attempts = client.post(
        "/api/jobs", json={"type": "forecast", "max_attempts": 0}, headers=headers
    )
    assert bad_attempts.status_code == 422


def test_get_unknown_job_returns_404(client):
    headers = _auth_headers(client)
    import uuid

    missing = uuid.uuid4()
    assert client.get(f"/api/jobs/{missing}", headers=headers).status_code == 404