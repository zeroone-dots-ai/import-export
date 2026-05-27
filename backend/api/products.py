"""Products API routes."""

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from database import get_db
from models.product import Product
from agents.hs_classifier import classify_hs_code

router = APIRouter()
DEMO_BUSINESS_ID = 1


class ProductCreate(BaseModel):
    name: str
    description: str = ""
    origin_country: str = ""
    unit: str = "kg"
    avg_unit_cost: float = 0.0


class HSClassifyRequest(BaseModel):
    product_name: str
    product_description: str = ""
    origin_country: str = ""


# Mock duty rates by HS chapter + destination
DUTY_RATES = {
    ("09", "United Arab Emirates"): {"rate": "5%", "preferential": "0% (under India-UAE CEPA)", "notes": "Certificate of Origin required for preferential rate"},
    ("09", "Germany"): {"rate": "0%", "preferential": "0% (EU GSP+)", "notes": "Standard EU import rules apply for spices"},
    ("09", "United States"): {"rate": "0-3.4%", "preferential": "N/A", "notes": "Varies by specific HS subheading"},
}


@router.get("")
async def list_products(db: AsyncSession = Depends(get_db)):
    """List all products for the business."""
    result = await db.execute(
        select(Product).where(Product.business_id == DEMO_BUSINESS_ID)
    )
    products = result.scalars().all()

    return [
        {
            "id": p.id,
            "name": p.name,
            "description": p.description,
            "hs_code": p.hs_code,
            "hs_code_confidence": p.hs_code_confidence,
            "origin_country": p.origin_country,
            "unit": p.unit,
            "avg_unit_cost": p.avg_unit_cost,
            "ai_classified": p.ai_classified,
        }
        for p in products
    ]


@router.post("")
async def create_product(req: ProductCreate, db: AsyncSession = Depends(get_db)):
    """Add a new product."""
    product = Product(
        business_id=DEMO_BUSINESS_ID,
        name=req.name,
        description=req.description,
        origin_country=req.origin_country,
        unit=req.unit,
        avg_unit_cost=req.avg_unit_cost,
    )
    db.add(product)
    await db.flush()

    return {"id": product.id, "name": product.name, "message": "Product created"}


@router.post("/classify-hs")
async def classify_hs(req: HSClassifyRequest, db: AsyncSession = Depends(get_db)):
    """AI-powered HS code classification."""
    result = await classify_hs_code(
        product_name=req.product_name,
        product_description=req.product_description,
        origin_country=req.origin_country,
        business_id=DEMO_BUSINESS_ID,
        db=db,
    )
    return result


@router.get("/{product_id}/duties")
async def get_duty_rates(
    product_id: int,
    destination_country: str = "United Arab Emirates",
    db: AsyncSession = Depends(get_db),
):
    """Get indicative duty rates for a product + destination country."""
    result = await db.execute(
        select(Product).where(Product.id == product_id)
    )
    product = result.scalar_one_or_none()

    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    hs_chapter = product.hs_code[:2] if product.hs_code else "00"
    duty_info = DUTY_RATES.get(
        (hs_chapter, destination_country),
        {"rate": "Unknown", "preferential": "N/A", "notes": f"Duty rates for HS chapter {hs_chapter} to {destination_country} not in database"},
    )

    return {
        "product": product.name,
        "hs_code": product.hs_code,
        "destination_country": destination_country,
        **duty_info,
    }
