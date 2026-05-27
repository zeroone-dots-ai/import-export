# Indian Import/Export Operations & Business Workflows

This document maps the real-world operational workflows, licensing timelines, port protocols, and global data integrations that dictate trade compliance and speeds for Indian SMEs.

---

## 1. Indian SME Exporter/Importer Lifecycle

Navigating international boundaries from India involves five primary operational phases. The TradeFlow platform digitalizes and accelerates these phases:

```
+---------------------------------------------------------------------------------+
|                              1. LICENSE ONBOARDING                              |
| Establish legal entity ➔ Get PAN/GSTIN ➔ Apply for online IEC (DGFT) ➔ Open AD Bank |
+---------------------------------------------------------------------------------+
                                        |
+---------------------------------------------------------------------------------+
|                              2. PORT REGISTRATIONS                              |
| Get EPC RCMC Certificate ➔ Register AD Code at shipping port EDI ➔ ICEGATE Setup |
+---------------------------------------------------------------------------------+
                                        |
+---------------------------------------------------------------------------------+
|                              3. DRAFTING & AUDITS                               |
| Book freight cargo ➔ Compile Commercial Invoices ➔ Run AI document audits       |
+---------------------------------------------------------------------------------+
                                        |
+---------------------------------------------------------------------------------+
|                              4. PORT CUSTOMS CLEARANCE                          |
| File ICEGATE Shipping Bill ➔ Port customs LEO clearance ➔ Get ocean carrier BL  |
+---------------------------------------------------------------------------------+
                                        |
+---------------------------------------------------------------------------------+
|                              5. INWARD REALIZATION                              |
| Present bank docs ➔ Realize FX inflows ➔ Claim incentives ➔ RBI eBRC compliance |
+---------------------------------------------------------------------------------+
```

---

## 2. Licensing & Registration Timelines (India)

Before any cargo can legally clear an Indian sea or air port, the following licensing steps are required:

| Step / License | Issuing Authority | Standard Time | Govt Fee | Business Role / Purpose |
| :--- | :--- | :--- | :--- | :--- |
| **GSTIN Registration** | GST Council (India) | 3 - 5 Days | Free | Establishes local tax identity; required for duty drawback claims. |
| **Import Export Code (IEC)** | DGFT (dgft.gov.in) | 1 Day (Online) | Rs. 500 | Mandatory 10-digit code required for any commercial import/export activity. |
| **AD Code Port Registration** | Customs Port EDI | 2 - 3 Days | Free | Authorized Dealer Code from your bank, which must be registered with Customs at every specific port you ship from to verify foreign currency inflows. |
| **RCMC Certificate** | EPC Boards (e.g. SpiceBoard) | 7 - 10 Days | Rs. 5k - 15k | Registration Cum Membership Certificate, necessary to qualify for export incentives and preferential tariff schemes. |
| **LUT Filing** | GST Portal | 1 Day | Free | Letter of Undertaking, enabling exporters to ship products without paying integrated GST (IGST) upfront. |

---

## 3. Customs Port Clearance Workflow

When a container leaves an Indian exporter's warehouse, it must clear the port customs EDI system (ICEGATE):

```
       +----------------------------------------------------------+
       | 1. File Shipping Bill online via ICEGATE                 |
       +----------------------------+-----------------------------+
                                    |
       +----------------------------v-----------------------------+
       | 2. Cargo arrives at Port; custom gate-in entry logged    |
       +----------------------------+-----------------------------+
                                    |
       +----------------------------v-----------------------------+
       | 3. Customs inspector reviews cargo & required licenses   |
       +----------------------------+-----------------------------+
                                    |
       +----------------------------v-----------------------------+
       | 4. System issues LEO (Let Export Order) clearance       |
       +----------------------------+-----------------------------+
                                    |
       +----------------------------v-----------------------------+
       | 5. Cargo loaded onto vessel; ocean carrier issues BL     |
       +----------------------------------------------------------+
```

1. **Shipping Bill Filing**: Exporter submits a Shipping Bill online via ICEGATE, specifying HS codes, product weights, values, and buyer destinations.
2. **Gate-in Entry**: Container arrives at the port terminal, and the gate-in log is matched against the ICEGATE Shipping Bill.
3. **Inspection & Phytosanitary Checks**: Customs inspectors review agricultural cargo against quarantine rules (requiring phytosanitary checks for food items).
4. **Let Export Order (LEO)**: Customs issues the LEO, giving the cargo terminal permission to load the container.
5. **Bill of Lading (BL)**: Carrier loads the cargo onto the vessel and issues a BL, which acts as the title of the goods.

---

## 4. Free Trade Agreements & India-UAE CEPA

Exporters frequently miss out on tariff exemptions due to a lack of regulatory data.

### Standard MFN vs Preferential Tariffs
For example, exporting Spices (turmeric, cardamom) from India to the UAE:
* **Standard MFN Rate**: 5% import duty paid by the UAE buyer.
* **CEPA Preferential Rate**: **0%** import duty paid by the UAE buyer.

### Qualifying for Preferential Rates
To qualify for 0% CEPA rates, the exporter must:
1. Obtain an online **Certificate of Origin (COO)** from the DGFT portal.
2. Ensure the product satisfies **Rules of Origin** (e.g., must be wholly obtained/harvested in India, HS 0910).
3. File the Shipping Bill indicating the active trade agreement code.

---

## 5. The AI Data Leverage Model

TradeFlow maximizes trade velocities by merging **Private Enterprise Ledgers** with **Global Trade Intelligence Data** at runtime.

```
+--------------------------+
|  Private Enterprise Data  |
|  - Products Cost Ledger  |
|  - Historic Trade Lanes  |
|  - Invoices & Payables   |
+------------+-------------+
             |
             |     +----------------------------------+
             +---> |   LANGGRAPH AGENT COORDINATION   |
             |     |  - Multi-node compliance audits  |
             |     |  - Split-screen document checks  |
             |     +----------------+-----------------+
+------------+-------------+        |
|   Global Trade Database  |        |
|  - OFAC Sanctions lists  | <------+
|  - FTA Preferential rates|
|  - EC Pesticides MRLs    |
+--------------------------+
```

### Minimizing Manual Overhead
* **OCR Automation**: Instead of manually cross-referencing invoice fields, our Document Agent compares extracted numbers directly with shipment bookings, flagging mismatches instantly.
* **Proactive Warning Flags**: Instead of facing container border hold-ups, our Compliance Agent warns you if your Phytosanitary Certificate is close to expiring or if the EU updates crop residue parameters for your destination.
* **Customs Speeds**: Exporters can book cargo and declare custom values with complete confidence, accelerating port clearance from weeks to days.
