from app.core.tokens import create_access_token


def test_auth_me_success(register, client, auth_headers):
    register()
    response = client.get("/api/auth/me", headers=auth_headers())
    assert response.status_code == 200
    body = response.json()
    assert body["email"] == "alice@example.com"
    assert "password_hash" not in body


def test_users_me_success(register, client, auth_headers):
    register()
    response = client.get("/api/users/me", headers=auth_headers())
    assert response.status_code == 200
    assert response.json()["email"] == "alice@example.com"


def test_me_requires_authentication(client):
    response = client.get("/api/auth/me")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "authentication_error"


def test_me_rejects_malformed_token(client):
    response = client.get(
        "/api/auth/me", headers={"Authorization": "Bearer not-a-real-token"}
    )
    assert response.status_code == 401


def test_me_rejects_expired_token(register, client):
    register()
    token = create_access_token(
        "00000000-0000-0000-0000-000000000000", "user", expires_minutes=-1
    )
    response = client.get("/api/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert response.status_code == 401


def test_patch_users_me_updates_name(register, client, auth_headers):
    register()
    response = client.patch(
        "/api/users/me", json={"name": "Alice Updated"}, headers=auth_headers()
    )
    assert response.status_code == 200
    assert response.json()["name"] == "Alice Updated"


def test_patch_users_me_rejects_blank_name(register, client, auth_headers):
    register()
    response = client.patch(
        "/api/users/me", json={"name": "   "}, headers=auth_headers()
    )
    assert response.status_code == 422