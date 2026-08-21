# Technical System Architecture — Health Screening Assistant

This document outlines the professional system architecture of the **Health Screening Assistant**, demonstrating the interaction between the patient input streams, the disease classification engines, the spatial outbreak tracking networks, and the healthcare facility registries.

---

## 1. System Architecture Diagram (Mermaid)

```mermaid
flowchart TD
  %% Style Definitions
  classDef userLayer fill:#dbeafe,stroke:#1e40af,stroke-width:2px;
  classDef aiLayer fill:#f3e8ff,stroke:#6b21a8,stroke-width:2px;
  classDef facilityLayer fill:#dcfce7,stroke:#166534,stroke-width:2px;
  classDef backendLayer fill:#ffedd5,stroke:#9a3412,stroke-width:2px;
  classDef dbLayer fill:#f3f4f6,stroke:#374151,stroke-width:2px;
  classDef redZone fill:#fee2e2,stroke:#991b1b,stroke-width:2px;
  classDef yellowZone fill:#fef9c3,stroke:#854d0e,stroke-width:2px;
  classDef greenZone fill:#dcfce7,stroke:#166534,stroke-width:2px;

  subgraph Layer1 ["1. USER / INPUT LAYER (Blue)"]
    Patient["👤 Patient / Citizen"]
    
    %% Input branches
    Patient -->|"Chat Conversation"| InputChat["💬 Chat Input"]
    Patient -->|"Voice Speech"| InputVoice["🎙️ Voice Input"]
    Patient -->|"Photo Upload"| InputPhoto["📸 Photo Upload"]
    
    InputChat & InputVoice & InputPhoto --> Intake["🧠 Multilingual AI Symptom Intake<br/>• Speech-to-Text (STT)<br/>• Language Understanding (NLU)<br/>• Medical Entity Normalization<br/>• Image Understanding"]
    
    Intake --> Profile["📋 Structured Patient Symptom Profile<br/>• Location coordinates<br/>• Normalised symptoms<br/>• Duration & Severity<br/>• Age / Demographics<br/>• Medical history & Allergies<br/>• Uploaded images"]
  end

  subgraph Layer2 ["2. AI DISEASE & RISK PREDICTION (Purple)"]
    Profile -->|"Structured Profile"| AIModel1["⚡ AI Model 1: Disease & Risk Engine<br/>• Symptom Feature Extraction<br/>• Disease Classification<br/>• Risk Classification<br/>• Confidence Scoring"]
    
    AIModel1 -->|"Predicted Disease + Risk + Confidence"| PredictionOutput["🎯 Prediction Payload"]
  end

  subgraph Layer3 ["3. HEALTHCARE RECOMMENDATION & BOOKING (Green)"]
    PredictionOutput -->|"Location + Disease + Risk"| RecEngine["🏥 Backend Recommendation Engine"]
    
    ABDM["🗂️ ABDM Health Facility Registry<br/>• Location coordinates<br/>• Specialties & Equipment<br/>• Available services"] <-->|"Query Directory"| RecEngine
    
    RecEngine -->|"Ranked Proximity Facilities"| DocRecommend["🩺 Recommended Facilities / Doctors"]
    
    DocRecommend -->|"Select Facility & Confirm"| BookingConfirm["📅 Confirm Appointment / Visit"]
    
    BookingConfirm --> AlertService["🔔 Healthcare Facility Alert Service"]
    
    AlertService -->|"Advance Notification (Pre-Arrival Info)"| HospitalDashboard["💻 Hospital / Doctor Dashboard"]
  end

  subgraph Layer4 ["4. GEOSPATIAL DISEASE RISK PIPELINE (Outbreaks)"]
    PredictionOutput -->|"Anonymized Case Data"| GeoPipeline["🌍 Population Health & Geospatial Intelligence"]
    
    GeoSpatialData["🗺️ Spatial/Environmental Data<br/>• Population density<br/>• Water/sanitation indicators<br/>• Open water bodies<br/>• Road accessibility"] --> GeoPipeline
    
    GeoPipeline -->|"Combined Aggregated Cases + GIS"| AIModel2["🛰️ AI Model 2: Geospatial Disease Risk Model<br/>• Symptom clusters<br/>• Outbreak hotspots<br/>• Proximity tracking"]
    
    AIModel2 -->|"Generated Risk Zones"| RiskZones{"Map Risk Zones"}
    
    RiskZones -->|"High Risk"| RedZone["🟥 RED ZONE<br/>• High outbreak activity<br/>• Mosquito vector alerts<br/>• Travel warning"]
    RiskZones -->|"Moderate Risk"| YellowZone["🟨 YELLOW ZONE<br/>• Localized cluster warnings<br/>• Sanitization recommendations"]
    RiskZones -->|"Low Risk"| GreenZone["🟩 GREEN ZONE<br/>• Normal activity<br/>• General hygiene alerts"]
  end

  subgraph Layer5 ["5. MAP & PUBLIC USER PORTAL"]
    RedZone & YellowZone & GreenZone --> MapAPI["🌐 Public Health Map API / Backend"]
    MapAPI --> PublicMapApp["📱 Mobile/Web 'Health Map'<br/>• User current position<br/>• Interactive risk overlay<br/>• Disease hotspots<br/>• Click zone: Risk -> Reason -> Precautions"]
    
    RiskZones --> TravelAdvisoryEngine["✈️ Rule-Based Travel Advisory Engine"]
    TravelAdvisoryEngine -->|"Destination Safety Analysis"| TravelAdvisory["📢 Travel Advisory Output<br/>• Safe to travel<br/>• Travel with precautions<br/>• Avoid unnecessary travel"]
    TravelAdvisory --> PublicMapApp
  end

  subgraph Layer6 ["6. API GATEWAY & INFRASTRUCTURE (Orange & Grey)"]
    Gateway["🛡️ API Gateway / Backend Server<br/>• Auth / JWT Verification Middleware<br/>• Request Tracing (x-request-id)<br/>• Microservice Proxy Layer"]
    
    %% Gateway connections
    Gateway -.->|"Forward Auth"| AuthDB[("🗄️ User Credentials Store")]
    Gateway -.->|"Log Intake"| ScreeningDB[("🗄️ Patient Screening DB")]
    Gateway -.->|"Query Directory"| FacilityDB[("🗄️ ABDM Directory DB")]
    Gateway -.->|"Fetch Zones"| SpatialDB[("🗄️ Geospatial GIS DB")]
    Gateway -.->|"Aggregate Cases"| CaseDB[("🗄️ Anonymized Aggregated Case DB")]
  end

  %% Apply CSS Classes
  class Patient,InputChat,InputVoice,InputPhoto,Intake,Profile userLayer;
  class AIModel1,PredictionOutput,AIModel2,GeoPipeline,PredictionOutput aiLayer;
  class RecEngine,DocRecommend,BookingConfirm,AlertService,HospitalDashboard,ABDM facilityLayer;
  class Gateway,RecEngine,TravelAdvisoryEngine,MapAPI backendLayer;
  class AuthDB,ScreeningDB,FacilityDB,SpatialDB,CaseDB dbLayer;
  class RedZone redZone;
  class YellowZone yellowZone;
  class GreenZone greenZone;
```

---

## 2. Key Architectural Integrity Principles

1. **Patient Data Privacy Boundary**:
   - Individual patient clinical profiles, uploaded images, and identities are locked behind the **API Gateway** inside the `Patient Screening Database` (access requires valid JWT authentication headers `x-user-id` and `x-user-role`).
   - Only **anonymized, aggregated patient coordinates** and confirmed diagnostic labels are forwarded to the `Population Health & Geospatial Intelligence` pipeline.
2. **AI Model Pipeline Separation**:
   - **AI Model 1 (Clinical)** is client-focused. It outputs classification logs directly into the screening audit dataset.
   - **AI Model 2 (Epidemiological)** is community-focused. It runs asynchronously over spatial databases and GIS overlays to update map layers.
3. **Registry Standardization**:
   - The directory lookup relies on ABDM schema definitions to ensure seamless interoperability with government registries and hospital directories.
