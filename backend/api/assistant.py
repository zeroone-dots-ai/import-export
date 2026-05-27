"""Trade Assistant API routes — streaming SSE chat."""

from fastapi import APIRouter, Depends, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from typing import Optional

from database import get_db
from agents.trade_assistant import run_trade_assistant, get_assistant_response, list_sessions

router = APIRouter()
DEMO_BUSINESS_ID = 1


class ChatRequest(BaseModel):
    message: str
    session_id: Optional[str] = None


@router.post("/chat")
async def chat(req: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Send a message and get streaming SSE response."""
    return StreamingResponse(
        run_trade_assistant(
            message=req.message,
            session_id=req.session_id,
            business_id=DEMO_BUSINESS_ID,
            db=db,
        ),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/chat/sync")
async def chat_sync(req: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Non-streaming chat endpoint (for testing)."""
    result = await get_assistant_response(
        message=req.message,
        session_id=req.session_id,
        business_id=DEMO_BUSINESS_ID,
        db=db,
    )
    return result


@router.get("/sessions")
async def get_sessions(db: AsyncSession = Depends(get_db)):
    """List all conversation sessions."""
    sessions = await list_sessions(business_id=DEMO_BUSINESS_ID, db=db)
    return {"sessions": sessions}
