from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any

class Symptom(BaseModel):
    name: str
    severity: Optional[str] = None
    duration: Optional[str] = None
    onset: Optional[str] = None
    status: Optional[str] = None

class VitalSign(BaseModel):
    value: Optional[float] = None
    unit: Optional[str] = None
    when_measured: Optional[str] = None
    status: Optional[str] = None

class BloodPressure(BaseModel):
    systolic: Optional[int] = None
    diastolic: Optional[int] = None
    when_measured: Optional[str] = None
    status: Optional[str] = None

class Vitals(BaseModel):
    temperature: Optional[VitalSign] = None
    blood_pressure: Optional[BloodPressure] = None
    heart_rate: Optional[VitalSign] = None
    respiratory_rate: Optional[VitalSign] = None
    oxygen_saturation: Optional[VitalSign] = None
    blood_sugar: Optional[VitalSign] = None

class Diagnosis(BaseModel):
    condition: str
    status: str
    mentioned_as: str

class Medication(BaseModel):
    name: str
    dosage: Optional[str] = None
    frequency: Optional[str] = None
    duration: Optional[str] = None
    indication: Optional[str] = None

class MedicalHistory(BaseModel):
    condition: str
    duration: Optional[str] = None

class Allergy(BaseModel):
    allergen: str
    type: Optional[str] = None
    reaction: Optional[str] = None

class ExtractionMetadata(BaseModel):
    fields_extracted: List[str]
    fields_missing: List[str]
    confidence: str

class StructuredEMR(BaseModel):
    symptoms: List[Symptom] = []
    duration_mapping: Dict[str, str] = {}
    vitals: Optional[Vitals] = None
    diagnosis: Optional[List[Diagnosis]] = None
    medications: List[Medication] = []
    past_medical_history: List[MedicalHistory] = []
    allergies: List[Allergy] = []
    negative_symptoms: List[str] = []
    extraction_metadata: Optional[ExtractionMetadata] = None

class TranscriptRequest(BaseModel):
    transcript: str = Field(..., description="Raw JSON transcript from doctor-patient consultation")
    
class EMRResponse(BaseModel):
    success: bool
    data: Optional[StructuredEMR] = None
    raw_response: Optional[str] = None
    error: Optional[str] = None
