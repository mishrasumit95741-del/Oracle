import uuid

SERIES_CSV = (
    b"timestamp,target,feature1\n"
    b"2024-01-01T00:00:00Z,10,1.0\n"
    b"2024-01-01T01:00:00Z,20,2.0\n"
    b"2024-01-01T02:00:00Z,30,3.0\n"
    b"2024-01-01T03:00:00Z,40,4.0\n"
    b"2024-01-01T04:00:00Z,50,5.0\n"
    b"2024-01-01T05:00:00Z,60,6.0\n"
    b"2024-01-01T06:00:00Z,70,7.0\n"
    b"2024-01-01T07:00:00Z,80,8.0\n"
)

MAPPING = {"timestamp": "timestamp", "target": "target", "features": ["feature1"]}


def _auth(client, email="scen@example.com", password="password1"):
    client.post(
        "/api/auth/register",
        json={"name": email.split("@")[0], "email": email, "password": password},
    )
    response = client.post(
        "/api/auth/login", json={"email": email, "password": password}
    )
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def _make_run(client, headers):
    upload = client.post(
        "/api/datasets/upload",
        files={"file": ("series.csv", SERIES_CSV, "text/csv")},
        headers=headers,
    )
    assert upload.status_code == 201, upload.text
    dataset_id = upload.json()["id"]
    client.put(
        f"/api/datasets/{dataset_id}/mapping", json=MAPPING, headers=headers
    )
    versions = client.get(
        f"/api/datasets/{dataset_id}/versions", headers=headers
    ).json()
    version_id = versions[0]["id"]
    models = client.get("/api/models", headers=headers).json()
    naive = next(m for m in models if m["algorithm"] == "naive")
    run = client.post(
        "/api/forecasts",
        json={
            "dataset_version_id": version_id,
            "model_id": naive["id"],
            "horizon": 3,
        },
        headers=headers,
    )
    assert run.status_code == 201, run.text
    body = run.json()
    return body["id"], naive["id"]


def test_scenario_lifecycle_and_comparison(client, storage_root):
    headers = _auth(client)
    run_id, model_id = _make_run(client, headers)

    created = client.post(
        "/api/scenarios",
        json={
            "name": "High demand",
            "run_id": run_id,
            "model_id": model_id,
            "assumptions_json": {"scale": 1.1},
        },
        headers=headers,
    )
    assert created.status_code == 201, created.text
    scenario = created.json()
    assert scenario["result_summary"]["point_count"] == 3
    scenario_id = scenario["id"]

    listed = client.get("/api/scenarios", headers=headers)
    assert listed.status_code == 200
    assert listed.json()["total"] >= 1

    comparison = client.get(
        f"/api/scenarios/{scenario_id}/comparison", headers=headers
    )
    assert comparison.status_code == 200
    points = comparison.json()["points"]
    assert len(points) == 3
    assert points[0]["scenario"] > points[0]["baseline"]

    assert (
        client.delete(f"/api/scenarios/{scenario_id}", headers=headers).status_code
        == 204
    )
    assert (
        client.get(f"/api/scenarios/{scenario_id}", headers=headers).status_code == 404
    )


def test_scenario_rejects_unknown_assumption_keys(client, storage_root):
    headers = _auth(client, email="scen2@example.com")
    run_id, model_id = _make_run(client, headers)
    bad = client.post(
        "/api/scenarios",
        json={
            "name": "Bad",
            "run_id": run_id,
            "model_id": model_id,
            "assumptions_json": {"bogus": 1},
        },
        headers=headers,
    )
    assert bad.status_code == 422


def test_scenario_requires_authentication(client):
    assert client.get("/api/scenarios").status_code == 401


def test_report_summary_and_csv_export(client, storage_root):
    headers = _auth(client, email="report@example.com")
    run_id, _ = _make_run(client, headers)

    report = client.get(f"/api/reports/{run_id}", headers=headers)
    assert report.status_code == 200
    body = report.json()
    assert "metrics" in body["sections"]
    assert body["caveats"]
    assert body["metadata"]["run_id"] == run_id

    export = client.get(f"/api/reports/{run_id}/export", headers=headers)
    assert export.status_code == 200
    assert export.headers["content-type"].startswith("text/csv")
    assert "timestamp" in export.text


def test_domains_listing(client):
    headers = _auth(client, email="domain@example.com")
    listing = client.get("/api/domains", headers=headers)
    assert listing.status_code == 200
    keys = [d["key"] for d in listing.json()]
    assert "electricity_demand" in keys

    detail = client.get("/api/domains/electricity_demand", headers=headers)
    assert detail.status_code == 200
    assert detail.json()["name"]

    missing = client.get("/api/domains/does-not-exist", headers=headers)
    assert missing.status_code == 404


def test_admin_endpoints(client, make_admin):
    make_admin()
    admin = _auth(client, email="admin@example.com")
    overview = client.get("/api/admin/overview", headers=admin)
    assert overview.status_code == 200
    assert overview.json()["total_users"] >= 1

    users = client.get("/api/admin/users", headers=admin)
    assert users.status_code == 200
    assert users.json()["total"] >= 1

    jobs = client.get("/api/admin/jobs", headers=admin)
    assert jobs.status_code == 200

    logs = client.get("/api/admin/audit-logs", headers=admin)
    assert logs.status_code == 200


def test_admin_endpoints_forbidden_for_regular_user(client):
    headers = _auth(client, email="notadmin@example.com")
    assert client.get("/api/admin/overview", headers=headers).status_code == 403


def test_password_reset_flow(client):
    _auth(client, email="reset@example.com", password="password1")
    request = client.post(
        "/api/auth/password-reset/request", json={"email": "reset@example.com"}
    )
    assert request.status_code == 200
    token = request.json()["token"]
    assert token

    confirm = client.post(
        "/api/auth/password-reset/confirm",
        json={"token": token, "new_password": "newpassword1"},
    )
    assert confirm.status_code == 204

    old_login = client.post(
        "/api/auth/login", json={"email": "reset@example.com", "password": "password1"}
    )
    assert old_login.status_code == 401

    new_login = client.post(
        "/api/auth/login",
        json={"email": "reset@example.com", "password": "newpassword1"},
    )
    assert new_login.status_code == 200


def test_password_reset_unknown_email_is_generic(client):
    response = client.post(
        "/api/auth/password-reset/request", json={"email": "nobody@example.com"}
    )
    assert response.status_code == 200
    assert response.json()["token"] is None