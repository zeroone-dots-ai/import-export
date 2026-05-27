"""
TradeFlow Application Configuration.

Layered config resolution:
1. OS Environment Variables (highest priority)
2. .env file (local dev fallback)
3. Application defaults
"""

from functools import lru_cache
from typing import Optional

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings with layered config resolution."""

    # ── Database ──────────────────────────────────────────────
    db_mode: str = "sqlite"  # "sqlite" or "postgres"
    database_url: Optional[str] = None  # Auto-set based on db_mode if not provided

    # ── Application ───────────────────────────────────────────
    secret_key: str = "tradeflow-dev-secret-key-change-in-production"
    cors_origins: list[str] = ["http://localhost:3000", "http://127.0.0.1:3000"]

    # ── LLM Configuration (all optional) ─────────────────────
    llm_provider: str = "mock"  # anthropic | openai | google | ollama | mock
    llm_model: Optional[str] = None
    llm_api_key: Optional[str] = None
    llm_base_url: Optional[str] = None
    llm_temperature: float = 0.3
    llm_max_tokens: int = 4096

    @property
    def effective_database_url(self) -> str:
        """Resolve the database URL based on db_mode and explicit DATABASE_URL."""
        if self.database_url:
            return self.database_url
        if self.db_mode == "postgres":
            return "postgresql+asyncpg://tradeflow:tradeflow_secret@localhost:5432/tradeflow"
        return "sqlite+aiosqlite:///./tradeflow.db"

    @property
    def is_sqlite(self) -> bool:
        return self.db_mode == "sqlite"

    @property
    def is_postgres(self) -> bool:
        return self.db_mode == "postgres"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        extra = "ignore"


@lru_cache()
def get_settings() -> Settings:
    """Get cached application settings singleton."""
    return Settings()
