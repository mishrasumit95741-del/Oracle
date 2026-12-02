from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.schemas.user import CurrentUserResponse, UserUpdateRequest
from app.services.user_service import UserService

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me", response_model=CurrentUserResponse)
def read_me(user=Depends(get_current_user)) -> CurrentUserResponse:
    return CurrentUserResponse.model_validate(user)


@router.patch("/me", response_model=CurrentUserResponse)
def update_me(
    payload: UserUpdateRequest,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> CurrentUserResponse:
    updated = UserService(db).update_profile(user, payload)
    return CurrentUserResponse.model_validate(updated)