"""Shipments API routes."""

from datetime import date
from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from database import get_db
from models.shipment import Shipment
from models.product import Product
from models.counterparty import Counterparty
from agents.compliance_agent import run_compliance_check

router = APIRouter()
DEMO_BUSINESS_ID = 1


class ShipmentCreate(BaseModel):
    reference_no: str
    type: str  # import / export
    product_id: Optional[int] = None
    counterparty_id: Optional[int] = None
    incoterm: str = "FOB"
    origin_country: str
    destination_country: str
    quantity: float = 0.0
    unit_price: float = 0.0
    total_value: float = 0.0
    currency: str = "USD"
    departure_date: Optional[date] = None
    eta: Optional[date] = None


class StatusUpdate(BaseModel):
    status: str  # draft / booked / in_transit / customs / delivered


@router.get("")
async def list_shipments(
    status: Optional[str] = None,
    type: Optional[str] = None,
    counterparty_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db),
):
    """List shipments with optional filters."""
    query = select(Shipment).where(Shipment.business_id == DEMO_BUSINESS_ID)

    if status:
        query = query.where(Shipment.status == status)
    if type:
        query = query.where(Shipment.type == type)
    if counterparty_id:
        query = query.where(Shipment.counterparty_id == counterparty_id)

    query = query.order_by(Shipment.created_at.desc())
    result = await db.execute(query)
    shipments = result.scalars().all()

    return [_shipment_to_dict(s) for s in shipments]


@router.post("")
async def create_shipment(req: ShipmentCreate, db: AsyncSession = Depends(get_db)):
    """Create a new shipment."""
    shipment = Shipment(
        business_id=DEMO_BUSINESS_ID,
        reference_no=req.reference_no,
        type=req.type,
        product_id=req.product_id,
        counterparty_id=req.counterparty_id,
        incoterm=req.incoterm,
        origin_country=req.origin_country,
        destination_country=req.destination_country,
        quantity=req.quantity,
        unit_price=req.unit_price,
        total_value=req.total_value,
        currency=req.currency,
        departure_date=req.departure_date,
        eta=req.eta,
        status="draft",
    )
    db.add(shipment)
    await db.flush()

    return {"id": shipment.id, "reference_no": shipment.reference_no, "message": "Shipment created"}


@router.get("/{shipment_id}")
async def get_shipment(shipment_id: int, db: AsyncSession = Depends(get_db)):
    """Get shipment details including documents and financials."""
    result = await db.execute(
        select(Shipment).where(Shipment.id == shipment_id)
    )
    shipment = result.scalar_one_or_none()

    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    data = _shipment_to_dict(shipment)

    # Add related documents
    data["documents"] = [
        {
            "id": d.id,
            "doc_type": d.doc_type,
            "filename": d.filename,
            "validation_status": d.validation_status,
            "extracted_data": d.extracted_data,
            "discrepancies": d.discrepancies,
        }
        for d in (shipment.documents or [])
    ]

    # Add financial entries
    data["financial_entries"] = [
        {
            "id": f.id,
            "entry_type": f.entry_type,
            "amount": f.amount,
            "currency": f.currency,
            "status": f.status,
            "due_date": f.due_date.isoformat() if f.due_date else None,
            "paid_date": f.paid_date.isoformat() if f.paid_date else None,
        }
        for f in (shipment.financial_entries or [])
    ]

    # Add product and counterparty info
    if shipment.product:
        data["product"] = {"id": shipment.product.id, "name": shipment.product.name, "hs_code": shipment.product.hs_code}
    if shipment.counterparty:
        data["counterparty"] = {"id": shipment.counterparty.id, "name": shipment.counterparty.name, "country": shipment.counterparty.country}

    return data


@router.put("/{shipment_id}/status")
async def update_status(shipment_id: int, req: StatusUpdate, db: AsyncSession = Depends(get_db)):
    """Update shipment status."""
    result = await db.execute(
        select(Shipment).where(Shipment.id == shipment_id)
    )
    shipment = result.scalar_one_or_none()

    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    valid_statuses = ["draft", "booked", "in_transit", "customs", "delivered"]
    if req.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Must be one of: {valid_statuses}")

    shipment.status = req.status
    if req.status == "delivered":
        shipment.actual_delivery = date.today()

    await db.flush()
    return {"message": f"Shipment {shipment.reference_no} status updated to {req.status}"}


@router.get("/{shipment_id}/compliance-check")
async def compliance_check(shipment_id: int, db: AsyncSession = Depends(get_db)):
    """Run compliance check on a shipment."""
    result = await db.execute(
        select(Shipment).where(Shipment.id == shipment_id)
    )
    shipment = result.scalar_one_or_none()

    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    product_name = shipment.product.name if shipment.product else "Unknown"
    hs_code = shipment.product.hs_code if shipment.product else ""
    counterparty_name = shipment.counterparty.name if shipment.counterparty else "Unknown"

    check_result = await run_compliance_check(
        product_name=product_name,
        hs_code=hs_code,
        origin_country=shipment.origin_country,
        destination_country=shipment.destination_country,
        counterparty_name=counterparty_name,
        total_value=shipment.total_value,
        currency=shipment.currency,
        business_id=DEMO_BUSINESS_ID,
        db=db,
    )

    return check_result


def _shipment_to_dict(s: Shipment) -> dict:
    return {
        "id": s.id,
        "reference_no": s.reference_no,
        "type": s.type,
        "status": s.status,
        "incoterm": s.incoterm,
        "origin_country": s.origin_country,
        "destination_country": s.destination_country,
        "quantity": s.quantity,
        "unit_price": s.unit_price,
        "total_value": s.total_value,
        "currency": s.currency,
        "departure_date": s.departure_date.isoformat() if s.departure_date else None,
        "eta": s.eta.isoformat() if s.eta else None,
        "actual_delivery": s.actual_delivery.isoformat() if s.actual_delivery else None,
        "freight_cost": s.freight_cost,
        "duty_amount": s.duty_amount,
        "insurance_cost": s.insurance_cost,
        "product_id": s.product_id,
        "counterparty_id": s.counterparty_id,
        "created_at": s.created_at.isoformat() if s.created_at else None,
    }
