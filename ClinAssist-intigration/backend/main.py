from api.api_router import api_router
from dotenv import load_dotenv
from db.database import engine, Base

# Load env variables before importing services that use them
load_dotenv()

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import emr_router
from config import settings

app = FastAPI(
    title="Smart EMR & Diagnostic Assistant",
    description="Medical Entity Recognition & Structuring Engine using Gemini 1.5 Flash",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(emr_router)

# from models import User, Patient, Doctor, Appointment, Transcript, ExtractedEMR, ICDCode, ConsultationICD, TreatmentSuggestion


app.include_router(api_router)
@app.on_event("startup")
def startup():
    Base.metadata.create_all(bind=engine)

@app.get("/")
def read_root():
    return {
        "message": "Smart EMR & Diagnostic Assistant API",
        "version": "1.0.0",
        "endpoints": {
            "health": "/health",
            "extract": "/api/v1/extract-emr",
            "docs": "/docs"
        }
    }

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "gemini_configured": settings.is_configured
    }
