import uuid

from app.core.constants import Role
from app.core.errors import PermissionDeniedError
from app.models.user import User


def is_owner_or_admin(owner_id: uuid.UUID, user: User) -> bool:
    return user.role == Role.ADMIN or owner_id == user.id


def ensure_owner(owner_id: uuid.UUID, user: User) -> None:
    if not is_owner_or_admin(owner_id, user):
        raise PermissionDeniedError("Not authorized for this resource")