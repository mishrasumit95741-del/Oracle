from enum import Enum


class Role(str, Enum):
    USER = "user"
    ADMIN = "admin"


ROLE_USER = Role.USER
ROLE_ADMIN = Role.ADMIN

ALL_ROLES = (Role.USER, Role.ADMIN)