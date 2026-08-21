from db.database import engine, Base
from models import (
    User,
    Patient,
    Doctor,
    Appointment,
    Transcript,
    ExtractedEMR,
    ICDCode,
    ConsultationICD,
    TreatmentSuggestion,
)


def init_database():
    """Create all tables in the database"""
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")


if __name__ == "__main__":
    init_database()
