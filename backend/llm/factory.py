"""
LLM Provider Factory — Provider-agnostic model instantiation.

Supports: anthropic, openai, google, ollama, mock.
Uses lazy imports so only the configured provider's SDK is loaded.
"""

import logging
from typing import Optional

from langchain_core.language_models.chat_models import BaseChatModel

from llm.config import LLMProviderConfig

logger = logging.getLogger(__name__)


def create_chat_model(config: LLMProviderConfig) -> BaseChatModel:
    """
    Create a LangChain chat model from the resolved config.

    Lazy-imports provider SDKs so only the active provider is loaded.
    Falls back to MockChatModel if no valid config.
    """

    match config.provider:
        case "anthropic":
            from langchain_anthropic import ChatAnthropic

            logger.info("LLM: Using Anthropic (%s)", config.model)
            return ChatAnthropic(
                model=config.model,
                anthropic_api_key=config.api_key,
                temperature=config.temperature,
                max_tokens=config.max_tokens,
            )

        case "openai":
            from langchain_openai import ChatOpenAI

            logger.info("LLM: Using OpenAI (%s)", config.model)
            kwargs = {
                "model": config.model,
                "api_key": config.api_key,
                "temperature": config.temperature,
                "max_tokens": config.max_tokens,
            }
            if config.base_url:
                kwargs["base_url"] = config.base_url
            return ChatOpenAI(**kwargs)

        case "google":
            from langchain_google_genai import ChatGoogleGenerativeAI

            logger.info("LLM: Using Google (%s)", config.model)
            return ChatGoogleGenerativeAI(
                model=config.model,
                google_api_key=config.api_key,
                temperature=config.temperature,
                max_output_tokens=config.max_tokens,
            )

        case "ollama":
            from langchain_ollama import ChatOllama

            logger.info("LLM: Using Ollama (%s at %s)", config.model, config.base_url)
            return ChatOllama(
                model=config.model,
                base_url=config.base_url or "http://localhost:11434",
                temperature=config.temperature,
            )

        case "mock" | _:
            from llm.mock import MockChatModel

            logger.info("LLM: Using Mock mode (no API key configured)")
            return MockChatModel()
