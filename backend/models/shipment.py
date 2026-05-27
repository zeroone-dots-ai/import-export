"""Shipment model."""

from datetime import datetime

from sqlalchemy import Column, Date, DateTime, Float, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from models.base import Base


class Shipment(Base):
    __tablename__ = "shipments"

    id = Column(Integer, primary_key=True, autoincrement=True)
    business_id = Column(Integer, ForeignKey("business_profiles.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=True)
    counterparty_id = Column(Integer, ForeignKey("counterparties.id"), nullable=True)

    reference_no = Column(String(100), unique=True, nullable=False)
    type = Column(String(20), nullable=False)  # import / export
    incoterm = Column(String(20), default="FOB")

    origin_country = Column(String(100), nullable=False)
    destination_country = Column(String(100), nullable=False)

    # Status: draft / booked / in_transit / customs / delivered
    status = Column(String(50), default="draft")

    quantity = Column(Float, default=0.0)
    unit_price = Column(Float, default=0.0)
    total_value = Column(Float, default=0.0)
    currency = Column(String(10), default="USD")

    departure_date = Column(Date, nullable=True)
    eta = Column(Date, nullable=True)
    actual_delivery = Column(Date, nullable=True)

    freight_cost = Column(Float, default=0.0)
    duty_amount = Column(Float, default=0.0)
    insurance_cost = Column(Float, default=0.0)

    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    business = relationship("BusinessProfile", back_populates="shipments")
    product = relationship("Product", back_populates="shipments")
    counterparty = relationship("Counterparty", back_populates="shipments")
    documents = relationship("TradeDocument", back_populates="shipment", lazy="selectin")
    financial_entries = relationship("FinancialEntry", back_populates="shipment", lazy="selectin")

    def __repr__(self):
        return f"<Shipment {self.reference_no} ({self.status})>"
