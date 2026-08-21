# E-Sanjivini Core REST API Specification

All frontend requests must route through the **API Gateway** running at:
`http://localhost:5000`

Every endpoint (except Authentication) requires a Bearer JWT Token in the headers:
`Authorization: Bearer <your_jwt_token>`

---

## 1. Authentication Service (`/api/auth`)

### POST `/api/auth/register`
Registers a new user (Patient, Doctor, or Hospital Admin).

* **Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "name": "Chanchal Sharma",
    "email": "patient@esanjivini.gov.in",
    "password": "password123",
    "confirmPassword": "password123",
    "age": 28,
    "mobileNumber": "9811223344",
    "role": "patient", // "patient" | "doctor" | "hospital"
    "hospitalName": "All India Institute of Medical Sciences (AIIMS)" // Required only if role is "hospital" or "doctor" to link facility
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-104928",
    "data": {
      "userId": "6a88905ba04021e3e8d3a1b6",
      "name": "Chanchal Sharma",
      "email": "patient@esanjivini.gov.in",
      "role": "patient",
      "status": "approved",
      "hospitalId": null
    }
  }
  ```

### POST `/api/auth/login`
Logs in a user and issues a JWT token. Dynamically resolves hospital link mappings for doctor and hospital roles.

* **Headers**: `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "email": "patient@esanjivini.gov.in",
    "password": "password123"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-155208",
    "data": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "user": {
        "userId": "6a88905ba04021e3e8d3a1b6",
        "name": "Chanchal Sharma",
        "email": "patient@esanjivini.gov.in",
        "role": "patient",
        "hospitalId": null // Populated if role is "hospital" or "doctor"
      }
    }
  }
  ```

---

## 2. Medical Triage & Intake Service (`/api/medical`)

### POST `/api/medical/intake`
Saves patient symptom survey intake details (from chat, voice, or photo).

* **Headers**: 
  * `Authorization: Bearer <patient_token>`
  * `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "symptoms": ["chills", "fever", "sweating"],
    "symptomDescription": "High fever starting yesterday night with heavy chills.",
    "medicalHistory": ["asthma"],
    "allergies": [],
    "symptomDurationDays": 1,
    "age": 28,
    "location": {
      "latitude": 28.6139,
      "longitude": 77.2090
    },
    "inputSources": ["chat"], // "chat" | "voice" | "photo"
    "language": "en",
    "photoUrl": "" // Optional multimodal uploaded rash/infection image url
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-891240",
    "data": {
      "_id": "6a88928394cc865bfe86514e",
      "userId": "6a88905ba04021e3e8d3a1b6",
      "requestId": "MED-2026-891240",
      "symptoms": ["chills", "fever", "sweating"],
      "symptomDescription": "High fever starting yesterday night with heavy chills.",
      "medicalHistory": ["asthma"],
      "allergies": [],
      "symptomDurationDays": 1,
      "age": 28,
      "location": {
        "type": "Point",
        "coordinates": [77.2090, 28.6139]
      },
      "inputSources": ["chat"],
      "language": "en",
      "timestamp": "2026-08-22T01:05:00.000Z"
    }
  }
  ```

### GET `/api/medical/history`
Retrieves past symptom intake records for the logged-in patient.

* **Headers**: `Authorization: Bearer <patient_token>`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-193859",
    "data": [
      {
        "_id": "6a88928394cc865bfe86514e",
        "requestId": "MED-2026-891240",
        "symptoms": ["chills", "fever", "sweating"],
        "timestamp": "2026-08-22T01:05:00.000Z"
      }
    ]
  }
  ```

### GET `/api/medical/intake/request/:requestId`
Fetches a specific symptom intake record by its human-readable Request ID.

