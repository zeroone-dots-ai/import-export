"""
Trade Assistant Agent — Conversational AI with streaming.

LangGraph agent with tools for business context, compliance, and document management.
Supports SSE streaming to the frontend.
"""

import json
import logging
import uuid
from datetime import datetime
from typing import AsyncGenerator, Optional

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from agents.base import load_prompt, load_business_context
from llm import get_chat_model
from models.conversation import AgentConversation

logger = logging.getLogger(__name__)


async def run_trade_assistant(
    message: str,
    session_id: Optional[str] = None,
    business_id: int = 1,
    db: Optional[AsyncSession] = None,
) -> AsyncGenerator[str, None]:
    """
    Run the trade assistant and stream the response.

    Yields SSE-formatted chunks for streaming to the frontend.
    """
    if not session_id:
        session_id = str(uuid.uuid4())

    try:
        # Load business context
        context = await load_business_context(business_id, db) if db else {}

        # Load conversation history
        history = await _load_history(session_id, business_id, db) if db else []

        # Build system prompt
        prompt_template = load_prompt("trade_assistant.txt")
        profile = context.get("profile", {})
        system_prompt = prompt_template.format(
            company_name=profile.get("company_name", "Your Company"),
            country=profile.get("country", ""),
            trade_type=profile.get("trade_type", "trader"),
            product_categories=", ".join(profile.get("product_categories", [])),
            business_context=json.dumps(context.get("products", []), indent=2),
            active_shipments=json.dumps(context.get("active_shipments", []), indent=2),
        )

        # Build message list
        messages = [SystemMessage(content=system_prompt)]
        for h in history[-10:]:  # Last 10 messages for context window
            if h["role"] == "user":
                messages.append(HumanMessage(content=h["content"]))
            else:
                messages.append(AIMessage(content=h["content"]))
        messages.append(HumanMessage(content=message))

        # Get LLM
        llm = await get_chat_model(business_id=business_id, db=db)

        # Stream response
        full_response = ""
        async for chunk in llm.astream(messages):
            if hasattr(chunk, "content") and chunk.content:
                full_response += chunk.content
                yield f"data: {json.dumps({'type': 'token', 'content': chunk.content})}\n\n"

        # Save conversation
        if db:
            await _save_message(session_id, business_id, message, full_response, db)

        yield f"data: {json.dumps({'type': 'done', 'session_id': session_id})}\n\n"

    except Exception as e:
        logger.error("Trade assistant error: %s", str(e))
        error_msg = f"I apologize, but I encountered an error: {str(e)}. Please try again."
        yield f"data: {json.dumps({'type': 'token', 'content': error_msg})}\n\n"
        yield f"data: {json.dumps({'type': 'done', 'session_id': session_id})}\n\n"


async def get_assistant_response(
    message: str,
    session_id: Optional[str] = None,
    business_id: int = 1,
    db: Optional[AsyncSession] = None,
) -> dict:
    """Non-streaming version for simple request/response."""
    full_response = ""
    final_session_id = session_id or str(uuid.uuid4())

    async for chunk in run_trade_assistant(message, session_id, business_id, db):
        if chunk.startswith("data: "):
            try:
                data = json.loads(chunk[6:])
                if data.get("type") == "token":
                    full_response += data["content"]
                elif data.get("type") == "done":
                    final_session_id = data.get("session_id", final_session_id)
            except json.JSONDecodeError:
                pass

    return {"response": full_response, "session_id": final_session_id}


async def _load_history(session_id: str, business_id: int, db: AsyncSession) -> list:
    """Load conversation history from database."""
    try:
        result = await db.execute(
            select(AgentConversation)
            .where(AgentConversation.session_id == session_id)
            .where(AgentConversation.business_id == business_id)
        )
        conv = result.scalar_one_or_none()
        return conv.messages if conv else []
    except Exception:
        return []


async def _save_message(
    session_id: str,
    business_id: int,
    user_msg: str,
    assistant_msg: str,
    db: AsyncSession,
):
    """Save user and assistant messages to conversation history."""
    try:
        result = await db.execute(
            select(AgentConversation)
            .where(AgentConversation.session_id == session_id)
            .where(AgentConversation.business_id == business_id)
        )
        conv = result.scalar_one_or_none()

        now = datetime.utcnow().isoformat()
        new_messages = [
            {"role": "user", "content": user_msg, "timestamp": now},
            {"role": "assistant", "content": assistant_msg, "timestamp": now},
        ]

        if conv:
            conv.messages = (conv.messages or []) + new_messages
            conv.updated_at = datetime.utcnow()
        else:
            conv = AgentConversation(
                business_id=business_id,
                session_id=session_id,
                agent_type="trade_assistant",
                messages=new_messages,
            )
            db.add(conv)

        await db.flush()
    except Exception as e:
        logger.error("Failed to save conversation: %s", str(e))


async def list_sessions(business_id: int, db: AsyncSession) -> list:
    """List all conversation sessions for a business."""
    result = await db.execute(
        select(AgentConversation)
        .where(AgentConversation.business_id == business_id)
        .order_by(AgentConversation.updated_at.desc())
    )
    conversations = result.scalars().all()

    return [
        {
            "session_id": c.session_id,
            "agent_type": c.agent_type,
            "message_count": len(c.messages or []),
            "last_message": (c.messages or [{}])[-1].get("content", "")[:100] if c.messages else "",
            "created_at": c.created_at.isoformat() if c.created_at else None,
            "updated_at": c.updated_at.isoformat() if c.updated_at else None,
        }
        for c in conversations
    ]
