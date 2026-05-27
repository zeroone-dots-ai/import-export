# Functional Specifications & User Interface Guide

This document describes the user-facing interfaces, panels, interactions, and modular views that make up the TradeFlow console.

---

## 1. Unified Shell Navigation Layout

All dashboards and workspace views are rendered inside a shared responsive container shell (`ShellLayout.tsx`):
* **Desktop Sidebar**: Fixed left-hand navigation panel utilizing a Slate Theme (`bg-slate-900`) containing brand labels, page directories, active indicators, and user account widgets.
* **Linkable Brand Headers**: Clicking the top TradeFlow logo and title in any panel routes the user back to the high-converting landing page `/`.
* **Mobile Header Banner**: Combines collapsible burger drawers, brand logos, and alerts notification indicators.
* **Top Header**: Renders active page titles, descriptive subtitles, a quick-launch AI Trade Assistant console button, and a visual compliance warning badge showing the active alert count.

---

## 2. Platform Core Views

### A. Marketing Landing Page (`src/app/page.tsx`)
- **Visual Design**: Sleek dark slate layout (`bg-slate-900`) styled with blue glowing light orbs, custom cards, and gradients.
- **Content Panels**:
  - **Hero Area**: High-impact titles and dual CTA buttons (*Launch Trade Console* and *Explore Trade Guide*).
  - **Mission Panel**: Outline of our SME focus, listing manual labor savings (90%) and customs clearance optimization (0% delays).
  - **Agentic Network**: A grid displaying the 4 core AI agents (Compliance Pipeline, Document Intelligence, HS Tariff Classifier, Business Insights).
  - **Data Leverage**: Illustrates how we merge **Private Enterprise Ledgers** (catalogs, routes, invoices) with **Global Trade Intelligence Data** (OFAC registries, trade agreement tariff rates, EU pesticide updates) to accelerate business transactions.

### B. Business Onboarding Wizard (`src/app/onboarding/page.tsx`)
- **Interaction**: A 5-step progressive setup card featuring animated transition timelines and percentage completion bars:
  - **Step 1: Basics**: Setup business entity title, owner names, base countries, and trade directions (Export / Import / Both).
  - **Step 2: Categories**: Multi-pill selector indicating trading goods, featuring an **AI Suggestions** trigger that dynamically appends related categories based on trade direction.
  - **Step 3: Lanes**: Country-pair selections mapping primary routes (e.g. India ➔ UAE, India ➔ Germany).
  - **Step 4: Preferences**: Select base currencies, est. annual volume, and default IncoTerms (FOB, CIF, EXW, DDP).
  - **Step 5: Review Profile**: Renders a gorgeous AI-generated company ledger profile card displaying all parameters before saving.

### C. Dashboard Console (`src/app/dashboard/page.tsx`)
- **Key Indicators**:
  - **KPI Metrics**: 4 dynamic metric cards showing Active Shipments, Open Accounts Receivables ($), Pending Paperwork, and Active Compliance Flags.
  - **Active Shipments Table**: Master list showing transaction values and color-coded status badges (Draft, Booked, In Transit, Customs, Delivered).
  - **Finance Registry**: Quick AP/AR ledger logs highlighting due amounts and payment states.
  - **AI Insights Feed**: Side panel rendering plain-language opportunities and logistics bottleneck warnings.

### D. Products Catalog (`src/app/products/page.tsx`)
- **Interaction**: Clean, searchable listing table showing cataloged goods, base costs per unit, origins, and AI Verified tags.
- **AI HS Code Classifier Modal**:
  - Exposes textareas for Names and Detailed Descriptions.
  - Features an **AI Classify Code** button that triggers classification, returning the correct 6-digit HS Tariff Code, a confidence bar chart, and detailed justification text.
- **Global Tariff Rates Dialog**: Next to each item, a *Duty Rates* button opens a slide popup rendering preferential tariff rates under CEPA/FTAs (0%) vs standard MFN rates (5%) for target destination countries.

### E. Active Shipments Pipeline (`src/app/shipments/page.tsx`)
- **View Toggle**: Clickable buttons let users switch between a query-filtered spreadsheet list and a visual Kanban viewport.
- **HTML5 Drag-and-Drop Kanban Board**:
  - Renders 5 columns (Draft, Booked, In Transit, Customs, Delivered) containing cargo order cards.
  - Users can physically drag cards between columns, optimistically updating the UI and automatically writing the new status to the backend SQLite ledger.
- **Cargo Booking Drawer**: Form modal to create shipments by selecting products and buyers, and inputting ocean freight and cargo insurance parameters.

### F. Shipment Detail Viewer (`src/app/shipments/[id]/page.tsx`)
- **Milestones Timeline**: Vertical progress stepper showing completed and active stages with checkmarks.
- **Trade Documents Registry**: Checks off uploaded paperwork and details AI validation checks (Validated, Pending, or Discrepancies Mismatches).
- **AI Document Generator**: One-click actions to draft missing files (e.g. packing lists or certificates of origin) utilizing database shipping parameters.
- **Financial cost sheets**: Itemizes cost commitments (Goods cost, freight, insurance) and updates linked transactions.
- **AI Compliance Audit Dialog**: An active *Audit Trade Compliance* button opens a dialog running real-time OFAC, dual-use, CEPA, and customs checklist scans.

### G. Document Intelligence Hub (`src/app/documents/page.tsx`)
- **Interaction**: Exposes a batch drag-and-drop file upload terminal (supporting PDF/PNG/JPG).
- **Extracted Fields Split-Screen**:
  - Compiles the uploaded document and links it to active shipments.
  - Clicking **Process Document** triggers extraction, returning a detailed sidebar listing extracted keys (Invoice numbers, cargo quantities, amounts) side-by-side.
  - Renders a warning card if the document amount doesn't match the shipment booking values.

### H. Financial Ledger Ledger (`src/app/finance/page.tsx`)
- **Visual Analytics**: Interactive **Recharts 90-Day Cash Flow Bar Chart** mapping Accounts Receivable cash inflows vs Accounts Payable cost outflows.
- **Receivables & Payables Ledger**: Active ledger grids sorting transactions by due dates. Includes a **Mark Paid** action that updates open balances and cash flow graphs in real time.

### I. Compliance Center (`src/app/compliance/page.tsx`)
- **Alert Cards**: Feeds severity warning cards showing phytosanitary expirations and updated EU pesticide limits, complete with lists of affected items and actionable recommendations.
- **Global Tariff Search Tool**: Exposes an interactive lookup bar where users input raw keywords or HS codes, returning product descriptions, destination tariff lists, and mandatory customs document checklists.

### J. AI assistant Command Console (`src/app/assistant/page.tsx`)
- **Console Interface**: A full-screen panel featuring a multiple conversation sessions sidebar on the left and an active chat dialogue panel on the right.
- **Word-by-word streaming**: Interactive bubble logs displaying user inputs vs agent responses, incorporating fluid word-by-word typing animations and "AI is thinking..." indicators.
- **Prebuilt Prompt Triggers**: One-click actionable shortcut buttons for rapid trade analysis.
