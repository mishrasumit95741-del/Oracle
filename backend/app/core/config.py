from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_env: str = "development"
    log_level: str = "INFO"
    database_url: str = "postgresql+psycopg://oracle:oracle@localhost:5432/oracle"
    secret_key: str = "change-me-in-production"

    storage_root: str = "storage/uploads"
    max_upload_size: int = 10 * 1024 * 1024
    allowed_upload_extensions: str = ".csv"

    cors_origins: str = (
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:5174,http://127.0.0.1:5174"
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()