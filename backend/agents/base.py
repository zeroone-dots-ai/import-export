"""
Base agent utilities — shared across all agents.

Provides LLM access and business context loading.
"""

import logging
from pathlib import Path
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from llm import get_chat_model
from models.business import BusinessProfile
from models.product import Product
from models.shipment import Shipment
from models.counterparty import Counterparty

logger = logging.getLogger(__name__)

PROMPTS_DIR = Path(__file__).parent.parent / "prompts"


def load_prompt(filename: str) -> str:
    """Load a prompt template from the prompts directory."""
    prompt_path = PROMPTS_DIR / filename
    return prompt_path.read_text(encoding="utf-8")


async def load_business_context(business_id: int, db: AsyncSession) -> dict:
    """
    Load full business context for injecting into LLM prompts.

    Returns a dict with profile, products, shipments, counterparties.
    """
    # Load business profile
    result = await db.execute(
        select(BusinessProfile).where(BusinessProfile.id == business_id)
    )
    profile = result.scalar_one_or_none()

    if not profile:
        return {"error": f"Business {business_id} not found"}

    # Load products
    result = await db.execute(
        select(Product).where(Product.business_id == business_id)
    )
    products = result.scalars().all()

    # Load active shipments
    result = await db.execute(
        select(Shipment)
        .where(Shipment.business_id == business_id)
        .where(Shipment.status.in_(["draft", "booked", "in_transit", "customs"]))
    )
    active_shipments = result.scalars().all()

    # Load counterparties
    result = await db.execute(
        select(Counterparty).where(Counterparty.business_id == business_id)
    )
    counterparties = result.scalars().all()

    return {
        "profile": {
            "company_name": profile.company_name,
            "owner_name": profile.owner_name,
            "country": profile.country,
            "trade_type": profile.trade_type,
            "product_categories": profile.product_categories,
            "primary_trade_lanes": profile.primary_trade_lanes,
            "preferred_incoterms": profile.preferred_incoterms,
            "currency": profile.currency,
        },
        "products": [
            {"id": p.id, "name": p.name, "hs_code": p.hs_code, "origin": p.origin_country, "unit_cost": p.avg_unit_cost}
            for p in products
        ],
        "active_shipments": [
            {
                "id": s.id, "ref": s.reference_no, "status": s.status, "type": s.type,
                "product_id": s.product_id, "origin": s.origin_country,
                "destination": s.destination_country, "value": s.total_value,
            }
            for s in active_shipments
        ],
        "counterparties": [
            {"id": c.id, "name": c.name, "type": c.type, "country": c.country, "compliance_status": c.compliance_status}
            for c in counterparties
        ],
    }
