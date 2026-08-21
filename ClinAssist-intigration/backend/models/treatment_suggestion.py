from sqlalchemy import Column, Integer, Text, ForeignKey
from sqlalchemy.orm import relationship
from db.database import Base


class TreatmentSuggestion(Base):
    __tablename__ = "treatment_suggestions"

    id = Column(Integer, primary_key=True, index=True)
    icd_id = Column(Integer, ForeignKey("icd_codes.id"), nullable=False)
    advisory_text = Column(Text, nullable=False)

    # Relationships
    icd_code = relationship("ICDCode", back_populates="treatment_suggestions")
