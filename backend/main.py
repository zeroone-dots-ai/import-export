"""
TradeFlow Backend — FastAPI Application.

Supports dual database mode (SQLite/PostgreSQL) and dynamic LLM provider.
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import get_settings
from database import init_db, close_db

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifecycle."""
    # Startup
    logger.info("Starting TradeFlow Backend...")
    logger.info("DB Mode: %s", settings.db_mode)
    logger.info("LLM Provider: %s", settings.llm_provider)
    await init_db()
    logger.info("Database initialized")
    yield
    # Shutdown
    await close_db()
    logger.info("TradeFlow Backend shut down")


app = FastAPI(
    title="TradeFlow API",
    description="AI-Powered Import/Export Business Platform",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Health Check ─────────────────────────────────────────────
@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {
        "status": "healthy",
        "db_mode": settings.db_mode,
        "llm_provider": settings.llm_provider,
    }


# ── Register API Routers ────────────────────────────────────
from api.business import router as business_router
from api.products import router as products_router
from api.shipments import router as shipments_router
from api.documents import router as documents_router
from api.finance import router as finance_router
from api.insights import router as insights_router
from api.assistant import router as assistant_router

app.include_router(business_router, prefix="/api/business", tags=["Business"])
app.include_router(products_router, prefix="/api/products", tags=["Products"])
app.include_router(shipments_router, prefix="/api/shipments", tags=["Shipments"])
app.include_router(documents_router, prefix="/api/documents", tags=["Documents"])
app.include_router(finance_router, prefix="/api/finance", tags=["Finance"])
app.include_router(insights_router, prefix="/api/insights", tags=["Insights"])
app.include_router(assistant_router, prefix="/api/assistant", tags=["Assistant"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
