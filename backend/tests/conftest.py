import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1]))

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.api.deps import get_db
from app.core.config import get_settings
from app.core.constants import Role
from app.core.security import hash_password
from app.db import all_models  # noqa: F401
from app.db.base import Base
from app.main import app
from app.models.user import User

engine = create_engine(
    "sqlite+pysqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False)


@pytest.fixture
def db_session():
    Base.metadata.create_all(engine)
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()
        Base.metadata.drop_all(engine)


@pytest.fixture
def client(db_session):
    def override_get_db():
        yield db_session

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def register(client):
    def _register(name="Alice", email="alice@example.com", password="password1"):
        return client.post(
            "/api/auth/register",
            json={"name": name, "email": email, "password": password},
        )

    return _register


@pytest.fixture
def login(client):
    def _login(email="alice@example.com", password="password1"):
        return client.post(
            "/api/auth/login", json={"email": email, "password": password}
        )

    return _login


@pytest.fixture
def auth_headers(client):
    def _headers(email="alice@example.com", password="password1"):
        response = client.post(
            "/api/auth/login", json={"email": email, "password": password}
        )
        token = response.json()["access_token"]
        return {"Authorization": f"Bearer {token}"}

    return _headers


@pytest.fixture
def make_admin(db_session):
    def _make_admin(email="admin@example.com", password="password1"):
        user = User(
            name="Admin",
            email=email,
            password_hash=hash_password(password),
            role=Role.ADMIN,
        )
        db_session.add(user)
        db_session.commit()
        return user

    return _make_admin


@pytest.fixture
def storage_root(tmp_path):
    settings = get_settings()
    settings.storage_root = str(tmp_path)
    settings.max_upload_size = 10 * 1024 * 1024
    return tmp_path