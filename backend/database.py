"""
TradeFlow Database Layer.

Supports dual engine mode:
- SQLite (aiosqlite): for local dev/testing, auto-creates tables on startup
- PostgreSQL (asyncpg): for production, uses Alembic migrations
"""

import logging

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.pool import StaticPool

from config import get_settings

logger = logging.getLogger(__name__)

settings = get_settings()

# ── Engine Configuration ──────────────────────────────────────────────
_engine_kwargs = {}

if settings.is_sqlite:
    _engine_kwargs.update(
        connect_args={"check_same_thread": False},
        poolclass=StaticPool,
    )
    logger.info("Database mode: SQLite (%s)", settings.effective_database_url)
else:
    _engine_kwargs.update(
        pool_size=20,
        max_overflow=10,
        pool_pre_ping=True,
    )
    logger.info("Database mode: PostgreSQL (%s)", settings.effective_database_url)

engine = create_async_engine(
    settings.effective_database_url,
    echo=False,
    **_engine_kwargs,
)

async_session_factory = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


# ── Dependency Injection ─────────────────────────────────────────────
async def get_db():
    """FastAPI dependency that yields a database session."""
    async with async_session_factory() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


# ── Initialization ───────────────────────────────────────────────────
async def init_db():
    """Initialize database: create tables for SQLite, verify connection for Postgres."""
    from models import Base  # noqa: F811

    if settings.is_sqlite:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("SQLite: All tables created successfully")
    else:
        # For Postgres, just verify the connection works
        async with engine.begin() as conn:
            await conn.execute(__import__("sqlalchemy").text("SELECT 1"))
        logger.info("PostgreSQL: Connection verified")


async def close_db():
    """Close database engine and connection pool."""
    await engine.dispose()
    logger.info("Database connections closed")
