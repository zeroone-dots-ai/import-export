"""Business Profile API routes."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from database import get_db
from models.business import BusinessProfile

router = APIRouter()

DEMO_BUSINESS_ID = 1  # Hardcoded for MVP (no auth)


class BusinessOnboardRequest(BaseModel):
    owner_name: str
    company_name: str
    country: str
    trade_type: str  # importer / exporter / both
    product_categories: list[str] = []
    primary_trade_lanes: list[str] = []
    preferred_incoterms: str = "FOB"
    currency: str = "USD"
    annual_volume_usd: float = 0.0


class BusinessUpdateRequest(BaseModel):
    owner_name: Optional[str] = None
    company_name: Optional[str] = None
    country: Optional[str] = None
    trade_type: Optional[str] = None
    product_categories: Optional[list[str]] = None
    primary_trade_lanes: Optional[list[str]] = None
    preferred_incoterms: Optional[str] = None
    currency: Optional[str] = None
    annual_volume_usd: Optional[float] = None


@router.post("/onboard")
async def onboard_business(req: BusinessOnboardRequest, db: AsyncSession = Depends(get_db)):
    """Create a new business profile (AI-assisted onboarding)."""
    business = BusinessProfile(
        owner_name=req.owner_name,
        company_name=req.company_name,
        country=req.country,
        trade_type=req.trade_type,
        product_categories=req.product_categories,
        primary_trade_lanes=req.primary_trade_lanes,
        preferred_incoterms=req.preferred_incoterms,
        currency=req.currency,
        annual_volume_usd=req.annual_volume_usd,
    )
    db.add(business)
    await db.flush()

    return {
        "id": business.id,
        "company_name": business.company_name,
        "message": "Business profile created successfully",
    }


@router.get("/profile")
async def get_profile(db: AsyncSession = Depends(get_db)):
    """Get the current business profile."""
    result = await db.execute(
        select(BusinessProfile).where(BusinessProfile.id == DEMO_BUSINESS_ID)
    )
    business = result.scalar_one_or_none()

    if not business:
        raise HTTPException(status_code=404, detail="Business profile not found. Run seed script first.")

    return {
        "id": business.id,
        "owner_name": business.owner_name,
        "company_name": business.company_name,
        "country": business.country,
        "trade_type": business.trade_type,
        "product_categories": business.product_categories,
        "primary_trade_lanes": business.primary_trade_lanes,
        "preferred_incoterms": business.preferred_incoterms,
        "currency": business.currency,
        "annual_volume_usd": business.annual_volume_usd,
        "created_at": business.created_at.isoformat() if business.created_at else None,
        "updated_at": business.updated_at.isoformat() if business.updated_at else None,
    }


@router.put("/profile")
async def update_profile(req: BusinessUpdateRequest, db: AsyncSession = Depends(get_db)):
    """Update the business profile."""
    result = await db.execute(
        select(BusinessProfile).where(BusinessProfile.id == DEMO_BUSINESS_ID)
    )
    business = result.scalar_one_or_none()

    if not business:
        raise HTTPException(status_code=404, detail="Business profile not found")

    # Update only provided fields
    update_data = req.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(business, key, value)

    await db.flush()
    return {"message": "Profile updated successfully", "id": business.id}
