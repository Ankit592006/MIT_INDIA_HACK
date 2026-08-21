from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict

class TranscriptRequest(BaseModel):
    transcript: str

class StructuredEMR(BaseModel):
    patient_info: Optional[Dict[str, Any]] = None
    chief_complaint: Optional[str] = None
    history_of_present_illness: Optional[str] = None
    past_medical_history: Optional[List[Any]] = None
    medications: Optional[List[Any]] = None
    allergies: Optional[List[Any]] = None
    vitals: Optional[Dict[str, Any]] = None
    physical_exam: Optional[Dict[str, Any]] = None
    assessment: Optional[List[Any]] = None
    plan: Optional[List[Any]] = None
    icd_10_codes: Optional[List[Any]] = None

class EMRResponse(BaseModel):
    success: bool
    data: Optional[StructuredEMR] = None
    raw_response: Optional[str] = None
    error: Optional[str] = None
