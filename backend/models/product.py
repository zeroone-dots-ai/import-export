"""Product model."""

from sqlalchemy import Boolean, Column, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from models.base import Base


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, autoincrement=True)
    business_id = Column(Integer, ForeignKey("business_profiles.id"), nullable=False)

    name = Column(String(255), nullable=False)
    description = Column(Text, default="")
    hs_code = Column(String(20), default="")
    hs_code_confidence = Column(Float, default=0.0)
    origin_country = Column(String(100), default="")
    unit = Column(String(50), default="kg")
    avg_unit_cost = Column(Float, default=0.0)
    notes = Column(Text, default="")
    ai_classified = Column(Boolean, default=False)

    # Relationships
    business = relationship("BusinessProfile", back_populates="products")
    shipments = relationship("Shipment", back_populates="product", lazy="selectin")

    def __repr__(self):
        return f"<Product {self.name} ({self.hs_code})>"