* **Headers**: `Authorization: Bearer <auth_token>`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-302492",
    "data": {
      "_id": "6a88928394cc865bfe86514e",
      "requestId": "MED-2026-891240",
      "symptoms": ["chills", "fever", "sweating"],
      "age": 28,
      "location": { "type": "Point", "coordinates": [77.2090, 28.6139] }
    }
  }
  ```

---

## 3. Disease Prediction Service (`/api/prediction`)

### POST `/api/prediction/predict`
Queries the ML classifier model using the patient's symptom array to obtain diagnostic feedback.

* **Headers**:
  * `Authorization: Bearer <patient_token>`
  * `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "symptoms": ["chills", "fever", "sweating"],
    "previousSymptoms": [],
    "medicalHistory": ["asthma"],
    "allergies": [],
    "age": 28,
    "durationDays": 1,
    "photoUrl": ""
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-891240",
    "data": {
      "predictedDisease": {
        "name": "Malaria",
        "confidence": 0.88
      },
      "riskLevel": "MEDIUM",
      "modelVersion": "v1.0.2-fastapi"
    }
  }
  ```

---

## 4. Location & Directory Service (`/api/doctors`)

### GET `/api/doctors/hospitals`
Finds nearby hospitals sorted by geographical distance.

* **Headers**: `Authorization: Bearer <patient_token>`
* **Query Parameters**:
  * `latitude` (Required): Patient's current latitude coordinate.
  * `longitude` (Required): Patient's current longitude coordinate.
  * `maxDistanceKm` (Optional): Search radius in KM (defaults to 15).
* **URL Example**: `/api/doctors/hospitals?latitude=28.6139&longitude=77.2090&maxDistanceKm=10`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-443912",
    "data": [
      {
        "_id": "6a8881c7804268ef80a1f292",
        "name": "All India Institute of Medical Sciences (AIIMS)",
        "distance": 0.12, // in kilometers
        "specialties": ["Infectious Diseases", "Cardiology", "Pediatrics"],
        "contactInfo": {
          "phone": "+911126588500",
          "address": "Ansari Nagar, New Delhi"
        }
      }
    ]
  }
  ```

### GET `/api/doctors/doctors`
Lists all available doctors, showing their specialization, experience, and the hospital facility they work at.

* **Headers**: `Authorization: Bearer <patient_token>`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-904822",
    "data": [
      {
        "_id": "6a8881c7804268ef80a1f301",
        "name": "Dr. Ramesh Kumar",
        "specialization": "Infectious Diseases",
        "experienceYears": 15,
        "email": "ramesh.kumar@esanjivini.gov.in",
        "hospital": {
          "_id": "6a8881c7804268ef80a1f292",
          "name": "All India Institute of Medical Sciences (AIIMS)",
          "address": "Ansari Nagar, New Delhi"
        }
      }
    ]
  }
  ```

---

## 5. Outbreak Risk & Facility Alert Service (`/api/alerts`)

### POST `/api/alerts/calculate`
Queries the ML Geospatial Outbreak Risk Model to calculate safety levels and precautions for a user location.

* **Headers**:
  * `Authorization: Bearer <patient_token>`
  * `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "disease": "Malaria",
    "userLocation": {
      "latitude": 28.6110,
      "longitude": 77.2010
    }
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-781035",
    "data": {
      "zone": "red", // "red" | "yellow" | "green"
      "precautions": [
        "Use mosquito nets",
        "Apply insect repellent",
        "Wear long protective sleeves"
      ],
      "travelAdvisory": "High localized outbreak of Malaria. Avoid unnecessary travel to this sector."
    }
  }
  ```

### POST `/api/alerts/confirm-booking`
Saves an appointment booking, and pushes the triage details directly into the selected hospital's embedded alerts queue.

* **Headers**:
  * `Authorization: Bearer <patient_token>`
  * `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "hospitalName": "All India Institute of Medical Sciences (AIIMS)",
    "doctorEmail": "ramesh.kumar@esanjivini.gov.in",
    "appointmentDate": "2026-08-25T10:00:00.000Z",
    "predictedDisease": "Malaria",
    "riskLevel": "RED", // Automatically maps RED->HIGH, YELLOW->MEDIUM, GREEN->LOW
    "expectedVisitTime": "2026-08-25T10:30:00.000Z"
  }
  ```
* **Response (201 Created)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-904128",
    "data": {
      "appointmentId": "6a8893894cc865bfe86514f5",
      "alertId": "6a8893894cc865bfe86514f6",
      "status": "CONFIRMED",
      "message": "Healthcare facility has been alert-notified of your pre-arrival."
    }
  }
  ```

