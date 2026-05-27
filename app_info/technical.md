# Technical Architecture & System Design

This document details the software engineering patterns, data models, AI orchestration, and interface contracts powering the TradeFlow platform.

---

## 1. System Architecture

TradeFlow is built as a stateless monorepo application. All persistent business transactions, agent histories, and user overrides live inside the database tier.

```mermaid
flowchart TD
    subgraph Frontend [Next.js App Console]
        A[Dashboard & Page Views] <--> B[API Client / SSE Streamer]
    end

    subgraph Backend [FastAPI Server]
        C[REST Routers] <--> D[Service Logic Layer]
        E[Trade Assistant Route] -->|SSE Media Stream| F[Text Event Streamer]
        
        subgraph LangGraph [Agent Orchestration]
            G[HS Classifier Node]
            H[Doc Intelligence Node]
            I[Compliance Multi-Node Graph]
            J[Business Insights Node]
            K[Conversational Trade Agent]
        end
    end

    subgraph Database [Portable Data Layer]
        L[(PostgreSQL / SQLite)]
    end

    subgraph AI [LLM Providers]
        M[Anthropic Claude API]
        N[OpenAI GPT API]
        O[Google Gemini API]
        P[Ollama Local Engine]
        Q[Mock Engine]
    end

    B <-->|REST / SSE JSON| C
    D <-->|SQLAlchemy ORM| L
    D <--> LangGraph
    LangGraph <-->|LLM Factory Interface| AI
```

---

## 2. Portable Data Tier (SQLAlchemy)

To allow zero-dependency local setups (via SQLite) and scalable production container stacks (via PostgreSQL), we engineered a **Portable Column Type Abstraction** inside `backend/models/types.py`.

### Portable Fields Mapping

| Custom Field Type | PostgreSQL Native | SQLite Fallback |
| :--- | :--- | :--- |
| `PortableArray` | `ARRAY(String)` | `JSON` (parsed as Python list) |
| `PortableJSONB` | `JSONB` (indexable & queryable) | `JSON` (stored as standard string) |

### Core Database Models

```
                                  +------------------+
                                  | BusinessProfile  |
                                  +--------+---------+
                                           |
                   +-----------------------+-----------------------+
                   |                       |                       |
           +-------v-------+       +-------v-------+       +-------v-------+
           |    Product    |       | Counterparty  |       |  LLMConfig    |
           +-------+-------+       +-------+-------+       +---------------+
                   |                       |
                   +-----------+-----------+
                               |
                       +-------v-------+
                       |   Shipment    |
                       +-------+-------+
                               |
                   +-----------+-----------+
                   |                       |
           +-------v-------+       +-------v-------+
           | TradeDocument |       | FinancialEntry|
           +---------------+       +---------------+
```

1. **`BusinessProfile`**: Enterprise registry storing trade type, primary trading categories, trade lanes, base currency, and annual volume.
2. **`Product`**: Item catalog mapping descriptive names, botanical origins, base units, and classified HS Tariff Codes.
3. **`Counterparty`**: Trade registry mapping suppliers, buyers, and custom freight forwarders alongside payment terms and border compliance flags.
4. **`Shipment`**: The primary transaction record linking products, counterparties, IncoTerms, cargo sizes, freight costs, and departure milestones.
5. **`TradeDocument`**: Checklists files storing raw OCR results and discrepancy mismatch warning flags.
6. **`FinancialEntry`**: Accounting ledger categorizing Receivables (AR) and Payables (AP, duty tariffs, and ocean freights).
7. **`ComplianceAlert`**: Live warnings ledger flagging expiring certificates and crop pesticide limit updates.
8. **`AgentConversation`**: Persisted conversation session arrays storing message roles and timestamps.
9. **`LLMConfig`**: Per-business API key and custom provider overrides table.

---

## 3. Dynamic LLM Provider Configuration Layer

TradeFlow resolves LLM configurations at runtime on a **per-request basis**, allowing businesses to bring their own custom API keys.

```
                  +----------------------------+
                  |  Resolve API Request       |
                  +--------------+-------------+
                                 |
                  +--------------v-------------+
                  | 1. DB Override Config?      |---> [Yes] Use Tenant Key
                  +--------------+-------------+
                                 | [No]
                  +--------------v-------------+
                  | 2. OS Env Config?          |---> [Yes] Use Env Key
                  +--------------+-------------+
                                 | [No]
                  +--------------v-------------+
                  | 3. Local .env File?        |---> [Yes] Use Dev Key
                  +--------------+-------------+
                                 | [No]
                  +--------------v-------------+
                  | 4. System Default          |---> Run Mock Engine
                  +----------------------------+
```

