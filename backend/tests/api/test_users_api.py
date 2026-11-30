def test_update_profile_persists(register, login, client):
    register()
    token = login().json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    updated = client.patch(
        "/api/users/me", json={"name": "Alice Updated"}, headers=headers
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Alice Updated"

    fetched = client.get("/api/users/me", headers=headers)
    assert fetched.status_code == 200
    assert fetched.json()["name"] == "Alice Updated"


def test_update_profile_blank_name_returns_422(register, login, client):
    register()
    token = login().json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    response = client.patch(
        "/api/users/me", json={"name": "   "}, headers=headers
    )
    assert response.status_code == 422
    assert response.json()["error"]["code"] == "validation_error"


def test_update_profile_requires_authentication(client):
    assert client.patch("/api/users/me", json={"name": "X"}).status_code == 401