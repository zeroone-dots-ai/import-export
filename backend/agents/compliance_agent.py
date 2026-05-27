"""
Compliance Check Agent — LangGraph multi-node graph.

Nodes: sanctions → export_controls → documentation → trade_agreements → summarize
Provider-agnostic: uses get_chat_model() for LLM calls.
"""

import json
import logging
from typing import Optional, TypedDict

from langchain_core.messages import HumanMessage, SystemMessage
from sqlalchemy.ext.asyncio import AsyncSession

from agents.base import load_prompt
from llm import get_chat_model

logger = logging.getLogger(__name__)

# Mock sanctions list (OFAC SDN subset for demo)
MOCK_SANCTIONS_LIST = [
    "sanctioned_entity_example_1",
    "sanctioned_entity_example_2",
]

# Mock dual-use HS codes (simplified)
DUAL_USE_HS_PREFIXES = ["8401", "8542", "8471", "9013", "8525"]

# Common FTAs
FTA_DATABASE = {
    ("India", "United Arab Emirates"): {"name": "India-UAE CEPA", "preferential_rate": "0-5%", "rules": "Certificate of Origin required"},
    ("India", "Germany"): {"name": "No bilateral FTA (EU-India FTA under negotiation)", "preferential_rate": "MFN rates apply", "rules": "Standard documentation"},
    ("Sri Lanka", "India"): {"name": "India-Sri Lanka FTA (ISLFTA)", "preferential_rate": "0%", "rules": "Certificate of Origin from Ceylon Chamber of Commerce"},
}


class ComplianceState(TypedDict):
    """State for compliance check graph."""
    product_name: str
    hs_code: str
    origin_country: str
    destination_country: str
    counterparty_name: str
    total_value: float
    currency: str
    checks: list
    overall_status: str


async def run_compliance_check(
    product_name: str,
    hs_code: str,
    origin_country: str,
    destination_country: str,
    counterparty_name: str,
    total_value: float = 0.0,
    currency: str = "USD",
    business_id: Optional[int] = None,
    db: Optional[AsyncSession] = None,
) -> dict:
    """
    Run full compliance check pipeline.

    Executes: sanctions → export_controls → documentation → trade_agreements → summarize
    """
    state: ComplianceState = {
        "product_name": product_name,
        "hs_code": hs_code,
        "origin_country": origin_country,
        "destination_country": destination_country,
        "counterparty_name": counterparty_name,
        "total_value": total_value,
        "currency": currency,
        "checks": [],
        "overall_status": "pass",
    }

    # Run checks sequentially
    state = _check_sanctions(state)
    state = _check_export_controls(state)
    state = _check_documentation(state)
    state = _check_trade_agreements(state)

    # Summarize with LLM
    state = await _summarize_findings(state, business_id, db)

    return {
        "overall_status": state["overall_status"],
        "checks": state["checks"],
    }


def _check_sanctions(state: ComplianceState) -> ComplianceState:
    """Check counterparty against sanctions lists (mock OFAC)."""
    counterparty_lower = state["counterparty_name"].lower()
    is_sanctioned = any(s in counterparty_lower for s in MOCK_SANCTIONS_LIST)

    check = {
        "check": "sanctions_screening",
        "status": "fail" if is_sanctioned else "pass",
        "severity": "critical" if is_sanctioned else "info",
        "details": (
            f"ALERT: {state['counterparty_name']} found on OFAC SDN list"
            if is_sanctioned
            else f"No matches found for {state['counterparty_name']} in OFAC SDN list"
        ),
    }
    state["checks"].append(check)

    if is_sanctioned:
        state["overall_status"] = "fail"

    return state


def _check_export_controls(state: ComplianceState) -> ComplianceState:
    """Check if product is export-controlled (dual-use goods)."""
    hs_prefix = state["hs_code"].replace(".", "")[:4]
    is_controlled = hs_prefix in DUAL_USE_HS_PREFIXES

    check = {
        "check": "export_controls",
        "status": "fail" if is_controlled else "pass",
        "severity": "critical" if is_controlled else "info",
        "details": (
            f"HS {state['hs_code']} is potentially dual-use. Export license may be required."
            if is_controlled
            else f"HS {state['hs_code']} is not on the dual-use goods control list"
        ),
    }
    state["checks"].append(check)

    if is_controlled and state["overall_status"] != "fail":
        state["overall_status"] = "fail"

    return state


