## Project: CAVISTA - Smart EMR & Diagnostic Assistant

### Role-Based Architecture & Routing Structure

The application features role-based layout wrappers with modular sidebars and navbars.

#### 1. Public Routes (Public Layout)
- `/` (Landing Page): Hero section, value proposition (Voice-to-text EMR), feature highlights, and Call-to-Action buttons.
- `/login` & `/register`: Standard authentication forms with role selection (Patient/Doctor).

#### 2. Patient Dashboard (Patient Layout with Sidebar)
- `/patient/profile`: Profile & Settings, including a prominent Language Toggle component.
- `/patient/appointments`: Upcoming and past appointments list.
- `/patient/records`: "My Health Records" displaying downloadable Reports and a visual tracker for Vitals.
- `/patient/care-plan`: "Actionable Care Plan" view. Clean, jargon-free UI displaying the meeting summary and a structured list of prescribed medications.

#### 3. Doctor Dashboard (Doctor Layout with Sidebar)
- `/doctor/profile`: Profile & Settings, including a section for user-specific EMR Integration Credentials.
- `/doctor/directory`: Patient Directory with search and filtering.
- `/doctor/appointments`: Appointments & Triage Queue. Visual indicators (badges/colors) for emergency triage priority.
- `/doctor/consultation/:id`: Active Consultation Room (Core Feature). 
  - **Area 1:** Live Speech-to-Text dictation box with Start/Stop mic buttons.
  - **Area 2:** AI Extraction panel auto-populating Vitals and Symptoms.
  - **Area 3:** Auto-tagged ICD Codes and Treatment Suggestions.
- `/doctor/history`: History & EMR Sync. Table of past transcripts with a clear "Sync to External EMR" button.

#### 4. Admin Dashboard (Admin Layout with Sidebar)
- `/admin/users`: User Management table to Approve/Deny Doctor registrations.
- `/admin/audit`: Compliance & Audit Logs (dense data table showing access logs).
- `/admin/settings`: Global EMR Integration Settings form (API keys, webhook URLs).
