from sqlalchemy import Column, Integer, String, Text
from sqlalchemy.orm import relationship
from db.database import Base


class ICDCode(Base):
    __tablename__ = "icd_codes"

    id = Column(Integer, primary_key=True, index=True)
    code = Column(String, unique=True, nullable=False, index=True)  # e.g., B34.9
    disease_name = Column(String, nullable=False)
    description = Column(Text)

    # Relationships
    consultation_icds = relationship("ConsultationICD", back_populates="icd_code")
    treatment_suggestions = relationship("TreatmentSuggestion", back_populates="icd_code")
