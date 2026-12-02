import uuid

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user, get_db
from app.schemas.pagination import Page, PaginationParams
from app.schemas.scenario import ScenarioCreate, ScenarioDetail, ScenarioListItem
from app.schemas.scenario_comparison import ScenarioComparison
from app.services.scenario_service import ScenarioService

router = APIRouter(prefix="/scenarios", tags=["scenarios"])


@router.post("", response_model=ScenarioDetail, status_code=status.HTTP_201_CREATED)
def create_scenario(
    payload: ScenarioCreate,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ScenarioDetail:
    return ScenarioService(db).create_for_owner(user.id, payload)


@router.get("", response_model=Page[ScenarioListItem])
def list_scenarios(
    pagination: PaginationParams = Depends(),
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Page[ScenarioListItem]:
    return ScenarioService(db).list_for_owner(
        user.id, offset=pagination.offset, limit=pagination.limit
    )


@router.get("/{scenario_id}", response_model=ScenarioDetail)
def get_scenario(
    scenario_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ScenarioDetail:
    return ScenarioService(db).get_for_owner(user.id, scenario_id)


@router.get("/{scenario_id}/comparison", response_model=ScenarioComparison)
def compare_scenario(
    scenario_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> ScenarioComparison:
    return ScenarioService(db).compare(user.id, scenario_id)


@router.delete("/{scenario_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_scenario(
    scenario_id: uuid.UUID,
    user=Depends(get_current_user),
    db: Session = Depends(get_db),
) -> None:
    ScenarioService(db).delete_for_owner(user.id, scenario_id)