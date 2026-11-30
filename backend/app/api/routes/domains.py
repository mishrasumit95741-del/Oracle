from fastapi import APIRouter, Depends

from app.api.deps import get_current_user
from app.domains.registry import get_domain, list_domains
from app.core.errors import NotFoundError
from app.schemas.domain import DomainInfo

router = APIRouter(prefix="/domains", tags=["domains"])


@router.get("", response_model=list[DomainInfo])
def list_supported_domains(user=Depends(get_current_user)) -> list[DomainInfo]:
    return list_domains()


@router.get("/{key}", response_model=DomainInfo)
def get_supported_domain(
    key: str, user=Depends(get_current_user)
) -> DomainInfo:
    domain = get_domain(key)
    if domain is None:
        raise NotFoundError("Domain not found")
    return domain