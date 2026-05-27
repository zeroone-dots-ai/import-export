"""BusinessProfile model."""

from datetime import datetime

from sqlalchemy import Column, DateTime, Float, Integer, String
from sqlalchemy.orm import relationship

from models.base import Base
from models.types import PortableArray


class BusinessProfile(Base):
    __tablename__ = "business_profiles"

    id = Column(Integer, primary_key=True, autoincrement=True)
    owner_name = Column(String(255), nullable=False)
    company_name = Column(String(255), nullable=False)
    country = Column(String(100), nullable=False)
    trade_type = Column(String(50), nullable=False)  # importer / exporter / both

    product_categories = Column(PortableArray, default=list)
    primary_trade_lanes = Column(PortableArray, default=list)  # ["IN->AE", "IN->DE"]

    preferred_incoterms = Column(String(50), default="FOB")
    currency = Column(String(10), default="USD")
    annual_volume_usd = Column(Float, default=0.0)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    products = relationship("Product", back_populates="business", lazy="selectin")
    counterparties = relationship("Counterparty", back_populates="business", lazy="selectin")
    shipments = relationship("Shipment", back_populates="business", lazy="selectin")
    documents = relationship("TradeDocument", back_populates="business", lazy="selectin")
    financial_entries = relationship("FinancialEntry", back_populates="business", lazy="selectin")
    compliance_alerts = relationship("ComplianceAlert", back_populates="business", lazy="selectin")
    conversations = relationship("AgentConversation", back_populates="business", lazy="selectin")

    def __repr__(self):
        return f"<BusinessProfile {self.company_name}>"
