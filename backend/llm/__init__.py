"""
LLM Package — Provider-agnostic LLM access.

Usage in agents:
    from llm import get_chat_model

    llm = await get_chat_model(business_id=42, db=session)
    response = await llm.ainvoke(messages)
"""

from typing import Optional

from langchain_core.language_models.chat_models import BaseChatModel

from llm.config import LLMProviderConfig, resolve_llm_config
from llm.factory import create_chat_model


async def get_chat_model(
    business_id: Optional[int] = None,
    db=None,
) -> BaseChatModel:
    """
    Get a configured chat model instance.

    This is the single entry point for all agents. Resolution order:
    1. DB per-business override (BYOK)
    2. Environment variables / .env
    3. Mock fallback
    """
    config = await resolve_llm_config(business_id=business_id, db=db)
    return create_chat_model(config)


__all__ = [
    "get_chat_model",
    "resolve_llm_config",
    "create_chat_model",
    "LLMProviderConfig",
]
