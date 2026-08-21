from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from db.database import Base


class Transcript(Base):
    __tablename__ = "transcripts"

    id = Column(Integer, primary_key=True, index=True)
    appointment_id = Column(Integer, ForeignKey("appointments.id"), nullable=True)
    request_id = Column(String, nullable=True)
    raw_text = Column(Text)
    audio_file_path = Column(String, nullable=True)
    is_patient_screening = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    appointment = relationship("Appointment", back_populates="transcripts")
    extracted_emr = relationship("ExtractedEMR", back_populates="transcript", uselist=False)
