from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from db.database import Base


class ExtractedEMR(Base):
    __tablename__ = "extracted_emr"

    id = Column(Integer, primary_key=True, index=True)
    transcript_id = Column(Integer, ForeignKey("transcripts.id"), unique=True, nullable=False)
    chief_complaint = Column(Text)
    history = Column(Text)
    examination = Column(Text)
    diagnosis_text = Column(Text)
    structured_json = Column(JSON, nullable=False)  # Stores the full extracted JSON
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    transcript = relationship("Transcript", back_populates="extracted_emr")
    consultation_icds = relationship("ConsultationICD", back_populates="extracted_emr")
