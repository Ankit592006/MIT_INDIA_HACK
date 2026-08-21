import warnings
warnings.filterwarnings("ignore", category=UserWarning)

import os
import joblib
import numpy as np
from typing import Optional
from scipy.sparse import hstack
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

app = FastAPI(title="clinAssist Unified ML Services", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==============================================================================
# 1. LOAD BOTH MODEL ARTIFACTS
# ==============================================================================
# Helper to resolve file paths whether in root or symptoms subfolder
def get_path(filename: str) -> str:
    if os.path.exists(filename):
        return filename
    alt_path = os.path.join("symptoms", filename)
    if os.path.exists(alt_path):
        return alt_path
    return filename

# Load Disease Prediction Model Bundle
try:
    disease_bundle = joblib.load(get_path("clinassist_disease_model.joblib"))
    vectorizer = disease_bundle["vectorizer"]
    disease_model = disease_bundle["disease_model"]
    risk_model = disease_bundle["risk_model"]
    DISEASE_MODEL_VERSION = disease_bundle.get("modelVersion", "v1.0.2")
    print("✓ Loaded clinassist_disease_model.joblib successfully")
except Exception as e:
    print("⚠ Error loading disease model:", e)
    disease_model = None

# Load Geospatial Model Bundle
try:
    geo_bundle = joblib.load(get_path("baramati_geospatial_model.joblib"))
    geo_model = geo_bundle["model"]
    HAZARDS_DB = geo_bundle["hazards_db"]
    DISEASE_ENCODER = geo_bundle["disease_encoder"]
    print("✓ Loaded baramati_geospatial_model.joblib successfully")
except Exception as e:
    print("⚠ Error loading geospatial model:", e)
    geo_model = None

def haversine(lat1, lon1, lat2, lon2):
    R = 6371.0
    dlat = np.radians(lat2 - lat1)
    dlon = np.radians(lon2 - lon1)
    a = np.sin(dlat / 2.0)**2 + np.cos(np.radians(lat1)) * np.cos(np.radians(lat2)) * np.sin(dlon / 2.0)**2
    return float(2 * R * np.arcsin(np.sqrt(a)))

# ==============================================================================
# 2. SCHEMAS: MODEL 1 (DISEASE & RISK PREDICTION)
# ==============================================================================
class PredictInput(BaseModel):
    requestId: str = Field(..., json_schema_extra={"example": "MED-2026-X89F"})
    userId: str = Field(..., json_schema_extra={"example": "65d8a9e7f80a42b1008d7c2a"})
    symptoms: list[str] = Field(..., json_schema_extra={"example": ["fever", "chills", "sweating", "headache"]})
    previousSymptoms: Optional[list[str]] = Field(default=[], json_schema_extra={"example": ["mild headache"]})
    medicalHistory: Optional[list[str]] = Field(default=[], json_schema_extra={"example": ["hypertension"]})
    allergies: Optional[list[str]] = Field(default=[], json_schema_extra={"example": ["penicillin"]})
    age: float = Field(..., json_schema_extra={"example": 28})
    durationDays: float = Field(..., json_schema_extra={"example": 5})
    photoUrl: Optional[str] = Field(default=None, json_schema_extra={"example": "https://storage.googleapis.com/e-sanjivini-assets/rash-photo.jpg"})

class PredictedDisease(BaseModel):
    name: str = Field(..., json_schema_extra={"example": "Malaria"})
    confidence: float = Field(..., json_schema_extra={"example": 0.89})

class PredictOutput(BaseModel):
    requestId: str = Field(..., json_schema_extra={"example": "MED-2026-X89F"})
    predictedDisease: PredictedDisease
    riskLevel: str = Field(..., json_schema_extra={"example": "MEDIUM"})
    modelVersion: str = Field(..., json_schema_extra={"example": "v1.0.2"})

# ==============================================================================
# 3. SCHEMAS: MODEL 2 (GEOSPATIAL OUTBREAK RISK)
# ==============================================================================
class UserLocation(BaseModel):
    latitude: float = Field(..., json_schema_extra={"example": 18.1510})
    longitude: float = Field(..., json_schema_extra={"example": 74.5820})

class GeospatialInput(BaseModel):
    disease: str = Field(..., json_schema_extra={"example": "Malaria"})
    userLocation: UserLocation

class CenterCoordinates(BaseModel):
    latitude: float = Field(..., json_schema_extra={"example": 18.1480})
    longitude: float = Field(..., json_schema_extra={"example": 74.5810})

class ZoneDetails(BaseModel):
    center: CenterCoordinates
    radiusKm: float = Field(..., json_schema_extra={"example": 2.5})

class GeospatialOutput(BaseModel):
    disease: str = Field(..., json_schema_extra={"example": "Malaria"})
    userZone: str = Field(..., json_schema_extra={"example": "red"})
    zoneDetails: ZoneDetails
    precautions: list[str]

# ==============================================================================
# 4. ENDPOINT 1: POST /predict (DISEASE PREDICTION)
# ==============================================================================
@app.post("/predict", response_model=PredictOutput)
def predict_disease(payload: PredictInput):
    symptoms_text = " ".join(payload.symptoms).lower()
    prev_symptoms_text = " ".join(payload.previousSymptoms or []).lower()
    history_text = " ".join([f"history {m}" for m in (payload.medicalHistory or [])]).lower()
    allergies_text = " ".join([f"allergy {a}" for a in (payload.allergies or [])]).lower()
    
    clinical_text = f"{symptoms_text} {prev_symptoms_text} {history_text} {allergies_text}".strip()
    
    vec_text = vectorizer.transform([clinical_text])
    vec_num = np.array([[payload.age, payload.durationDays]])
    features = hstack([vec_text, vec_num])
    
    probabilities = disease_model.predict_proba(features)[0]
    top_idx = int(np.argmax(probabilities))
    disease_name = str(disease_model.classes_[top_idx])
    confidence = float(probabilities[top_idx])
    
    if payload.photoUrl and any(k in clinical_text for k in ["rash", "skin", "itching", "spot", "acne", "psoriasis"]):
        if any(d in disease_name.lower() for d in ["acne", "fungal", "psoriasis", "allergy", "dermatitis"]):
            confidence = min(0.96, confidence + 0.10)
            
    risk_level = str(risk_model.predict(features)[0])
    
    return PredictOutput(
        requestId=payload.requestId,
        predictedDisease=PredictedDisease(
            name=disease_name,
            confidence=round(confidence, 2)
        ),
        riskLevel=risk_level,
        modelVersion=DISEASE_MODEL_VERSION
    )

# ==============================================================================
# 5. ENDPOINT 2: POST /api/map/zones/calculate (GEOSPATIAL RISK)
# ==============================================================================
@app.post("/api/map/zones/calculate", response_model=GeospatialOutput)
def calculate_geo_zone(payload: GeospatialInput):
    if geo_model is None:
        return GeospatialOutput(
            disease=payload.disease,
            userZone="green",
            zoneDetails=ZoneDetails(center=CenterCoordinates(latitude=18.1510, longitude=74.5820), radiusKm=3.0),
            precautions=["Geospatial model fallback active."]
        )
        
    u_lat = payload.userLocation.latitude
    u_lon = payload.userLocation.longitude
    disease_str = payload.disease.strip().lower()
    
    disease_code = DISEASE_ENCODER.get(disease_str, 0)
    d_sewage = haversine(u_lat, u_lon, 18.1480, 74.5810)
    d_dump = haversine(u_lat, u_lon, 18.1720, 74.5940)
    d_canal = haversine(u_lat, u_lon, 18.1280, 74.5380)
    d_urban = haversine(u_lat, u_lon, 18.1510, 74.5820)
    
    inferred_lulc = 1 if d_urban < 2.0 else (0 if (d_sewage < 1.0 or d_canal < 1.0) else 2)
    nearest_hazard = min(HAZARDS_DB, key=lambda h: haversine(u_lat, u_lon, h["lat"], h["lon"]))
    
    features = np.array([[u_lat, u_lon, disease_code, d_sewage, d_dump, d_canal, d_urban, inferred_lulc]])
    pred_idx = int(geo_model.predict(features)[0])
    zone_names = {0: "green", 1: "yellow", 2: "red"}
    predicted_zone = zone_names[pred_idx]
    
    precautions = [
        "Use mosquito nets",
        "Apply insect repellent",
        "Wear long protective sleeves"
    ] if predicted_zone == "red" else ["Maintain standard personal hygiene"]
    
    return GeospatialOutput(
        disease=payload.disease,
        userZone=predicted_zone,
        zoneDetails=ZoneDetails(
            center=CenterCoordinates(latitude=nearest_hazard["lat"], longitude=nearest_hazard["lon"]),
            radiusKm=float(nearest_hazard["critical_radius_km"])
        ),
        precautions=precautions
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)