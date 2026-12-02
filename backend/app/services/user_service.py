from sqlalchemy.orm import Session

from app.models.user import User
from app.repositories.user_repository import UserRepository
from app.schemas.user import UserUpdateRequest


class UserService:
    def __init__(self, session: Session):
        self.session = session
        self.users = UserRepository(session)

    def get(self, user_id) -> User | None:
        return self.users.get(user_id)

    def update_profile(self, user: User, payload: UserUpdateRequest) -> User:
        if payload.name is not None:
            user.name = payload.name
        updated = self.users.update(user)
        self.session.commit()
        self.session.refresh(updated)
        return updated