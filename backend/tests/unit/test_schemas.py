import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2]))

import pytest
from pydantic import ValidationError

from app.schemas.auth import LoginRequest, RegisterRequest, TokenResponse
from app.schemas.dataset import DatasetCreate
from app.schemas.forecast import ForecastCreate
from app.schemas.scenario import ScenarioCreate


def test_register_valid():
    payload = RegisterRequest(name="Alice", email="alice@example.com", password="password1")
    assert payload.email == "alice@example.com"


def test_register_invalid_email():
    with pytest.raises(ValidationError):
        RegisterRequest(name="Alice", email="not-an-email", password="password1")


def test_register_short_password():
    with pytest.raises(ValidationError):
        RegisterRequest(name="Alice", email="alice@example.com", password="short")


def test_register_blank_name():
    with pytest.raises(ValidationError):
        RegisterRequest(name="   ", email="alice@example.com", password="password1")


def test_login_requires_email():
    with pytest.raises(ValidationError):
        LoginRequest(email="bad", password="x")


def test_token_response_defaults():
    token = TokenResponse(access_token="abc", expires_in=3600)
    assert token.token_type == "bearer"


def test_forecast_horizon_must_be_positive():
    import uuid

    with pytest.raises(ValidationError):
        ForecastCreate(
            dataset_version_id=uuid.uuid4(), model_id=uuid.uuid4(), horizon=0
        )


def test_dataset_name_not_blank():
    with pytest.raises(ValidationError):
        DatasetCreate(
            name=" ", source="public", file_path="p", file_hash="h"
        )


def test_scenario_assumptions_required():
    import uuid

    with pytest.raises(ValidationError):
        ScenarioCreate(
            name="warm",
            run_id=uuid.uuid4(),
            model_id=uuid.uuid4(),
            assumptions_json={},
        )