def _check_documentation(state: ComplianceState) -> ComplianceState:
    """Check required documentation for origin→destination+product."""
    required_docs = ["Commercial Invoice", "Packing List", "Bill of Lading"]

    # Add product-specific docs
    hs_chapter = state["hs_code"][:2] if state["hs_code"] else ""
    if hs_chapter in ["09", "07", "08", "12"]:  # Food/spices
        required_docs.extend(["Phytosanitary Certificate", "Health/Safety Certificate"])
    if hs_chapter in ["03"]:  # Fish
        required_docs.append("Catch Certificate")

    # Destination-specific
    if state["destination_country"] in ["Germany", "France", "Netherlands"]:
        required_docs.append("EUR.1 Certificate (if FTA applicable)")
    if state["destination_country"] in ["United Arab Emirates"]:
        required_docs.append("Certificate of Origin (for CEPA preferential rates)")

    check = {
        "check": "documentation_requirements",
        "status": "info",
        "severity": "info",
        "details": f"Required documents for {state['origin_country']}→{state['destination_country']}: {', '.join(required_docs)}",
        "required_documents": required_docs,
    }
    state["checks"].append(check)
    return state


def _check_trade_agreements(state: ComplianceState) -> ComplianceState:
    """Check applicable Free Trade Agreements."""
    key = (state["origin_country"], state["destination_country"])
    fta = FTA_DATABASE.get(key)

    if fta:
        check = {
            "check": "trade_agreements",
            "status": "info",
            "severity": "info",
            "details": f"Applicable FTA: {fta['name']}. Preferential rate: {fta['preferential_rate']}. {fta['rules']}",
            "fta_name": fta["name"],
            "preferential_rate": fta["preferential_rate"],
        }
    else:
        check = {
            "check": "trade_agreements",
            "status": "info",
            "severity": "info",
            "details": f"No specific FTA found between {state['origin_country']} and {state['destination_country']}. MFN rates apply.",
        }

    state["checks"].append(check)

    # Upgrade status if there were warnings
    warnings = [c for c in state["checks"] if c["severity"] == "warning"]
    if warnings and state["overall_status"] == "pass":
        state["overall_status"] = "pass_with_warnings"

    return state


async def _summarize_findings(
    state: ComplianceState,
    business_id: Optional[int] = None,
    db: Optional[AsyncSession] = None,
) -> ComplianceState:
    """Use LLM to generate a human-readable compliance summary."""
    try:
        llm = await get_chat_model(business_id=business_id, db=db)
        prompt_template = load_prompt("compliance_summary.txt")

        prompt = prompt_template.format(
            check_results=json.dumps(state["checks"], indent=2),
            product_name=state["product_name"],
            hs_code=state["hs_code"],
            origin_country=state["origin_country"],
            destination_country=state["destination_country"],
            counterparty_name=state["counterparty_name"],
            total_value=state["total_value"],
            currency=state["currency"],
        )

        response = await llm.ainvoke([
            SystemMessage(content="You are a trade compliance expert. Produce a concise summary."),
            HumanMessage(content=prompt),
        ])

        try:
            summary = json.loads(response.content)
            if "recommended_actions" in summary:
                state["checks"].append({
                    "check": "ai_summary",
                    "status": state["overall_status"],
                    "severity": "info",
                    "details": summary.get("summary", ""),
                    "recommended_actions": summary.get("recommended_actions", []),
                })
        except json.JSONDecodeError:
            state["checks"].append({
                "check": "ai_summary",
                "status": state["overall_status"],
                "severity": "info",
                "details": response.content,
            })

    except Exception as e:
        logger.error("Compliance summary error: %s", str(e))

    return state
