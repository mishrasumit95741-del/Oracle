import uuid

from fastapi import Depends, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.constants import Role
from app.core.errors import AuthenticationError, PermissionDeniedError
from app.core.tokens import decode_access_token
from app.db.session import get_db
from app.models.user import User
from app.repositories.token_repository import TokenRepository
from app.repositories.user_repository import UserRepository

bearer_scheme = HTTPBearer(auto_error=False)


def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> User:
    if credentials is None or not credentials.credentials:
        raise AuthenticationError("Not authenticated")

    payload = decode_access_token(credentials.credentials)

    jti = payload.get("jti")
    if not jti:
        raise AuthenticationError("Invalid token")

    if TokenRepository(db).is_revoked(jti):
        raise AuthenticationError("Token has been revoked")

    subject = payload.get("sub")
    try:
        user_id = uuid.UUID(str(subject))
    except (ValueError, TypeError) as exc:
        raise AuthenticationError("Invalid token subject") from exc

    user = UserRepository(db).get(user_id)
    if user is None:
        raise AuthenticationError("User no longer exists")

    request.state.user = user
    request.state.user_id = user.id
    request.state.role = user.role.value
    request.state.token_payload = payload
    return user


def get_current_admin(user: User = Depends(get_current_user)) -> User:
    if user.role != Role.ADMIN:
        raise PermissionDeniedError("Admin access required")
    return user