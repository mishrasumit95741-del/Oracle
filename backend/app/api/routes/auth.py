from fastapi import APIRouter, Depends, Request, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.core.config import get_settings
from app.schemas.auth import (
    LoginRequest,
    PasswordResetConfirm,
    PasswordResetRequest,
    PasswordResetResponse,
    RegisterRequest,
    TokenResponse,
)
from app.schemas.user import CurrentUserResponse, UserDetail
from app.services.auth_service import AuthService
from app.services.password_reset_service import PasswordResetService

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=UserDetail, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> UserDetail:
    user = AuthService(db).register(payload)
    return UserDetail.model_validate(user)


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> TokenResponse:
    service = AuthService(db)
    _user, token = service.login(payload)
    return TokenResponse(access_token=token, expires_in=service.expires_in)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    request: Request,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    AuthService(db).logout(user, getattr(request.state, "token_payload", {}))


@router.get("/me", response_model=CurrentUserResponse)
def me(user=Depends(get_current_user)) -> CurrentUserResponse:
    return CurrentUserResponse.model_validate(user)


@router.post("/password-reset/request", response_model=PasswordResetResponse)
def request_password_reset(
    payload: PasswordResetRequest, db: Session = Depends(get_db)
) -> PasswordResetResponse:
    expose = get_settings().app_env != "production"
    result = PasswordResetService(db).request_reset(payload, expose_token=expose)
    return PasswordResetResponse(**result)


@router.post("/password-reset/confirm", status_code=status.HTTP_204_NO_CONTENT)
def confirm_password_reset(
    payload: PasswordResetConfirm, db: Session = Depends(get_db)
) -> None:
    PasswordResetService(db).confirm_reset(payload)