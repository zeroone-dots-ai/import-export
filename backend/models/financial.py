"""FinancialEntry model."""

from datetime import datetime

from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from models.base import Base


class FinancialEntry(Base):
    __tablename__ = "financial_entries"

    id = Column(Integer, primary_key=True, autoincrement=True)
    business_id = Column(Integer, ForeignKey("business_profiles.id"), nullable=False)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=True)

    # receivable / payable / freight / duty / other
    entry_type = Column(String(50), nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String(10), default="USD")

    due_date = Column(Date, nullable=True)
    paid_date = Column(Date, nullable=True)

    # pending / paid / overdue
    status = Column(String(50), default="pending")

    counterparty_name = Column(String(255), default="")
    description = Column(String(500), default="")

    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    business = relationship("BusinessProfile", back_populates="financial_entries")
    shipment = relationship("Shipment", back_populates="financial_entries")

    def __repr__(self):
        return f"<FinancialEntry {self.entry_type} {self.amount} {self.currency}>"
