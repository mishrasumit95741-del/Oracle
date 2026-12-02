from app.schemas.domain import DomainInfo

ELECTRICITY_DEMAND = DomainInfo(
    key="electricity_demand",
    name="Electricity Demand",
    description="Hourly electricity demand forecasting with seasonal baselines.",
    supported_models=["naive", "seasonal_naive"],
)

DEFAULT_DOMAIN = ELECTRICITY_DEMAND

_REGISTRY: dict[str, DomainInfo] = {ELECTRICITY_DEMAND.key: ELECTRICITY_DEMAND}


def list_domains() -> list[DomainInfo]:
    return list(_REGISTRY.values())


def get_domain(key: str) -> DomainInfo | None:
    return _REGISTRY.get(key)