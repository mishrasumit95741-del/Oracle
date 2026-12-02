import hashlib
import secrets
import uuid
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import ValidationAppError
from app.core.security import hash_password
from app.models.password_reset_token import PasswordResetToken
from app.repositories.user_repository import UserRepository
from app.schemas.auth import PasswordResetConfirm, PasswordResetRequest

RESET_TOKEN_TTL_MINUTES = 60


def _hash_token(token: str) -> str:
    return hashlib.sha256(token.encode("utf-8")).hexdigest()


class PasswordResetService:
    def __init__(self, session: Session):
        self.session = session
        self.users = UserRepository(session)

    def request_reset(
        self, payload: PasswordResetRequest, expose_token: bool = False
    ) -> dict:
        user = self.users.get_by_email(payload.email)
        generic = {"message": "If the email exists, a reset token has been generated."}
        if user is None:
            return generic

        raw_token = secrets.token_urlsafe(32)
        reset = PasswordResetToken(
            user_id=user.id,
            token_hash=_hash_token(raw_token),
            expires_at=datetime.now(timezone.utc)
            + timedelta(minutes=RESET_TOKEN_TTL_MINUTES),
        )
        self.session.add(reset)
        self.session.commit()

        if expose_token:
            return {**generic, "token": raw_token}
        return generic

    def confirm_reset(self, payload: PasswordResetConfirm) -> None:
        token_hash = _hash_token(payload.token)
        reset = self.session.scalar(
            select(PasswordResetToken).where(
                PasswordResetToken.token_hash == token_hash
            )
        )
        now = datetime.now(timezone.utc)
        if reset is None or reset.used_at is not None:
            raise ValidationAppError("Invalid or expired reset token")
        expires_at = reset.expires_at
        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(tzinfo=timezone.utc)
        if expires_at < now:
            raise ValidationAppError("Invalid or expired reset token")

        user = self.users.get(reset.user_id)
        if user is None:
            raise ValidationAppError("Invalid or expired reset token")

        user.password_hash = hash_password(payload.new_password)
        reset.used_at = now
        self.session.commit()