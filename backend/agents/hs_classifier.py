"""
HS Code Classification Agent.

Uses the configured LLM provider to classify products with 6-digit HS codes.
Provider-agnostic: works with Anthropic, OpenAI, Google, Ollama, or Mock.
"""

import json
import logging
from typing import Optional

from langchain_core.messages import HumanMessage, SystemMessage
from sqlalchemy.ext.asyncio import AsyncSession

from agents.base import load_prompt
from llm import get_chat_model

logger = logging.getLogger(__name__)


async def classify_hs_code(
    product_name: str,
    product_description: str,
    origin_country: str = "",
    business_id: Optional[int] = None,
    db: Optional[AsyncSession] = None,
) -> dict:
    """
    Classify a product with HS code using the configured LLM.

    Returns:
        {hs_code, hs_description, confidence, reasoning, alternative_codes}
    """
    try:
        # Get LLM (provider-agnostic)
        llm = await get_chat_model(business_id=business_id, db=db)

        # Load and format prompt
        prompt_template = load_prompt("hs_classifier.txt")
        prompt = prompt_template.format(
            product_name=product_name,
            product_description=product_description,
            origin_country=origin_country or "Not specified",
        )

        # Call LLM
        response = await llm.ainvoke([
            SystemMessage(content="You are an expert customs classifier. Return ONLY valid JSON."),
            HumanMessage(content=prompt),
        ])

        # Parse response
        result = json.loads(response.content)
        logger.info("HS Classification: %s -> %s (%.0f%%)", product_name, result.get("hs_code"), result.get("confidence", 0) * 100)
        return result

    except json.JSONDecodeError:
        logger.warning("Failed to parse HS classification response as JSON")
        return {
            "hs_code": "",
            "hs_description": "Classification failed — could not parse response",
            "confidence": 0.0,
            "reasoning": f"Raw response: {response.content[:200]}",
            "alternative_codes": [],
        }
    except Exception as e:
        logger.error("HS Classification error: %s", str(e))
        return {
            "hs_code": "",
            "hs_description": f"Classification error: {str(e)}",
            "confidence": 0.0,
            "reasoning": str(e),
            "alternative_codes": [],
        }