### GET `/api/alerts/hospital/my-alerts`
Fetches all active pre-arrival patient triage alerts. Employs embedded schemas inside the `Hospital` document for instant dashboard rendering.

* **Headers**: `Authorization: Bearer <hospital_admin_or_doctor_token>`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-904561",
    "data": [
      {
        "requestId": "MED-2026-904128",
        "patientId": "6a88905ba04021e3e8d3a1b6",
        "patientDetails": {
          "name": "Chanchal Sharma",
          "age": 28,
          "mobileNumber": "9811223344",
          "email": "patient@esanjivini.gov.in"
        },
        "patientLocation": {
          "type": "Point",
          "coordinates": [77.2090, 28.6139]
        },
        "predictedDisease": "Malaria",
        "riskLevel": "HIGH",
        "symptoms": ["chills", "fever", "sweating"],
        "medicalHistory": ["asthma"],
        "appointmentDate": "2026-08-25T10:00:00.000Z",
        "expectedVisitTime": "2026-08-25T10:30:00.000Z",
        "status": "sent" // "sent" | "acknowledged" | "discharged"
      }
    ]
  }
  ```

### POST `/api/alerts/hospital/alerts/request/:requestId/status`
Updates pre-arrival queue status for a specific patient alert.

* **Headers**:
  * `Authorization: Bearer <hospital_admin_or_doctor_token>`
  * `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "status": "acknowledged" // "acknowledged" | "discharged"
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-681940",
    "data": {
      "requestId": "MED-2026-904128",
      "status": "acknowledged",
      "updatedAt": "2026-08-22T01:30:00.000Z"
    }
  }
  ```

---

## 6. Smart Documentation Service (`/api/prescription` & `/api/emr`)

### POST `/api/prescription/generate`
Generates a structured medical prescription document from doctor's consultation speech transcript notes.

* **Headers**:
  * `Authorization: Bearer <doctor_token>`
  * `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "consultationTranscript": "Patient reported fever. I prescribe Paracetamol 500mg twice a day for 3 days."
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-905182",
    "data": {
      "_id": "6a889728394cc865bfe86515",
      "userId": "6a88905ba04021e3e8d3a1bf",
      "documentType": "prescription",
      "content": {
        "medications": [
          {
            "name": "Paracetamol",
            "dosage": "500mg",
            "frequency": "Twice daily",
            "duration": "3 days"
          }
        ],
        "lifestyleTips": ["Take complete physical rest."]
      }
    }
  }
  ```

### POST `/api/emr/generate`
Generates a structured SOAP (Subjective, Objective, Assessment, Plan) Electronic Medical Record (EMR) note from consultation speech transcripts.

* **Headers**:
  * `Authorization: Bearer <doctor_token>`
  * `Content-Type: application/json`
* **Request Body**:
  ```json
  {
    "consultationTranscript": "Patient has head congestion and fever for three days."
  }
  ```
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-905183",
    "data": {
      "_id": "6a889728394cc865bfe86516",
      "userId": "6a88905ba04021e3e8d3a1bf",
      "documentType": "emr",
      "content": {
        "chiefComplaint": "Head congestion and fever for three days",
        "historyOfPresentIllness": "Patient reported symptoms during natural speech consultation.",
        "structuredSymptomMap": {
          "fever": { "severity": "moderate", "duration": "3 days" }
        }
      }
    }
  }
  ```

### GET `/api/prescription`
Retrieves all generated prescriptions for the logged-in patient.

* **Headers**: `Authorization: Bearer <patient_token>`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-119384",
    "data": [
      {
        "_id": "6a889728394cc865bfe86515",
        "requestId": "MED-2026-905182",
        "documentType": "prescription",
        "content": { ... }
      }
    ]
  }
  ```

### GET `/api/emr`
Retrieves all generated SOAP EMR notes for the logged-in patient.

* **Headers**: `Authorization: Bearer <patient_token>`
* **Response (200 OK)**:
  ```json
  {
    "success": true,
    "requestId": "MED-2026-119385",
    "data": [
      {
        "_id": "6a889728394cc865bfe86516",
        "requestId": "MED-2026-905183",
        "documentType": "emr",
        "content": { ... }
      }
    ]
  }
  ```
