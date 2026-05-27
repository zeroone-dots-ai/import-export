"""AgentConversation model."""

from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from models.base import Base
from models.types import PortableJSONB


class AgentConversation(Base):
    __tablename__ = "agent_conversations"

    id = Column(Integer, primary_key=True, autoincrement=True)
    business_id = Column(Integer, ForeignKey("business_profiles.id"), nullable=False)

    session_id = Column(String(100), nullable=False, index=True)
    agent_type = Column(String(50), default="trade_assistant")

    # Array of {role, content, timestamp}
    messages = Column(PortableJSONB, default=list)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    business = relationship("BusinessProfile", back_populates="conversations")

    def __repr__(self):
        return f"<AgentConversation {self.session_id}>"