### Supported Providers Factory (`backend/llm/factory.py`)

A provider-agnostic factory utilizes lazy-loading imports to instantiate LangChain-compatible chat models dynamically:
* **Anthropic**: `ChatAnthropic` (Claude 3.5 Sonnet / Haiku)
* **OpenAI**: `ChatOpenAI` (GPT-4o / GPT-4o-mini)
* **Google**: `ChatGoogleGenerativeAI` (Gemini 2.0 Flash)
* **Ollama**: `ChatOllama` (Local Llama 3 / Mistral)
* **Mock**: Custom realistic mockup engine delivering rapid, domain-specific text arrays without API fees.

---

## 4. LangGraph Multi-Agent Architecture

The AI layer is orchestrating through five specialized agents defined inside `backend/agents/`.

```
                    +-----------------------+
                    |  Trade Assistant Chat |
                    +-----------+-----------+
                                |
             +------------------+------------------+
             |                                     |
    +--------v--------+                   +--------v--------+
    |  HS Classifier  |                   |   Compliance    |
    +-----------------+                   |    Pipeline     |
             |                            +--------+--------+
    +--------v--------+                            |
    |  Doc Extractor  |                   +--------v--------+
    +-----------------+                   |    Business     |
                                          |    Insights     |
                                          +-----------------+
```

### A. HS Tariff Classifier Agent (`hs_classifier.py`)
- **System Role**: Botanical classifier mapping description parameters to 6-digit HS tariff groupings.
- **Workflow**: Product info ➔ Agent Node ➔ Group classification ➔ Standard Duty Rates calculator.

### B. Document Intelligence Agent (`doc_extractor.py`)
- **System Role**: Commercial invoice OCR text analyzer.
- **Workflow**: Raw OCR text ➔ Structured field mapping ➔ DB Shipment cost comparison ➔ Discrepancies report output.

### C. Multi-Node Compliance Pipeline (`compliance_agent.py`)
A multi-node LangGraph agent executing sequential border clearances:
1. **`check_sanctions`**: Mappings counterparty details against active OFAC sanctions registries.
2. **`check_export_controls`**: Verifying dual-use cargo parameters (e.g. chemical precursors, defense specifications).
3. **`check_trade_agreements`**: Evaluating active Free Trade Agreements (e.g., India-UAE CEPA) for preferential duty rate qualification.
4. **`check_documentation_requirements`**: Generating mandatory border files checklists depending on product HS codes.
5. **`summarize_findings`**: Merging finding arrays into a single, compliant trade audit log.

### D. Agentic Business Insights (`insights_agent.py`)
- **System Role**: Statistical data analyst.
- **Workflow**: DB Query (margins, delays, error rates) ➔ Context injection ➔ Actionable insights cards (Logistics bottlenecks, Payment default risks).

### E. Streaming Trade Assistant (`trade_assistant.py`)
- **System Role**: Natural Language command console with live streaming.
- **Tools bound**:
  - `business_context`: Queries database records for the logged-in profile.
  - `compliance_lookup`: Triggers the compliance agent.
  - `draft_shipment`: Automatically drafts cargo schedules.
- **Protocol**: Streaming tokens delivered utilizing **Server-Sent Events (SSE)**.

---

## 5. Backend/Frontend API Contracts

### A. Document Upload & Extraction
* **Endpoint**: `POST /api/documents/upload`
* **Format**: `multipart/form-data` (file, doc_type, shipment_id)
* **Response**:
```json
{
  "id": 14,
  "filename": "INV-SRE-2024-001.pdf",
  "validation_status": "discrepancies_found",
  "extracted_data": {
    "invoice_no": "INV-SRE-2024-001",
    "total_amount": 17500,
    "currency": "USD"
  },
  "discrepancies": [
    {
      "field": "total_amount",
      "document_value": 17500,
      "shipment_value": 16400,
      "message": "Invoice total amount $17,500 does not match shipment value $16,400"
    }
  ]
}
```

### B. Streaming AI Assistant Chat
* **Endpoint**: `POST /api/assistant/chat`
* **Format**: `application/json` (`{ "message": "...", "session_id": "..." }`)
* **Event Protocol (SSE)**:
```
data: {"event": "token", "token": "For "}
data: {"event": "token", "token": "exporting "}
data: {"event": "token", "token": "turmeric..."}
data: {"event": "complete", "text": "For exporting turmeric...", "session_id": "session-1234"}
```
