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
from sqlalchemy import inspect


def test_connection():
    """Test database connection"""
    try:
        with engine.connect() as connection:
            print("✅ Database connection successful!")
            return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return False


def create_tables():
    """Create all tables"""
    try:
        Base.metadata.create_all(bind=engine)
        print("✅ All tables created successfully!")
        return True
    except Exception as e:
        print(f"❌ Failed to create tables: {e}")
        return False


def list_tables():
    """List all tables in database"""
    try:
        inspector = inspect(engine)
        tables = inspector.get_table_names()
        print(f"\n📋 Tables in database ({len(tables)}):")
        for table in tables:
            print(f"  - {table}")
        return tables
    except Exception as e:
        print(f"❌ Failed to list tables: {e}")
        return []


if __name__ == "__main__":
    print("🔍 Testing Database Connection...\n")
    
    if test_connection():
        print("\n🏗️  Creating Tables...\n")
        if create_tables():
            list_tables()
    
    print("\n✨ Done!")
