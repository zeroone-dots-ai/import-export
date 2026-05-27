"""Insights API routes."""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from agents.insights_agent import generate_insights

router = APIRouter()
DEMO_BUSINESS_ID = 1


@router.get("")
async def get_insights(db: AsyncSession = Depends(get_db)):
    """Get AI-generated business insights."""
    insights = await generate_insights(business_id=DEMO_BUSINESS_ID, db=db)
    return {"insights": insights}
