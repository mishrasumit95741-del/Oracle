from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.password_reset_token import PasswordResetToken
from app.models.revoked_token import RevokedToken


class TokenRepository:
    def __init__(self, session: Session):
        self.session = session

    def create_reset_token(self, token: PasswordResetToken) -> PasswordResetToken:
        self.session.add(token)
        self.session.flush()
        return token

    def get_reset_by_hash(self, token_hash: str) -> PasswordResetToken | None:
        return self.session.scalar(
            select(PasswordResetToken).where(
                PasswordResetToken.token_hash == token_hash
            )
        )

    def create_revoked_token(self, token: RevokedToken) -> RevokedToken:
        self.session.add(token)
        self.session.flush()
        return token

    def get_revoked(self, token_jti: str) -> RevokedToken | None:
        return self.session.scalar(
            select(RevokedToken).where(RevokedToken.token_jti == token_jti)
        )

    def is_revoked(self, token_jti: str) -> bool:
        return self.get_revoked(token_jti) is not None

    def delete_reset_token(self, token: PasswordResetToken) -> None:
        self.session.delete(token)
        self.session.flush()