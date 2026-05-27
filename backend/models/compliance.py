"""ComplianceAlert model."""

from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from models.base import Base
from models.types import PortableArray


class ComplianceAlert(Base):
    __tablename__ = "compliance_alerts"

    id = Column(Integer, primary_key=True, autoincrement=True)
    business_id = Column(Integer, ForeignKey("business_profiles.id"), nullable=False)

    alert_type = Column(String(100), nullable=False)
    severity = Column(String(20), nullable=False)  # info / warning / critical
    title = Column(String(500), nullable=False)
    description = Column(Text, default="")

    affected_products = Column(PortableArray, default=list)
    affected_countries = Column(PortableArray, default=list)

    action_required = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    acknowledged = Column(Boolean, default=False)

    # Relationships
    business = relationship("BusinessProfile", back_populates="compliance_alerts")

    def __repr__(self):
        return f"<ComplianceAlert [{self.severity}] {self.title}>"
