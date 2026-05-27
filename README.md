# TradeFlow — AI-Powered Import/Export Business Platform

TradeFlow is a full-stack, AI-powered Import/Export business platform—a monorepo superapp designed for SME trade owners in India to run their entire shipping, logistics, financials, and customs compliance from one unified place.

Powered by a provider-agnostic LangGraph agent network and an env-driven SQLite/PostgreSQL portable data tier, TradeFlow automates document validation, HS classifications, sanctions auditing, and business financial projections.

---

## 📖 System Design & Documentation Hub

For deep architectural and business operational specifications, check our dedicated documentation modules:

* 🛠️ **[Technical Architecture Guide](file:///d:/ZeroOneDotExperiments/import-export/app_info/technical.md)**: Deep-dive into our portable custom SQLAlchemy ORM schemas, dynamic per-business LLM overrides factories, LangGraph multi-node agent structures, and SSE streaming event contracts.
* 🖥️ **[Functional Specifications & UI Guide](file:///d:/ZeroOneDotExperiments/import-export/app_info/functional.md)**: Explore interactive platform panels, Recharts 90-day cash flow graphs, drag-and-drop HTML5 Kanban cargo pipelines, and AI document OCR split-screen views.
* 💼 **[Business Workflows & Indian Operations Guide](file:///d:/ZeroOneDotExperiments/import-export/app_info/business_workflow.md)**: Overview of real-world Indian trade requirements, mandatory licenses (IEC, AD Code, RCMC, LUT) acquisition timelines, ICEGATE port customs gate-in timelines, and India-UAE CEPA preferential tariff structures.

---

## 🚀 Quick Start (Local Development — Zero External Dependencies)

TradeFlow supports a zero-dependency local dev mode running an async SQLite file engine and realistic Mock LLM responses (no Docker or API fees needed).

### Step-by-Step Launch

1. **Clone and enter the monorepo**:
   ```bash
   cd d:\ZeroOneDotExperiments\import-export
   ```

2. **Establish Environment Defaults**:
   ```bash
   copy .env.example .env
   ```

3. **Start the FastAPI Backend**:
   *The backend starts at `http://localhost:8000` under SQLite (`tradeflow.db`) + Mock LLM.*
   ```bash
   cd backend
   pip install -r requirements.txt
   python seed.py
   python main.py
   ```

4. **Start the Next.js App (in a new terminal)**:
   *The frontend compiles and starts at `http://localhost:3000`.*
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

5. **Access the platform**:
   Open **`http://localhost:3000`** in your browser. Click **"Launch Trade Console"** on the landing page to enter the dashboard!

---

## 🐳 Full Stack Deployment with Docker

To deploy the production-grade multi-container stack incorporating PostgreSQL 16 + pgvector, FastAPI, and Next.js:

```bash
# 1. Spin up all containers in unison
docker-compose up --build

# 2. Seed database records inside backend container
docker-compose exec backend python seed.py

# 3. Open http://localhost:3000 in your browser
```

---

## ⚙️ Environment Configuration

Define custom settings inside your root `.env` file:

| Variable | Default Value | Available Modes / Description |
| :--- | :--- | :--- |
| `DB_MODE` | `sqlite` | `sqlite` (local file dev) or `postgres` (production container) |
| `DATABASE_URL` | Auto-generated | Connection string override for custom database connections |
| `LLM_PROVIDER` | `mock` | `mock` (free mock logs), `anthropic`, `openai`, `google`, `ollama` |
| `LLM_MODEL` | — | Target model string (e.g. `claude-3-5-sonnet-20241022`, `gpt-4o`) |
| `LLM_API_KEY` | — | Active provider API authorization key |
| `LLM_BASE_URL` | — | Custom proxy / self-hosted Ollama server endpoint |

---

## 🤖 Platform Agentic Network

TradeFlow incorporates five specialized AI agents running on top of a dynamic provider-agnostic factory:
1. **HS Code Tariff Classifier**: Analyzes raw item details and origins to classify 6-digit HS tariff categories with justification logs.
2. **Document Intelligence Agent**: Extracts keys from commercial invoice PDFs and maps data discrepancies against shipping bookings.
3. **Multi-Node Compliance Pipeline**: A sequential LangGraph node verifying OFAC sanctions, dual-use export checks, and CEPA preferential rates.
4. **Agentic Business Insights**: Queries databases to identify cargo bottlenecks, payment overdue indicators, and margin gains.
5. **Conversational Trade Assistant**: A natural language assistant delivering SSE word-by-word text streams, backed by database query tools.
