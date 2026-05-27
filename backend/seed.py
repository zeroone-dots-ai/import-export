"""
Seed script — Populates the database with demo data for "Spice Route Exports Pvt Ltd".

Works with both SQLite and PostgreSQL.
Run: python seed.py
"""

import asyncio
from datetime import date, datetime, timedelta

from database import async_session_factory, init_db
from models import (
    BusinessProfile, Product, Counterparty, Shipment,
    TradeDocument, FinancialEntry, ComplianceAlert, AgentConversation,
)


async def seed():
    """Seed demo data."""
    # Initialize DB (creates tables for SQLite)
    await init_db()

    async with async_session_factory() as session:
        # Check if already seeded
        from sqlalchemy import select, func
        count = await session.scalar(select(func.count()).select_from(BusinessProfile))
        if count and count > 0:
            print("Database already seeded. Skipping.")
            return

        # ── Business Profile ──────────────────────────────────
        business = BusinessProfile(
            owner_name="Rajesh Sharma",
            company_name="Spice Route Exports Pvt Ltd",
            country="India",
            trade_type="exporter",
            product_categories=["spices", "food-ingredients", "organic-products"],
            primary_trade_lanes=["IN->AE", "IN->DE", "LK->IN"],
            preferred_incoterms="FOB",
            currency="USD",
            annual_volume_usd=2500000.0,
        )
        session.add(business)
        await session.flush()

        print(f"[OK] Business: {business.company_name}")

        # ── Products ──────────────────────────────────────────
        products_data = [
            {"name": "Organic Turmeric Powder", "description": "Premium grade turmeric powder from Erode, Tamil Nadu. Curcumin content >3%.", "hs_code": "0910.30", "hs_code_confidence": 0.95, "origin_country": "India", "unit": "kg", "avg_unit_cost": 3.20, "ai_classified": True},
            {"name": "Black Pepper Whole (TGSEB)", "description": "Tellicherry Garbled Special Extra Bold black pepper. 550 g/l bulk density.", "hs_code": "0904.11", "hs_code_confidence": 0.97, "origin_country": "India", "unit": "kg", "avg_unit_cost": 7.50, "ai_classified": True},
            {"name": "Cumin Seeds", "description": "Machine cleaned cumin seeds from Gujarat. 99% purity.", "hs_code": "0909.31", "hs_code_confidence": 0.93, "origin_country": "India", "unit": "kg", "avg_unit_cost": 4.80, "ai_classified": True},
            {"name": "Green Cardamom", "description": "Alleppey Green Extra Bold (AGEB) cardamom. 8mm+ grade.", "hs_code": "0908.31", "hs_code_confidence": 0.96, "origin_country": "India", "unit": "kg", "avg_unit_cost": 28.00, "ai_classified": True},
            {"name": "Coriander Seeds", "description": "Eagle variety coriander from Rajasthan. Cleaned and sorted.", "hs_code": "0909.21", "hs_code_confidence": 0.94, "origin_country": "India", "unit": "kg", "avg_unit_cost": 2.10, "ai_classified": True},
        ]

        products = []
        for p_data in products_data:
            product = Product(business_id=business.id, **p_data)
            session.add(product)
            products.append(product)
        await session.flush()

        print(f"[OK] Products: {len(products)} added")

        # ── Counterparties ────────────────────────────────────
        counterparties_data = [
            {"name": "ACME Trading LLC", "type": "buyer", "country": "United Arab Emirates", "contact_email": "procurement@acmetrading.ae", "payment_terms": "Net 30", "reliability_score": 4.2, "compliance_status": "clear"},
            {"name": "Gewürz Import GmbH", "type": "buyer", "country": "Germany", "contact_email": "einkauf@gewurz-import.de", "payment_terms": "Net 45", "reliability_score": 4.8, "compliance_status": "clear"},
            {"name": "Lanka Spice Gardens", "type": "supplier", "country": "Sri Lanka", "contact_email": "export@lankaspice.lk", "payment_terms": "Net 15", "reliability_score": 4.0, "compliance_status": "clear"},
        ]

        counterparties = []
        for c_data in counterparties_data:
            cp = Counterparty(business_id=business.id, **c_data)
            session.add(cp)
            counterparties.append(cp)
        await session.flush()

        print(f"[OK] Counterparties: {len(counterparties)} added")

        # ── Shipments ─────────────────────────────────────────
        today = date.today()
        shipments_data = [
            {"reference_no": "SRE-2024-001", "type": "export", "product_idx": 0, "counterparty_idx": 0, "incoterm": "FOB", "origin_country": "India", "destination_country": "United Arab Emirates", "status": "delivered", "quantity": 5000, "unit_price": 3.50, "total_value": 17500, "currency": "USD", "departure_date": today - timedelta(days=45), "eta": today - timedelta(days=30), "actual_delivery": today - timedelta(days=28), "freight_cost": 1200, "duty_amount": 875, "insurance_cost": 175},
            {"reference_no": "SRE-2024-002", "type": "export", "product_idx": 1, "counterparty_idx": 1, "incoterm": "CIF", "origin_country": "India", "destination_country": "Germany", "status": "delivered", "quantity": 2000, "unit_price": 8.20, "total_value": 16400, "currency": "USD", "departure_date": today - timedelta(days=60), "eta": today - timedelta(days=35), "actual_delivery": today - timedelta(days=33), "freight_cost": 2400, "duty_amount": 0, "insurance_cost": 164},
            {"reference_no": "SRE-2024-003", "type": "export", "product_idx": 2, "counterparty_idx": 0, "incoterm": "FOB", "origin_country": "India", "destination_country": "United Arab Emirates", "status": "customs", "quantity": 8000, "unit_price": 5.20, "total_value": 41600, "currency": "USD", "departure_date": today - timedelta(days=12), "eta": today - timedelta(days=2), "actual_delivery": None, "freight_cost": 1800, "duty_amount": 2080, "insurance_cost": 416},
            {"reference_no": "SRE-2024-004", "type": "export", "product_idx": 3, "counterparty_idx": 1, "incoterm": "CIF", "origin_country": "India", "destination_country": "Germany", "status": "in_transit", "quantity": 500, "unit_price": 32.00, "total_value": 16000, "currency": "USD", "departure_date": today - timedelta(days=5), "eta": today + timedelta(days=20), "actual_delivery": None, "freight_cost": 2800, "duty_amount": 0, "insurance_cost": 320},
            {"reference_no": "SRE-2024-005", "type": "export", "product_idx": 0, "counterparty_idx": 0, "incoterm": "FOB", "origin_country": "India", "destination_country": "United Arab Emirates", "status": "booked", "quantity": 10000, "unit_price": 3.50, "total_value": 35000, "currency": "USD", "departure_date": today + timedelta(days=7), "eta": today + timedelta(days=22), "actual_delivery": None, "freight_cost": 2200, "duty_amount": 1750, "insurance_cost": 350},
            {"reference_no": "SRE-2024-006", "type": "export", "product_idx": 4, "counterparty_idx": 1, "incoterm": "FOB", "origin_country": "India", "destination_country": "Germany", "status": "draft", "quantity": 15000, "unit_price": 2.50, "total_value": 37500, "currency": "USD", "departure_date": None, "eta": None, "actual_delivery": None, "freight_cost": 0, "duty_amount": 0, "insurance_cost": 0},
            {"reference_no": "SRE-2024-007", "type": "import", "product_idx": 3, "counterparty_idx": 2, "incoterm": "CIF", "origin_country": "Sri Lanka", "destination_country": "India", "status": "in_transit", "quantity": 1000, "unit_price": 22.00, "total_value": 22000, "currency": "USD", "departure_date": today - timedelta(days=3), "eta": today + timedelta(days=4), "actual_delivery": None, "freight_cost": 800, "duty_amount": 3300, "insurance_cost": 220},
            {"reference_no": "SRE-2024-008", "type": "export", "product_idx": 1, "counterparty_idx": 0, "incoterm": "FOB", "origin_country": "India", "destination_country": "United Arab Emirates", "status": "draft", "quantity": 3000, "unit_price": 8.00, "total_value": 24000, "currency": "USD", "departure_date": None, "eta": None, "actual_delivery": None, "freight_cost": 0, "duty_amount": 0, "insurance_cost": 0},
        ]

        shipments = []
        for s_data in shipments_data:
            p_idx = s_data.pop("product_idx")
            c_idx = s_data.pop("counterparty_idx")
            shipment = Shipment(
                business_id=business.id,
                product_id=products[p_idx].id,
                counterparty_id=counterparties[c_idx].id,
                **s_data,
            )
            session.add(shipment)
            shipments.append(shipment)
        await session.flush()

        print(f"[OK] Shipments: {len(shipments)} added")

        # ── Trade Documents ───────────────────────────────────
        documents_data = [
            {"shipment_idx": 0, "doc_type": "commercial_invoice", "filename": "INV-SRE-2024-001.pdf", "validation_status": "validated", "extracted_data": {"invoice_no": "INV-SRE-2024-001", "date": "2024-11-01", "total_amount": 17500, "currency": "USD"}},
            {"shipment_idx": 0, "doc_type": "packing_list", "filename": "PL-SRE-2024-001.pdf", "validation_status": "validated", "extracted_data": {"packages": 100, "gross_weight": 5200, "net_weight": 5000}},
            {"shipment_idx": 0, "doc_type": "bill_of_lading", "filename": "BL-MAEU-2024-7890.pdf", "validation_status": "validated", "extracted_data": {"bl_no": "MAEU-2024-7890", "vessel": "MSC Fantasia", "port_of_loading": "Chennai", "port_of_discharge": "Jebel Ali"}},
            {"shipment_idx": 1, "doc_type": "commercial_invoice", "filename": "INV-SRE-2024-002.pdf", "validation_status": "validated", "extracted_data": {"invoice_no": "INV-SRE-2024-002", "date": "2024-10-15", "total_amount": 16400, "currency": "USD"}},
            {"shipment_idx": 1, "doc_type": "certificate_of_origin", "filename": "COO-SRE-2024-002.pdf", "validation_status": "validated", "extracted_data": {"certificate_no": "COO-2024-4521", "origin": "India", "destination": "Germany"}},
            {"shipment_idx": 2, "doc_type": "commercial_invoice", "filename": "INV-SRE-2024-003.pdf", "validation_status": "discrepancies_found", "extracted_data": {"invoice_no": "INV-SRE-2024-003", "total_amount": 42000, "currency": "USD"}, "discrepancies": [{"field": "total_amount", "document_value": 42000, "shipment_value": 41600, "message": "Invoice total $42,000 does not match shipment value $41,600"}]},
            {"shipment_idx": 2, "doc_type": "packing_list", "filename": "PL-SRE-2024-003.pdf", "validation_status": "validated", "extracted_data": {"packages": 160, "gross_weight": 8320, "net_weight": 8000}},
            {"shipment_idx": 3, "doc_type": "commercial_invoice", "filename": "INV-SRE-2024-004.pdf", "validation_status": "pending", "extracted_data": {}},
            {"shipment_idx": 3, "doc_type": "bill_of_lading", "filename": "BL-HLCU-2024-3456.pdf", "validation_status": "pending", "extracted_data": {}},
            {"shipment_idx": 4, "doc_type": "commercial_invoice", "filename": "INV-SRE-2024-005.pdf", "validation_status": "pending", "extracted_data": {}},
            {"shipment_idx": 6, "doc_type": "commercial_invoice", "filename": "INV-LKS-2024-078.pdf", "validation_status": "validated", "extracted_data": {"invoice_no": "INV-LKS-2024-078", "total_amount": 22000, "currency": "USD"}},
            {"shipment_idx": 6, "doc_type": "bill_of_lading", "filename": "BL-OOCL-2024-5678.pdf", "validation_status": "validated", "extracted_data": {"bl_no": "OOCL-2024-5678", "vessel": "OOCL Singapore", "port_of_loading": "Colombo", "port_of_discharge": "Chennai"}},
        ]

        for d_data in documents_data:
            s_idx = d_data.pop("shipment_idx")
            discrepancies = d_data.pop("discrepancies", [])
            doc = TradeDocument(
                business_id=business.id,
                shipment_id=shipments[s_idx].id,
                file_path=f"/uploads/{d_data['filename']}",
                discrepancies=discrepancies,
                **d_data,
            )
            session.add(doc)
        await session.flush()

        print(f"[OK] Documents: {len(documents_data)} added")

        # ── Financial Entries ─────────────────────────────────
        financial_data = [
            # Shipment 1 (delivered) — paid
            {"shipment_idx": 0, "entry_type": "receivable", "amount": 17500, "currency": "USD", "due_date": today - timedelta(days=15), "paid_date": today - timedelta(days=18), "status": "paid", "counterparty_name": "ACME Trading LLC", "description": "Invoice INV-SRE-2024-001"},
            {"shipment_idx": 0, "entry_type": "freight", "amount": 1200, "currency": "USD", "due_date": today - timedelta(days=40), "paid_date": today - timedelta(days=42), "status": "paid", "counterparty_name": "Maersk Line", "description": "Freight charges BL MAEU-2024-7890"},
            # Shipment 2 (delivered) — receivable overdue
            {"shipment_idx": 1, "entry_type": "receivable", "amount": 16400, "currency": "USD", "due_date": today - timedelta(days=5), "paid_date": None, "status": "overdue", "counterparty_name": "Gewürz Import GmbH", "description": "Invoice INV-SRE-2024-002"},
            {"shipment_idx": 1, "entry_type": "freight", "amount": 2400, "currency": "USD", "due_date": today - timedelta(days=30), "paid_date": today - timedelta(days=28), "status": "paid", "counterparty_name": "Hapag-Lloyd", "description": "CIF freight charges"},
            # Shipment 3 (customs)
            {"shipment_idx": 2, "entry_type": "receivable", "amount": 41600, "currency": "USD", "due_date": today + timedelta(days=25), "paid_date": None, "status": "pending", "counterparty_name": "ACME Trading LLC", "description": "Invoice INV-SRE-2024-003"},
            {"shipment_idx": 2, "entry_type": "freight", "amount": 1800, "currency": "USD", "due_date": today + timedelta(days=5), "paid_date": None, "status": "pending", "counterparty_name": "MSC", "description": "Freight charges"},
            {"shipment_idx": 2, "entry_type": "duty", "amount": 2080, "currency": "USD", "due_date": today + timedelta(days=3), "paid_date": None, "status": "pending", "counterparty_name": "UAE Customs", "description": "Import duty at 5%"},
            # Shipment 4 (in transit)
            {"shipment_idx": 3, "entry_type": "receivable", "amount": 16000, "currency": "USD", "due_date": today + timedelta(days=50), "paid_date": None, "status": "pending", "counterparty_name": "Gewürz Import GmbH", "description": "Invoice INV-SRE-2024-004"},
            {"shipment_idx": 3, "entry_type": "freight", "amount": 2800, "currency": "USD", "due_date": today + timedelta(days=15), "paid_date": None, "status": "pending", "counterparty_name": "Hapag-Lloyd", "description": "CIF freight + insurance"},
            # Shipment 5 (booked)
            {"shipment_idx": 4, "entry_type": "receivable", "amount": 35000, "currency": "USD", "due_date": today + timedelta(days=55), "paid_date": None, "status": "pending", "counterparty_name": "ACME Trading LLC", "description": "Invoice INV-SRE-2024-005"},
            # Shipment 7 (import, in transit)
            {"shipment_idx": 6, "entry_type": "payable", "amount": 22000, "currency": "USD", "due_date": today + timedelta(days=10), "paid_date": None, "status": "pending", "counterparty_name": "Lanka Spice Gardens", "description": "Purchase order PO-LKS-2024-078"},
            {"shipment_idx": 6, "entry_type": "duty", "amount": 3300, "currency": "USD", "due_date": today + timedelta(days=8), "paid_date": None, "status": "pending", "counterparty_name": "India Customs", "description": "Import duty on cardamom"},
            # General payables
            {"shipment_idx": None, "entry_type": "payable", "amount": 4500, "currency": "USD", "due_date": today + timedelta(days=20), "paid_date": None, "status": "pending", "counterparty_name": "SpiceBoard India", "description": "Annual membership + testing fees"},
            {"shipment_idx": None, "entry_type": "other", "amount": 1200, "currency": "USD", "due_date": today - timedelta(days=10), "paid_date": today - timedelta(days=8), "status": "paid", "counterparty_name": "SGS India", "description": "Quality inspection certificate"},
            {"shipment_idx": None, "entry_type": "payable", "amount": 800, "currency": "USD", "due_date": today + timedelta(days=30), "paid_date": None, "status": "pending", "counterparty_name": "FSSAI", "description": "Food safety certification renewal"},
        ]

        for f_data in financial_data:
            s_idx = f_data.pop("shipment_idx")
            entry = FinancialEntry(
                business_id=business.id,
                shipment_id=shipments[s_idx].id if s_idx is not None else None,
                **f_data,
            )
            session.add(entry)
        await session.flush()

        print(f"[OK] Financial entries: {len(financial_data)} added")

        # ── Compliance Alerts ─────────────────────────────────
        alerts_data = [
            {
                "alert_type": "documentation_requirement",
                "severity": "warning",
                "title": "Phytosanitary Certificate Expiring Soon",
                "description": "Your phytosanitary certificate for spice exports (PC-2024-IN-7890) expires in 15 days. Renewal is required for all food product exports to UAE and EU markets.",
                "affected_products": ["Organic Turmeric Powder", "Black Pepper Whole (TGSEB)", "Cumin Seeds"],
                "affected_countries": ["United Arab Emirates", "Germany"],
                "action_required": "Apply for renewal at the Plant Quarantine Office. Processing takes 5-7 business days.",
            },
            {
                "alert_type": "regulatory_update",
                "severity": "info",
                "title": "EU MRL Update for Pesticide Residues in Spices",
                "description": "The European Commission has updated Maximum Residue Limits (MRLs) for certain pesticides in spices, effective January 2025. New limits for chlorpyrifos and ethylene oxide may affect your Germany-bound shipments.",
                "affected_products": ["Organic Turmeric Powder", "Cumin Seeds", "Coriander Seeds"],
                "affected_countries": ["Germany"],
                "action_required": "Review updated MRL limits and ensure your testing lab includes the new parameters in pre-shipment analysis.",
            },
        ]

        for a_data in alerts_data:
            alert = ComplianceAlert(business_id=business.id, **a_data)
            session.add(alert)
        await session.flush()

        print(f"[OK] Compliance alerts: {len(alerts_data)} added")

        # ── Demo Conversation ─────────────────────────────────
        conversation = AgentConversation(
            business_id=business.id,
            session_id="demo-session-001",
            agent_type="trade_assistant",
            messages=[
                {"role": "user", "content": "What documents do I need to export turmeric to UAE?", "timestamp": (datetime.utcnow() - timedelta(hours=2)).isoformat()},
                {"role": "assistant", "content": "For exporting turmeric (HS 0910.30) from India to UAE, you'll need:\n\n1. **Commercial Invoice** — with full product details, HS code, and Incoterm\n2. **Packing List** — weight, dimensions, number of packages\n3. **Bill of Lading** — issued by the shipping line\n4. **Certificate of Origin** — to claim preferential duty under India-UAE CEPA (0% vs 5% MFN)\n5. **Phytosanitary Certificate** — mandatory for all food/spice products\n6. **FSSAI Export Certificate** — food safety compliance\n7. **Test Report** — pesticide residue and aflatoxin levels\n\n⚠️ Note: Your phytosanitary certificate expires in 15 days. I recommend starting the renewal process immediately.", "timestamp": (datetime.utcnow() - timedelta(hours=2, minutes=-1)).isoformat()},
            ],
        )
        session.add(conversation)

        await session.commit()
        print("\n[SUCCESS] Seed data loaded successfully!")
        print(f"   Business: {business.company_name}")
        print(f"   Products: {len(products)}")
        print(f"   Counterparties: {len(counterparties)}")
        print(f"   Shipments: {len(shipments)}")
        print(f"   Documents: {len(documents_data)}")
        print(f"   Financial entries: {len(financial_data)}")
        print(f"   Compliance alerts: {len(alerts_data)}")
        print(f"   Demo conversations: 1")


if __name__ == "__main__":
    asyncio.run(seed())
