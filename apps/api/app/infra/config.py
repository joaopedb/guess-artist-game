"""Settings loaded from the repository-root .env file.

The Supabase connection string copied from the dashboard uses ``postgresql://``,
so it is normalized to the asyncpg driver here instead of asking the developer
to edit the secret by hand.
"""

from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# apps/api/app/infra/config.py -> infra -> app -> api -> apps -> repository root
ENV_FILE = Path(__file__).resolve().parents[4] / ".env"


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=ENV_FILE,
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    env: str = "local"
    database_url: str
    session_secret: str
    allowed_origins: str = "http://localhost:5173"
    itunes_cache_ttl_seconds: int = 86400
    itunes_transient_cache_ttl_seconds: int = 600
    daily_prepare_token: str = ""

    @field_validator("database_url")
    @classmethod
    def use_asyncpg_driver(cls, value: str) -> str:
        value = value.strip()
        if value.startswith("postgresql://"):
            return "postgresql+asyncpg://" + value[len("postgresql://") :]
        return value

    @field_validator("session_secret")
    @classmethod
    def secret_is_strong_enough(cls, value: str) -> str:
        if len(value) < 32:
            raise ValueError("SESSION_SECRET must be at least 32 characters")
        return value

    @property
    def cors_origins(self) -> list[str]:
        return [
            origin.strip()
            for origin in self.allowed_origins.split(",")
            if origin.strip()
        ]

    @property
    def is_production(self) -> bool:
        return self.env.lower() in {"prod", "production"}


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    return Settings()
