"""
Mock Chat Model — Returns realistic pre-built responses when no LLM API key is configured.

Enables full app testing and development without any external API dependency.
"""

import json
from typing import Any, List, Optional

from langchain_core.callbacks import CallbackManagerForLLMRun
from langchain_core.language_models.chat_models import BaseChatModel
from langchain_core.messages import AIMessage, BaseMessage
from langchain_core.outputs import ChatGeneration, ChatResult


# Pre-built mock responses keyed by content patterns
MOCK_RESPONSES = {
    "hs_code": json.dumps({
        "hs_code": "0910.30",
        "hs_description": "Turmeric (curcuma)",
        "confidence": 0.92,
        "reasoning": "Based on the product description 'Turmeric powder, organic grade', this falls under Chapter 09 (Coffee, tea, mate and spices), specifically heading 0910 for ginger, saffron, turmeric, thyme, bay leaves, curry and other spices. Sub-heading 0910.30 is specifically for turmeric (curcuma).",
        "alternative_codes": [
            {"code": "0910.91", "description": "Mixtures of spices", "confidence": 0.15},
            {"code": "1302.19", "description": "Vegetable saps and extracts", "confidence": 0.08}
        ]
    }),
    "compliance": json.dumps({
        "overall_status": "pass_with_warnings",
        "checks": [
            {"check": "sanctions_screening", "status": "pass", "details": "No matches found in OFAC SDN list"},
            {"check": "export_controls", "status": "pass", "details": "Product not on dual-use goods list"},
            {"check": "documentation", "status": "warning", "details": "Certificate of Origin required for preferential duty rates under India-UAE CEPA"},
            {"check": "trade_agreements", "status": "info", "details": "India-UAE CEPA applicable. Preferential duty rate: 0% (vs MFN 5%)"}
        ],
        "recommended_actions": [
            "Obtain Certificate of Origin from local chamber of commerce",
            "Ensure phytosanitary certificate is current for food products"
        ]
    }),
    "insights": json.dumps([
        {
            "title": "Freight Cost Increase on India→UAE Lane",
            "insight": "Your freight costs on the India→UAE lane increased 23% this month compared to the 3-month average. Consider negotiating a volume contract with your forwarder.",
            "severity": "warning",
            "metric": "+23%"
        },
        {
            "title": "Payment Delays from ACME Trading",
            "insight": "Your buyer ACME Trading LLC has been paying 15 days late on average across the last 4 invoices. Consider adding a late payment clause to your next contract.",
            "severity": "warning",
            "metric": "15 days late"
        },
        {
            "title": "Strong Demand for Black Pepper",
            "insight": "Your Black Pepper shipments have grown 40% quarter-over-quarter. This is your fastest growing product — consider securing additional supply contracts.",
            "severity": "info",
            "metric": "+40% QoQ"
        }
    ]),
    "extraction": json.dumps({
        "invoice_no": "INV-2024-0547",
        "date": "2024-12-15",
        "seller": "Spice Route Exports Pvt Ltd",
        "buyer": "ACME Trading LLC",
        "line_items": [
            {"description": "Organic Turmeric Powder (Grade A)", "hs_code": "0910.30", "qty": 5000, "unit": "kg", "unit_price": 3.20, "total": 16000.00},
            {"description": "Black Pepper Whole (Grade TGSEB)", "hs_code": "0904.11", "qty": 2000, "unit": "kg", "unit_price": 7.50, "total": 15000.00}
        ],
        "total_amount": 31000.00,
        "currency": "USD",
        "payment_terms": "Net 30",
        "incoterm": "FOB Chennai"
    }),
    "default": "I'm the TradeFlow AI assistant running in mock mode. I can help you with trade compliance, HS code classification, document analysis, and business insights. To enable full AI capabilities, configure your LLM provider in the environment settings.\n\nHere are some things I can help with:\n- Classify products with HS codes\n- Check compliance requirements for your shipments\n- Analyze trade documents\n- Generate business insights from your data\n- Answer questions about import/export regulations"
}


class MockChatModel(BaseChatModel):
    """Mock LLM that returns realistic pre-built responses."""

    @property
    def _llm_type(self) -> str:
        return "mock"

    def _generate(
        self,
        messages: List[BaseMessage],
        stop: Optional[List[str]] = None,
        run_manager: Optional[CallbackManagerForLLMRun] = None,
        **kwargs: Any,
    ) -> ChatResult:
        """Generate a mock response based on message content."""
        # Analyze the last message to determine response type
        last_msg = messages[-1].content.lower() if messages else ""

        response_text = self._pick_response(last_msg)

        return ChatResult(
            generations=[ChatGeneration(message=AIMessage(content=response_text))]
        )

    def _pick_response(self, content: str) -> str:
        """Pick the most appropriate mock response based on content."""
        if any(kw in content for kw in ["hs code", "classify", "tariff", "harmonized"]):
            return MOCK_RESPONSES["hs_code"]
        elif any(kw in content for kw in ["compliance", "sanctions", "export control"]):
            return MOCK_RESPONSES["compliance"]
        elif any(kw in content for kw in ["insight", "trend", "analysis", "summarize"]):
            return MOCK_RESPONSES["insights"]
        elif any(kw in content for kw in ["extract", "invoice", "document", "bill of lading"]):
            return MOCK_RESPONSES["extraction"]
        else:
            return MOCK_RESPONSES["default"]

    @property
    def _identifying_params(self) -> dict:
        return {"model": "mock-v1"}
