"""
Document Intelligence Agent.

Extracts structured data from trade documents (invoices, BOLs, etc.)
and validates against linked shipment records.
"""

import json
import logging
from typing import Optional

from langchain_core.messages import HumanMessage, SystemMessage
from sqlalchemy.ext.asyncio import AsyncSession

from agents.base import load_prompt
from llm import get_chat_model

logger = logging.getLogger(__name__)

# Map doc types to their prompt templates
DOC_TYPE_PROMPTS = {
    "commercial_invoice": "doc_extractor_invoice.txt",
    "bill_of_lading": "doc_extractor_bol.txt",
}


async def extract_document(
    document_text: str,
    doc_type: str,
    shipment_data: Optional[dict] = None,
    business_id: Optional[int] = None,
    db: Optional[AsyncSession] = None,
) -> dict:
    """
    Extract structured data from a trade document.

    Returns:
        {extracted_data: dict, discrepancies: list}
    """
    try:
        llm = await get_chat_model(business_id=business_id, db=db)

        # Select the right prompt
        prompt_file = DOC_TYPE_PROMPTS.get(doc_type, "doc_extractor_invoice.txt")
        prompt_template = load_prompt(prompt_file)
        prompt = prompt_template.format(document_text=document_text)

        # Call LLM
        response = await llm.ainvoke([
            SystemMessage(content="You are an expert trade document analyst. Return ONLY valid JSON."),
            HumanMessage(content=prompt),
        ])

        extracted = json.loads(response.content)

        # Validate against shipment if provided
        discrepancies = []
        if shipment_data:
            discrepancies = _validate_against_shipment(extracted, shipment_data, doc_type)

        logger.info("Document extraction: %s — %d fields, %d discrepancies",
                     doc_type, len(extracted), len(discrepancies))

        return {
            "extracted_data": extracted,
            "discrepancies": discrepancies,
            "validation_status": "discrepancies_found" if discrepancies else "validated",
        }

    except json.JSONDecodeError:
        logger.warning("Failed to parse document extraction response")
        return {
            "extracted_data": {},
            "discrepancies": [],
            "validation_status": "pending",
        }
    except Exception as e:
        logger.error("Document extraction error: %s", str(e))
        return {
            "extracted_data": {},
            "discrepancies": [],
            "validation_status": "pending",
        }


def _validate_against_shipment(extracted: dict, shipment: dict, doc_type: str) -> list:
    """Compare extracted data against shipment record and flag discrepancies."""
    discrepancies = []

    if doc_type == "commercial_invoice":
        # Check total amount
        doc_total = extracted.get("total_amount")
        ship_total = shipment.get("total_value")
        if doc_total and ship_total and abs(doc_total - ship_total) > 0.01:
            discrepancies.append({
                "field": "total_amount",
                "document_value": doc_total,
                "shipment_value": ship_total,
                "message": f"Invoice total {doc_total} does not match shipment value {ship_total}",
            })

        # Check currency
        doc_currency = extracted.get("currency", "").upper()
        ship_currency = shipment.get("currency", "").upper()
        if doc_currency and ship_currency and doc_currency != ship_currency:
            discrepancies.append({
                "field": "currency",
                "document_value": doc_currency,
                "shipment_value": ship_currency,
                "message": f"Document currency {doc_currency} differs from shipment currency {ship_currency}",
            })

    return discrepancies
