def test_register_success(register):
    response = register()
    assert response.status_code == 201
    body = response.json()
    assert body["email"] == "alice@example.com"
    assert body["role"] == "user"
    assert "password_hash" not in body
    assert "id" in body


def test_register_duplicate_email(register):
    first = register()
    assert first.status_code == 201
    second = register()
    assert second.status_code == 409
    assert second.json()["error"]["code"] == "conflict"


def test_register_rejects_invalid_email(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "A", "email": "bad", "password": "password1"},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_register_rejects_short_password(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "A", "email": "a@example.com", "password": "short"},
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_login_success(register, login):
    register()
    response = login()
    assert response.status_code == 200
    body = response.json()
    assert body["token_type"] == "bearer"
    assert body["access_token"]
    assert body["expires_in"] > 0


def test_login_wrong_password(register, login):
    register()
    response = login(password="wrong-password")
    assert response.status_code == 401
    assert response.json()["error"]["code"] == "authentication_error"


def test_login_unknown_email(login):
    response = login(email="nobody@example.com")
    assert response.status_code == 401


def test_logout_revokes_token(register, login, client):
    register()
    token = login().json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    assert client.get("/api/auth/me", headers=headers).status_code == 200

    logout = client.post("/api/auth/logout", headers=headers)
    assert logout.status_code == 204

    after = client.get("/api/auth/me", headers=headers)
    assert after.status_code == 401
    assert after.json()["error"]["code"] == "authentication_error"