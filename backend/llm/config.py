"""
LLM Configuration — Layered resolution.

Priority: DB per-business override → OS env vars / .env → mock fallback.
"""

from dataclasses import dataclass, field
from typing import Optional

from config import get_settings


@dataclass
class LLMProviderConfig:
    """Resolved LLM provider configuration."""

    provider: str = "mock"
    model: str = ""
    api_key: str = ""
    base_url: str = ""
    temperature: float = 0.3
    max_tokens: int = 4096

    @property
    def is_mock(self) -> bool:
        return self.provider == "mock" or not self.api_key


async def resolve_llm_config(business_id: Optional[int] = None, db=None) -> LLMProviderConfig:
    """
    Resolve LLM configuration with layered priority:
    1. Database per-business override (if business_id provided)
    2. OS environment variables / .env file (Pydantic Settings)
    3. Mock fallback (no API key configured)
    """

    # 1. Check DB for per-business override
    if business_id and db:
        try:
            from sqlalchemy import select
            from models.llm_config import LLMConfig

            result = await db.execute(
                select(LLMConfig).where(LLMConfig.business_id == business_id)
            )
            db_config = result.scalar_one_or_none()

            if db_config:
                return LLMProviderConfig(
                    provider=db_config.provider,
                    model=db_config.model,
                    api_key=db_config.api_key,
                    base_url=db_config.base_url or "",
                    temperature=db_config.temperature or 0.3,
                )
        except Exception:
            pass  # Fall through to env config

    # 2. Environment variables / .env file
    settings = get_settings()
    if settings.llm_api_key:
        return LLMProviderConfig(
            provider=settings.llm_provider,
            model=settings.llm_model or "",
            api_key=settings.llm_api_key,
            base_url=settings.llm_base_url or "",
            temperature=settings.llm_temperature,
            max_tokens=settings.llm_max_tokens,
        )

    # 3. Mock fallback
    return LLMProviderConfig(provider="mock", model="mock-v1")
