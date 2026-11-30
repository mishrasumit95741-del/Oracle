from pydantic import BaseModel


class DomainInfo(BaseModel):
    key: str
    name: str
    description: str | None = None
    supported_models: list[str] = []