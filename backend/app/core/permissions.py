from collections.abc import Callable

from fastapi import Request

from app.core.constants import Role
from app.core.errors import AuthenticationError, PermissionDeniedError


def get_request_role(request: Request) -> str | None:
    return getattr(request.state, "role", None)


def require_role(*allowed: Role) -> Callable[[Request], str]:
    allowed_values = {role.value for role in allowed}

    def dependency(request: Request) -> str:
        role = get_request_role(request)
        if role is None:
            raise AuthenticationError("Not authenticated")
        if role not in allowed_values:
            raise PermissionDeniedError("Insufficient permissions")
        return role

    return dependency


def is_admin(role: str | None) -> bool:
    return role == Role.ADMIN.value