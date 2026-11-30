from pydantic import BaseModel, Field, field_validator


class ColumnMapping(BaseModel):
    timestamp: str = Field(min_length=1)
    target: str = Field(min_length=1)
    features: list[str] = Field(default_factory=list)

    @field_validator("timestamp", "target")
    @classmethod
    def not_blank(cls, value: str) -> str:
        if not value.strip():
            raise ValueError("column names must not be blank")
        return value

    @field_validator("features")
    @classmethod
    def features_not_blank(cls, value: list[str]) -> list[str]:
        for item in value:
            if not item.strip():
                raise ValueError("feature names must not be blank")
        return value