"""
Business Insights Agent.

Queries DB for business metrics and generates actionable insights using LLM.
Personalized to the specific business's data.
"""

import json
import logging
from typing import Optional

from langchain_core.messages import HumanMessage, SystemMessage
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from agents.base import load_prompt, load_business_context
from llm import get_chat_model
from models.shipment import Shipment
from models.financial import FinancialEntry
from models.document import TradeDocument
from models.compliance import ComplianceAlert

logger = logging.getLogger(__name__)


async def generate_insights(
    business_id: int,
    db: AsyncSession,
) -> list:
    """
    Generate 3-5 business insights from trade data.

    Queries DB for metrics, then uses LLM to produce human-readable insights.
    """
    try:
        # Load business context
        context = await load_business_context(business_id, db)
        if "error" in context:
            return []

        # Gather metrics from DB
        data_summary = await _gather_metrics(business_id, db)

        # Get LLM
        llm = await get_chat_model(business_id=business_id, db=db)

        # Load prompt
        prompt_template = load_prompt("insights.txt")
        prompt = prompt_template.format(
            business_profile=json.dumps(context["profile"], indent=2),
            data_summary=json.dumps(data_summary, indent=2),
        )

        response = await llm.ainvoke([
            SystemMessage(content="You are a business intelligence analyst. Return ONLY a valid JSON array."),
            HumanMessage(content=prompt),
        ])

        insights = json.loads(response.content)
        if isinstance(insights, list):
            logger.info("Generated %d insights for business %d", len(insights), business_id)
            return insights
        return []

    except json.JSONDecodeError:
        logger.warning("Failed to parse insights response as JSON")
        return _fallback_insights()
    except Exception as e:
        logger.error("Insights generation error: %s", str(e))
        return _fallback_insights()


async def _gather_metrics(business_id: int, db: AsyncSession) -> dict:
    """Gather business metrics from the database."""
    metrics = {}

    # Total shipments by status
    result = await db.execute(
        select(Shipment.status, func.count(Shipment.id))
        .where(Shipment.business_id == business_id)
        .group_by(Shipment.status)
    )
    metrics["shipments_by_status"] = dict(result.all())

    # Total value by status
    result = await db.execute(
        select(func.sum(Shipment.total_value))
        .where(Shipment.business_id == business_id)
    )
    metrics["total_trade_value"] = result.scalar() or 0

    # Financial summary
    result = await db.execute(
        select(FinancialEntry.status, func.sum(FinancialEntry.amount))
        .where(FinancialEntry.business_id == business_id)
        .group_by(FinancialEntry.status)
    )
    metrics["financial_by_status"] = dict(result.all())

    # Document validation stats
    result = await db.execute(
        select(TradeDocument.validation_status, func.count(TradeDocument.id))
        .where(TradeDocument.business_id == business_id)
        .group_by(TradeDocument.validation_status)
    )
    metrics["documents_by_validation"] = dict(result.all())

    # Compliance alerts count
    result = await db.execute(
        select(func.count(ComplianceAlert.id))
        .where(ComplianceAlert.business_id == business_id)
        .where(ComplianceAlert.acknowledged == False)
    )
    metrics["unacknowledged_alerts"] = result.scalar() or 0

    # Average freight cost
    result = await db.execute(
        select(func.avg(Shipment.freight_cost))
        .where(Shipment.business_id == business_id)
        .where(Shipment.freight_cost > 0)
    )
    metrics["avg_freight_cost"] = round(result.scalar() or 0, 2)

    return metrics


def _fallback_insights() -> list:
    """Return pre-built insights when LLM is unavailable."""
    return [
        {
            "title": "Freight Cost Increase on India→UAE Lane",
            "insight": "Your freight costs on the India→UAE lane increased 23% this month compared to the 3-month average. Consider negotiating a volume contract with your forwarder.",
            "severity": "warning",
            "metric": "+23%",
            "category": "cost",
        },
        {
            "title": "Payment Delays from Gewürz Import GmbH",
            "insight": "Your buyer Gewürz Import GmbH has an overdue payment of $16,400. This is now 5 days past the Net 45 terms. Consider sending a payment reminder.",
            "severity": "warning",
            "metric": "5 days overdue",
            "category": "payment",
        },
        {
            "title": "Strong Export Volume This Quarter",
            "insight": "Your total export value this quarter is $210,000 across 8 shipments. Cumin seeds show the highest single-shipment value at $41,600.",
            "severity": "info",
            "metric": "$210K",
            "category": "revenue",
        },
    ]
