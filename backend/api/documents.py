"""Documents API routes."""

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from database import get_db
from models.document import TradeDocument
from models.shipment import Shipment
from agents.doc_extractor import extract_document

router = APIRouter()
DEMO_BUSINESS_ID = 1


class DocumentUpdate(BaseModel):
    extracted_data: Optional[dict] = None
    validation_status: Optional[str] = None
    shipment_id: Optional[int] = None


@router.get("")
async def list_documents(
    shipment_id: Optional[int] = None,
    doc_type: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
):
    """List all documents, optionally filtered."""
    query = select(TradeDocument).where(TradeDocument.business_id == DEMO_BUSINESS_ID)

    if shipment_id:
        query = query.where(TradeDocument.shipment_id == shipment_id)
    if doc_type:
        query = query.where(TradeDocument.doc_type == doc_type)

    query = query.order_by(TradeDocument.upload_date.desc())
    result = await db.execute(query)
    docs = result.scalars().all()

    return [
        {
            "id": d.id,
            "shipment_id": d.shipment_id,
            "doc_type": d.doc_type,
            "filename": d.filename,
            "validation_status": d.validation_status,
            "extracted_data": d.extracted_data,
            "discrepancies": d.discrepancies,
            "upload_date": d.upload_date.isoformat() if d.upload_date else None,
        }
        for d in docs
    ]


@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    doc_type: str = Form("commercial_invoice"),
    shipment_id: Optional[int] = Form(None),
    db: AsyncSession = Depends(get_db),
):
    """Upload a document and trigger AI extraction."""
    # Read file content
    content = await file.read()
    file_text = content.decode("utf-8", errors="replace")

    # Save file record
    doc = TradeDocument(
        business_id=DEMO_BUSINESS_ID,
        shipment_id=shipment_id,
        doc_type=doc_type,
        filename=file.filename or "unnamed",
        file_path=f"/uploads/{file.filename}",
        validation_status="pending",
    )
    db.add(doc)
    await db.flush()

    # Get shipment data for validation
    shipment_data = None
    if shipment_id:
        result = await db.execute(
            select(Shipment).where(Shipment.id == shipment_id)
        )
        shipment = result.scalar_one_or_none()
        if shipment:
            shipment_data = {
                "total_value": shipment.total_value,
                "currency": shipment.currency,
                "origin_country": shipment.origin_country,
                "destination_country": shipment.destination_country,
            }

    # Run AI extraction
    extraction = await extract_document(
        document_text=file_text,
        doc_type=doc_type,
        shipment_data=shipment_data,
        business_id=DEMO_BUSINESS_ID,
        db=db,
    )

    # Update document with extraction results
    doc.extracted_data = extraction["extracted_data"]
    doc.discrepancies = extraction["discrepancies"]
    doc.validation_status = extraction["validation_status"]
    await db.flush()

    return {
        "id": doc.id,
        "filename": doc.filename,
        "doc_type": doc.doc_type,
        "validation_status": doc.validation_status,
        "extracted_data": doc.extracted_data,
        "discrepancies": doc.discrepancies,
    }


@router.get("/{doc_id}")
async def get_document(doc_id: int, db: AsyncSession = Depends(get_db)):
    """Get document with extracted data."""
    result = await db.execute(
        select(TradeDocument).where(TradeDocument.id == doc_id)
    )
    doc = result.scalar_one_or_none()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    return {
        "id": doc.id,
        "shipment_id": doc.shipment_id,
        "doc_type": doc.doc_type,
        "filename": doc.filename,
        "validation_status": doc.validation_status,
        "extracted_data": doc.extracted_data,
        "discrepancies": doc.discrepancies,
        "upload_date": doc.upload_date.isoformat() if doc.upload_date else None,
    }


@router.put("/{doc_id}")
async def update_document(doc_id: int, req: DocumentUpdate, db: AsyncSession = Depends(get_db)):
    """Update document extracted data or link to shipment."""
    result = await db.execute(
        select(TradeDocument).where(TradeDocument.id == doc_id)
    )
    doc = result.scalar_one_or_none()

    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    if req.extracted_data is not None:
        doc.extracted_data = req.extracted_data
    if req.validation_status is not None:
        doc.validation_status = req.validation_status
    if req.shipment_id is not None:
        doc.shipment_id = req.shipment_id

    await db.flush()
    return {"message": "Document updated", "id": doc.id}
