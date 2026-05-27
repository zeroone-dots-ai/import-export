"""TradeDocument model."""

from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String
from sqlalchemy.orm import relationship

from models.base import Base
from models.types import PortableJSONB


class TradeDocument(Base):
    __tablename__ = "trade_documents"

    id = Column(Integer, primary_key=True, autoincrement=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=True)
    business_id = Column(Integer, ForeignKey("business_profiles.id"), nullable=False)

    # commercial_invoice / packing_list / bill_of_lading /
    # certificate_of_origin / lc_draft / customs_entry
    doc_type = Column(String(50), nullable=False)
    filename = Column(String(500), default="")
    file_path = Column(String(1000), default="")
    upload_date = Column(DateTime, default=datetime.utcnow)

    # AI-extracted structured fields
    extracted_data = Column(PortableJSONB, default=dict)

    # pending / validated / discrepancies_found
    validation_status = Column(String(50), default="pending")
    discrepancies = Column(PortableJSONB, default=list)

    # Relationships
    shipment = relationship("Shipment", back_populates="documents")
    business = relationship("BusinessProfile", back_populates="documents")

    def __repr__(self):
        return f"<TradeDocument {self.doc_type} ({self.filename})>"
