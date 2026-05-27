"""LLMConfig model for per-business LLM provider overrides (BYOK)."""

from sqlalchemy import Column, Float, ForeignKey, Integer, String

from models.base import Base


class LLMConfig(Base):
    __tablename__ = "llm_configs"

    id = Column(Integer, primary_key=True, autoincrement=True)
    business_id = Column(Integer, ForeignKey("business_profiles.id"), nullable=False, unique=True)

    provider = Column(String(50), nullable=False)  # anthropic / openai / google / ollama
    model = Column(String(100), nullable=False)
    api_key = Column(String(500), nullable=False)  # TODO: encrypt at rest
    base_url = Column(String(500), default="")
    temperature = Column(Float, default=0.3)

    def __repr__(self):
        return f"<LLMConfig business={self.business_id} provider={self.provider}>"
