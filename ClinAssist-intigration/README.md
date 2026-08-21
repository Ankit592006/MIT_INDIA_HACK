<div align="center">

<img src="public/LOGO.png" alt="ClinAssist Logo" width="180" />

# ClinAssist

### Voice-First AI-Powered EMR & Diagnostic Assistant

A smart clinical platform that listens to doctor-patient conversations and automatically generates structured medical records, diagnosis codes, and patient-friendly reports — in seconds.

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.109-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![Firebase](https://img.shields.io/badge/Firebase-12.9-FFCA28?logo=firebase)](https://firebase.google.com/)
[![Gemini](https://img.shields.io/badge/Gemini_1.5_Flash-AI-4285F4?logo=google)](https://ai.google.dev/)
[![FHIR](https://img.shields.io/badge/FHIR-R4-E44D26)](https://hl7.org/fhir/)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)](https://www.typescriptlang.org/)

**Cavista Hackathon — Category B (Themes)**

</div>

---

## The Problem

Clinicians spend **35% of their workday** on documentation — nearly twice as much time on paperwork as on direct patient care. This leads to burnout, reduced patient attention, coding errors across 72,000+ ICD-10 codes, and gaps in follow-up care. ClinAssist automates this entire pipeline starting from the conversation itself.

## How It Works

```
Doctor speaks naturally during consultation
       ↓
Voice captured in real-time (Web Speech API / AWS Transcribe)
       ↓
Transcript → Google Gemini 1.5 Flash (zero-hallucination extraction)
       ↓
Structured EMR: symptoms, vitals, diagnoses, ICD-10 codes, medications
       ↓
  ┌── Doctor Report (SOAP note, ICD codes, lab orders, risk flags)
  ├── Patient Report (plain-language summary, medication guide, lifestyle tips)
  ├── Firestore (patient sees report instantly)
  ├── FHIR R4 Sync (external EMR systems)
  └── Prescription Calendar → Dose Tracking → Follow-up Email
```

## Key Features

| Feature                    | Description                                                                                    |
| -------------------------- | ---------------------------------------------------------------------------------------------- |
| **Voice-First Dictation**  | Real-time transcription — doctors speak naturally, never type                                  |
| **AI Clinical Extraction** | Zero-hallucination NLP: symptoms, vitals, diagnoses, medications, allergies, negation handling |
| **Dual Report Generation** | One conversation → SOAP note for doctor + layman summary for patient                           |
| **ICD-10 Auto-Mapping**    | 20+ curated codes with treatments, dosages, lab orders, and differentials                      |
| **FHIR R4 EMR Sync**       | Atomic transaction bundles (Patient + Encounter + Condition) to external EMRs                  |
| **Health Companion AI**    | 24/7 chatbot — explains medical terms, personalized health tips, persistent sessions           |
| **Telehealth Video Calls** | WebRTC peer-to-peer with Firestore-based signaling (no extra server)                           |
| **AI Voice Agent**         | Twilio + Ultravox outbound calls for automated patient follow-ups                              |
| **Prescription Calendar**  | Visual dose tracking with adherence analytics                                                  |
| **Closed-Loop Follow-up**  | Auto-email on treatment completion with self-assessment CTAs                                   |
| **Audit Logging**          | HIPAA-style compliance trail (8 categories, 4 severity levels)                                 |
| **Role-Based Portals**     | Dedicated dashboards for Patient, Doctor, and Admin                                            |

## Tech Stack

| Layer        | Technologies                                                                       |
| ------------ | ---------------------------------------------------------------------------------- |
| **Frontend** | Next.js 16, React 19, TypeScript (strict), Tailwind CSS 4, Framer Motion, Recharts |
| **Backend**  | FastAPI, PostgreSQL, SQLAlchemy, Pydantic 2, Uvicorn                               |
| **AI / ML**  | Google Gemini 1.5 Flash, Web Speech API, AWS Transcribe, Ultravox AI               |
| **Cloud**    | Firebase (Auth + Firestore + Storage), AWS S3, Resend, Twilio                      |
| **Interop**  | FHIR R4 (HAPI Server), ICD-10-CM local database                                    |

## Project Structure

```
├── src/                        # Next.js Frontend
│   ├── app/                    # App Router — role-based pages
│   │   ├── (public)/           #   Landing, login, register
│   │   ├── doctor/             #   Doctor portal (consultation room, patients, prescriptions)
│   │   ├── patient/            #   Patient portal (dashboard, records, companion AI)
│   │   ├── admin/              #   Admin portal (users, audit, settings)
│   │   ├── telehealth/         #   WebRTC video consultations
│   │   └── api/                #   API routes (EMR extraction, ICD lookup, FHIR sync, calls)
│   ├── components/             # Shared & role-specific UI components
│   ├── context/                # AuthContext (Firebase)
│   ├── hooks/                  # Custom hooks (doctors, patients, prescriptions, WebRTC)
│   ├── lib/                    # Core utilities (Firebase, FHIR, audit, voice agent, ICD-10 DB)
│   └── types/                  # TypeScript type definitions
│
├── backend/                    # FastAPI Backend
│   ├── api/                    # REST endpoints (transcribe, health companion, EMR extract)
│   ├── services/               # Gemini service, AWS service, Health Companion service
│   ├── models/                 # SQLAlchemy models (patient, doctor, appointment, ICD, etc.)
│   ├── schemas/                # Pydantic request/response schemas
│   ├── db/                     # Database setup & initialization
│   ├── prompts.py              # 400-line zero-hallucination system prompt
│   └── main.py                 # FastAPI entry point
│
├── docs/                       # Documentation
│   ├── ClinAssist_Project_Documentation.md   # Full project documentation
│   ├── ClinAssist_Summary.md                 # Executive summary
│   ├── architecture.md                       # System architecture
│   └── ...
│
└── public/                     # Static assets (logo, illustrations)
```

## Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.8+
- **PostgreSQL** (for backend)
- API keys: Google Gemini, Firebase, AWS (S3 + Transcribe), Twilio, Resend

### Frontend

```bash
# Install dependencies
npm install

# Create .env.local with Firebase + API keys (see .env.example)

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Backend

```bash
cd backend

# Install dependencies
pip install -r requirements.txt

# Create .env with GEMINI_API_KEY, AWS credentials, DB URL

# Start server
python run.py
```

API available at [http://localhost:8000](http://localhost:8000) — interactive docs at `/docs`

## API Endpoints

### FastAPI Backend (Port 8000)

| Endpoint                             | Method | Purpose                                                    |
| ------------------------------------ | ------ | ---------------------------------------------------------- |
| `/api/transcribe/`                   | POST   | Audio → S3 → AWS Transcribe → speaker-diarized text        |
| `/api/transcribe_insights/`          | POST   | Transcript → Gemini → symptom/disease extraction           |
| `/api/health-companion/chat`         | POST   | Patient chatbot (persistent sessions)                      |
| `/api/health-companion/daily-tip`    | POST   | Personalized daily health tip                              |
| `/api/health-companion/explain-term` | POST   | Medical term → simple explanation                          |
| `/emr/extract`                       | POST   | Full clinical NLP extraction (transcript → structured EMR) |

### Next.js API Routes (Port 3000)

| Route                        | Purpose                                           |
| ---------------------------- | ------------------------------------------------- |
| `/api/extract-emr`           | Dual report generation (Doctor + Patient reports) |
| `/api/icd-lookup`            | ICD-10 code lookup from local database            |
| `/api/treatment-suggestions` | Treatment recommendations by ICD code             |
| `/api/fhir-sync`             | Push consultation to FHIR R4 server               |
| `/api/call`                  | Initiate Twilio + Ultravox outbound call          |

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                 Next.js 16 Frontend                  │
│      Patient Portal │ Doctor Portal │ Admin Portal   │
└───────────┬─────────────────┬───────────────────────┘
            │                 │
   ┌────────▼───────┐  ┌─────▼────────┐  ┌────────────────┐
   │  Next.js API   │  │   FastAPI    │  │    Firebase     │
   │  Routes        │  │   Backend   │  │  Auth+Firestore │
   │  (EMR, FHIR,   │  │  (Transcribe,│  │  +Storage       │
   │   ICD, Calls)  │  │  Companion) │  └────────────────┘
   └───────┬────────┘  └──────┬──────┘
           │                  │
   ┌───────▼────────┐  ┌─────▼──────┐   ┌───────────────┐
   │ Google Gemini  │  │  AWS S3 +  │   │  HAPI FHIR    │
   │ 1.5 Flash      │  │ Transcribe │   │  Server (R4)  │
   └────────────────┘  └────────────┘   └───────────────┘
   ┌────────────────┐  ┌────────────┐
   │ Twilio +       │  │  Resend    │
   │ Ultravox AI    │  │  Email     │
   └────────────────┘  └────────────┘
```

## License

Built for the **Cavista Hackathon — Category B (Themes)**

---

<div align="center">

_From conversations to clinical intelligence_

</div>
