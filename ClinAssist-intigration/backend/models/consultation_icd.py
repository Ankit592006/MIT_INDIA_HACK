from sqlalchemy import Column, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship
from db.database import Base


class ConsultationICD(Base):
    __tablename__ = "consultation_icd"

    id = Column(Integer, primary_key=True, index=True)
    extracted_emr_id = Column(Integer, ForeignKey("extracted_emr.id"), nullable=False)
    icd_id = Column(Integer, ForeignKey("icd_codes.id"), nullable=False)
    confidence_score = Column(Float)

    # Relationships
    extracted_emr = relationship("ExtractedEMR", back_populates="consultation_icds")
    icd_code = relationship("ICDCode", back_populates="consultation_icds")
