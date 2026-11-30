import uuid
from datetime import datetime, timezone

from sqlalchemy.orm import Session

from app.core.constants import Role
from app.core.errors import AuthenticationError, ConflictError
from app.core.security import hash_password, verify_password
from app.core.tokens import create_access_token
from app.models.revoked_token import RevokedToken
from app.models.user import User
from app.repositories.token_repository import TokenRepository
from app.repositories.user_repository import UserRepository
from app.schemas.auth import LoginRequest, RegisterRequest

ACCESS_TOKEN_EXPIRES_MINUTES = 60


class AuthService:
    def __init__(self, session: Session):
        self.session = session
        self.users = UserRepository(session)
        self.tokens = TokenRepository(session)

    def register(self, payload: RegisterRequest) -> User:
        if self.users.get_by_email(payload.email) is not None:
            raise ConflictError("Email already registered")
        user = User(
            name=payload.name,
            email=payload.email,
            password_hash=hash_password(payload.password),
            role=Role.USER,
        )
        created = self.users.create(user)
        self.session.commit()
        self.session.refresh(created)
        return created

    def login(self, payload: LoginRequest) -> tuple[User, str]:
        user = self.users.get_by_email(payload.email)
        if user is None or not verify_password(payload.password, user.password_hash):
            raise AuthenticationError("Invalid email or password")
        jti = uuid.uuid4().hex
        token = create_access_token(
            subject=str(user.id),
            role=user.role.value,
            expires_minutes=ACCESS_TOKEN_EXPIRES_MINUTES,
            extra_claims={"jti": jti},
        )
        return user, token

    def logout(self, user: User, token_payload: dict) -> None:
        jti = token_payload.get("jti")
        if not jti:
            return
        exp = token_payload.get("exp")
        expires_at = (
            datetime.fromtimestamp(exp, tz=timezone.utc)
            if exp is not None
            else datetime.now(timezone.utc)
        )
        self.tokens.create_revoked_token(
            RevokedToken(token_jti=jti, user_id=user.id, expires_at=expires_at)
        )
        self.session.commit()

    @property
    def expires_in(self) -> int:
        return ACCESS_TOKEN_EXPIRES_MINUTES * 60