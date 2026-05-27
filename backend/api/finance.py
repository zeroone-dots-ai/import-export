"""Finance API routes."""

from datetime import date, timedelta
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from database import get_db
from models.financial import FinancialEntry

router = APIRouter()
DEMO_BUSINESS_ID = 1


class FinanceEntryCreate(BaseModel):
    shipment_id: Optional[int] = None
    entry_type: str  # receivable / payable / freight / duty / other
    amount: float
    currency: str = "USD"
    due_date: Optional[date] = None
    counterparty_name: str = ""
    description: str = ""


@router.get("/entries")
async def list_entries(
    entry_type: Optional[str] = None,
    status: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """List financial entries with optional filters."""
    query = select(FinancialEntry).where(FinancialEntry.business_id == DEMO_BUSINESS_ID)

    if entry_type:
        query = query.where(FinancialEntry.entry_type == entry_type)
    if status:
        query = query.where(FinancialEntry.status == status)

    query = query.order_by(FinancialEntry.due_date.asc())
    result = await db.execute(query)
    entries = result.scalars().all()

    return [_entry_to_dict(e) for e in entries]


@router.post("/entries")
async def create_entry(req: FinanceEntryCreate, db: AsyncSession = Depends(get_db)):
    """Add a financial entry."""
    entry = FinancialEntry(
        business_id=DEMO_BUSINESS_ID,
        shipment_id=req.shipment_id,
        entry_type=req.entry_type,
        amount=req.amount,
        currency=req.currency,
        due_date=req.due_date,
        counterparty_name=req.counterparty_name,
        description=req.description,
        status="pending",
    )
    db.add(entry)
    await db.flush()

    return {"id": entry.id, "message": "Financial entry created"}


@router.put("/entries/{entry_id}/pay")
async def mark_paid(entry_id: int, db: AsyncSession = Depends(get_db)):
    """Mark a financial entry as paid."""
    result = await db.execute(
        select(FinancialEntry).where(FinancialEntry.id == entry_id)
    )
    entry = result.scalar_one_or_none()

    if not entry:
        raise HTTPException(status_code=404, detail="Financial entry not found")

    entry.status = "paid"
    entry.paid_date = date.today()
    await db.flush()

    return {"message": f"Entry {entry_id} marked as paid"}


@router.get("/summary")
async def get_summary(db: AsyncSession = Depends(get_db)):
    """Get AR/AP summary totals."""
    # Total receivables
    result = await db.execute(
        select(func.sum(FinancialEntry.amount))
        .where(FinancialEntry.business_id == DEMO_BUSINESS_ID)
        .where(FinancialEntry.entry_type == "receivable")
        .where(FinancialEntry.status != "paid")
    )
    total_receivables = result.scalar() or 0

    # Total payables
    result = await db.execute(
        select(func.sum(FinancialEntry.amount))
        .where(FinancialEntry.business_id == DEMO_BUSINESS_ID)
        .where(FinancialEntry.entry_type.in_(["payable", "freight", "duty"]))
        .where(FinancialEntry.status != "paid")
    )
    total_payables = result.scalar() or 0

    # Overdue amount
    result = await db.execute(
        select(func.sum(FinancialEntry.amount))
        .where(FinancialEntry.business_id == DEMO_BUSINESS_ID)
        .where(FinancialEntry.status == "overdue")
    )
    overdue_amount = result.scalar() or 0

    return {
        "total_receivables": round(total_receivables, 2),
        "total_payables": round(total_payables, 2),
        "overdue_amount": round(overdue_amount, 2),
        "net_position": round(total_receivables - total_payables, 2),
    }


@router.get("/cashflow")
async def get_cashflow(db: AsyncSession = Depends(get_db)):
    """Get 90-day cash flow projection."""
    today = date.today()
    weeks = []

    for i in range(13):  # 13 weeks = ~90 days
        week_start = today + timedelta(weeks=i)
        week_end = week_start + timedelta(days=6)

        # Inflows (receivables due this week)
        result = await db.execute(
            select(func.sum(FinancialEntry.amount))
            .where(FinancialEntry.business_id == DEMO_BUSINESS_ID)
            .where(FinancialEntry.entry_type == "receivable")
            .where(FinancialEntry.status != "paid")
            .where(FinancialEntry.due_date >= week_start)
            .where(FinancialEntry.due_date <= week_end)
        )
        inflow = result.scalar() or 0

        # Outflows (payables due this week)
        result = await db.execute(
            select(func.sum(FinancialEntry.amount))
            .where(FinancialEntry.business_id == DEMO_BUSINESS_ID)
            .where(FinancialEntry.entry_type.in_(["payable", "freight", "duty"]))
            .where(FinancialEntry.status != "paid")
            .where(FinancialEntry.due_date >= week_start)
            .where(FinancialEntry.due_date <= week_end)
        )
        outflow = result.scalar() or 0

        weeks.append({
            "week": f"W{i+1}",
            "start_date": week_start.isoformat(),
            "end_date": week_end.isoformat(),
            "inflow": round(inflow, 2),
            "outflow": round(outflow, 2),
            "net": round(inflow - outflow, 2),
        })

    return {"weeks": weeks}


def _entry_to_dict(e: FinancialEntry) -> dict:
    return {
        "id": e.id,
        "shipment_id": e.shipment_id,
        "entry_type": e.entry_type,
        "amount": e.amount,
        "currency": e.currency,
        "due_date": e.due_date.isoformat() if e.due_date else None,
        "paid_date": e.paid_date.isoformat() if e.paid_date else None,
        "status": e.status,
        "counterparty_name": e.counterparty_name,
        "description": e.description,
    }
