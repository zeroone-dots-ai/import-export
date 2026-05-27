"""Counterparty model."""

from sqlalchemy import Column, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from models.base import Base


class Counterparty(Base):
    __tablename__ = "counterparties"

    id = Column(Integer, primary_key=True, autoincrement=True)
    business_id = Column(Integer, ForeignKey("business_profiles.id"), nullable=False)

    name = Column(String(255), nullable=False)
    type = Column(String(50), nullable=False)  # supplier / buyer / forwarder
    country = Column(String(100), default="")
    contact_email = Column(String(255), default="")
    payment_terms = Column(String(100), default="")
    reliability_score = Column(Float, default=0.0)
    compliance_status = Column(String(50), default="pending")  # clear / flagged / pending

    # Relationships
    business = relationship("BusinessProfile", back_populates="counterparties")
    shipments = relationship("Shipment", back_populates="counterparty", lazy="selectin")

    def __repr__(self):
        return f"<Counterparty {self.name} ({self.type})>"
