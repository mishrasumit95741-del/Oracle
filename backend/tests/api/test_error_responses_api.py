def test_invalid_login_uses_standard_error_format(register, login):
    register()
    response = login(password="wrong-password")
    assert response.status_code == 401
    body = response.json()
    assert body["error"]["code"] == "authentication_error"
    assert "message" in body["error"]
    assert "request_id" in body


def test_missing_token_returns_standard_error(client):
    response = client.get("/api/users/me")
    assert response.status_code == 401
    body = response.json()
    assert body["error"]["code"] == "authentication_error"
    assert "request_id" in body


def test_duplicate_email_conflict_format(register):
    register()
    response = register()
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "conflict"


def test_validation_error_format(client):
    response = client.post(
        "/api/auth/register",
        json={"name": "A", "email": "bad", "password": "password1"},
    )
    assert response.status_code == 422
    body = response.json()
    assert body["error"]["code"] == "validation_error"
    assert "request_id" in body