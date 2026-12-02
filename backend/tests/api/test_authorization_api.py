import uuid

import pytest
from fastapi import Depends, FastAPI
from fastapi.testclient import TestClient

from app.api.deps import get_current_admin, get_db
from app.core.constants import Role
from app.core.error_handlers import register_error_handlers
from app.core.errors import PermissionDeniedError
from app.models.user import User
from app.services.ownership_service import ensure_owner, is_owner_or_admin


def _build_app(db_session) -> TestClient:
    app = FastAPI()
    register_error_handlers(app)

    @app.get("/admin")
    def admin_only(user=Depends(get_current_admin)):
        return {"email": user.email, "role": user.role.value}

    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    return TestClient(app)


def test_ordinary_user_forbidden_from_admin(register, login, db_session):
    register()
    token = login().json()["access_token"]
    client = _build_app(db_session)
    response = client.get(
        "/admin", headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 403
    assert response.json()["error"]["code"] == "permission_denied"


def test_admin_allowed(register, login, make_admin, db_session):
    register()
    make_admin()
    token = login(email="admin@example.com").json()["access_token"]
    client = _build_app(db_session)
    response = client.get(
        "/admin", headers={"Authorization": f"Bearer {token}"}
    )
    assert response.status_code == 200
    assert response.json()["role"] == "admin"


def test_owner_helper_allows_owner():
    user = User(name="A", email="a@x.com", password_hash="h", role=Role.USER)
    user.id = uuid.uuid4()
    assert is_owner_or_admin(user.id, user) is True
    ensure_owner(user.id, user)


def test_owner_helper_blocks_other_user():
    user = User(name="A", email="a@x.com", password_hash="h", role=Role.USER)
    user.id = uuid.uuid4()
    with pytest.raises(PermissionDeniedError):
        ensure_owner(uuid.uuid4(), user)


def test_owner_helper_allows_admin():
    admin = User(name="A", email="a@x.com", password_hash="h", role=Role.ADMIN)
    admin.id = uuid.uuid4()
    ensure_owner(uuid.uuid4(), admin)