import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Portal Views
import DashboardView from './views/DashboardView';
import ScreeningView from './views/ScreeningView';
import MapView from './views/MapView';
import AdvisoryView from './views/AdvisoryView';
import CompanionView from './views/CompanionView';
import QueueView from './views/QueueView';
import DoctorView from './views/DoctorView';

import { BrainCircuit, AlertTriangle, CheckCircle, LogOut, User } from 'lucide-react';

export default function App() {
  // Authentication & Session
  const [token, setToken] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [isLoginView, setIsLoginView] = useState(true);

  // Auth Inputs
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [age, setAge] = useState('28');
  const [mobileNumber, setMobileNumber] = useState('');
  const [role, setRole] = useState('patient');
  const [hospitalName, setHospitalName] = useState('All India Institute of Medical Sciences (AIIMS)');
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  // Active Navigation Tab
  const [activeTab, setActiveTab] = useState('dashboard');
  const [screeningMode, setScreeningMode] = useState('menu'); // menu, form, photo, swasthya_saathi

  // Citizen Screening Inputs
  const [selectedSymptoms, setSelectedSymptoms] = useState(['Fever', 'Cough', 'Sore Throat']);
  const [customSymptomInput, setCustomSymptomInput] = useState('');
  const [onsetDate, setOnsetDate] = useState('2026-08-19');
  const [symptomSeverity, setSymptomSeverity] = useState('MILD');
  const [symptomDesc, setSymptomDesc] = useState('Experiencing moderate sore throat and cough starting two days ago.');
  const [medHistory, setMedHistory] = useState('None');
  const [latitude, setLatitude] = useState('28.6139');
  const [longitude, setLongitude] = useState('77.2090');
  const [isBaramatiActive, setIsBaramatiActive] = useState(false);
  
  // Model API States
  const [intakeResult, setIntakeResult] = useState(null);
  const [predictionResult, setPredictionResult] = useState(null);
  const [outbreakResult, setOutbreakResult] = useState(null);
  const [nearbyHospitals, setNearbyHospitals] = useState([]);
  const [selectedHospital, setSelectedHospital] = useState(null);
  const [expectedVisitTime, setExpectedVisitTime] = useState('11:00 AM');
  const [bookingResult, setBookingResult] = useState(null);
  
  const [intakeLoading, setIntakeLoading] = useState(false);
  const [predictionLoading, setPredictionLoading] = useState(false);
  const [outbreakLoading, setOutbreakLoading] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);

  // HIPAA Audit Logs (Seeded state representing Figma Table)
  const [auditLogs, setAuditLogs] = useState([
    { id: 'LOG-8802', action: 'emr_access', user: 'doctor.ramesh@esanjivini.gov.in', role: 'doctor', ip: '192.168.1.104', sev: 'LOW' },
    { id: 'LOG-8801', action: 'prescription_export', user: 'patient.sharma@esanjivini.gov.in', role: 'patient', ip: '103.45.2.89', sev: 'LOW' },
    { id: 'LOG-8800', action: 'unauthorized_access', user: 'unknown.guest@gmail.com', role: 'guest', ip: '185.22.44.12', sev: 'HIGH' },
    { id: 'LOG-8799', action: 'patient_view', user: 'receptionist.aiims@esanjivini.gov.in', role: 'hospital', ip: '192.168.2.15', sev: 'LOW' },
    { id: 'LOG-8798', action: 'emr_access', user: 'doctor.ramesh@esanjivini.gov.in', role: 'doctor', ip: '192.168.1.104', sev: 'LOW' }
  ]);

  // AI Health Companion Chat states
  const [chatMessage, setChatMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { sender: 'ai', text: 'Hello! I am your AI Health Companion. I can help explain medical terms in your prescription (like Paracetamol or Amoxicillin) or advise on general symptoms. How can I help you?' }
  ]);

  // Hospital Pre-arrival Alerts queue
  const [alertQueue, setAlertQueue] = useState([]);
  const [queueLoading, setQueueLoading] = useState(false);

  const [photoUrl, setPhotoUrl] = useState('');
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const [isRecording, setIsRecording] = useState(false);

  // Helper symptom togglers
  const handleToggleSymptom = (symptom) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(prev => prev.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms(prev => [...prev, symptom]);
    }
  };

  const handleAddCustomSymptom = () => {
    if (customSymptomInput.trim() && !selectedSymptoms.includes(customSymptomInput.trim())) {
      setSelectedSymptoms(prev => [...prev, customSymptomInput.trim()]);
      setCustomSymptomInput('');
    }
  };

  const calculateDurationDays = () => {
    if (!onsetDate) return 3;
    const onset = new Date(onsetDate);
    const today = new Date();
    const diffTime = Math.abs(today - onset);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays || 1;
  };

  // Doctor Consultation states
  const [consultTranscript, setConsultTranscript] = useState(
    "Patient has a sore throat and slight fever. Prescribed Paracetamol 500mg and advised steam inhalation twice daily."
  );
  const [generatedEMR, setGeneratedEMR] = useState(null);
  const [generatedPrescription, setGeneratedPrescription] = useState(null);
  const [docLoading, setDocLoading] = useState(false);

  // Initialize cached session
  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    if (storedToken && storedUser) {
      setToken(storedToken);
      const parsed = JSON.parse(storedUser);
      setUserProfile(parsed);
      setActiveTab(parsed.role === 'hospital' ? 'hospitalQueue' : (parsed.role === 'doctor' ? 'doctorHub' : 'dashboard'));
    }
  }, []);

  // Submit Sign In / Sign Up
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setAuthError('');
    setAuthMessage('');
    const authUrl = 'http://localhost:5000/api/auth';

    try {
      if (isLoginView) {
        const res = await fetch(`${authUrl}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.success) {
          localStorage.setItem('token', data.data.token);
          localStorage.setItem('user', JSON.stringify(data.data.user));
          setToken(data.data.token);
          setUserProfile(data.data.user);
          setActiveTab(data.data.user.role === 'hospital' ? 'hospitalQueue' : (data.data.user.role === 'doctor' ? 'doctorHub' : 'dashboard'));
          setAuthMessage('Logged in successfully!');
        } else {
          setAuthError(data.error?.message || 'Login details incorrect.');
        }
      } else {
        const res = await fetch(`${authUrl}/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name,
            email,
            password,
            confirmPassword: password,
            age: parseInt(age) || 28,
            mobileNumber,
            role,
            hospitalName: (role === 'hospital' || role === 'doctor') ? hospitalName : undefined
          })
        });
        const data = await res.json();
        if (data.success) {
          setAuthMessage('Registered successfully! Please sign in.');
          setIsLoginView(true);
        } else {
          setAuthError(data.error?.message || 'Registration failed.');
        }
      }
    } catch (err) {
      setAuthError('Connection failed: Ensure API Gateway is running.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUserProfile(null);
    setIntakeResult(null);
    setPredictionResult(null);
    setOutbreakResult(null);
    setBookingResult(null);
  };

  // GPS Geolocation
  const detectLocation = () => {
    setIsBaramatiActive(false);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLatitude(pos.coords.latitude.toFixed(4));
        setLongitude(pos.coords.longitude.toFixed(4));
      });
    }
  };

  // Set manual location to Baramati
  const setBaramatiManual = async () => {
    setLatitude('18.1506');
    setLongitude('74.5768');
    setIsBaramatiActive(true);

    const activePred = predictionResult || {
      predictedDisease: { name: 'Malaria', confidence: 0.89 },
      riskLevel: 'MEDIUM',
      modelVersion: 'v1.0.2'
    };
    if (!predictionResult) {
      setPredictionResult(activePred);
    }

    setOutbreakLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/alerts/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          disease: activePred.predictedDisease.name,
          userLocation: { latitude: 18.1506, longitude: 74.5768 }
        })
      });
      const data = await res.json();
      if (data.success) {
        setOutbreakResult(data.data);
      }
    } catch (err) {
      console.error('Baramati Outbreak Calculation Error:', err);
    } finally {
      setOutbreakLoading(false);
    }
  };

  // Save intake records
  const saveIntake = async () => {
    setIntakeLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/medical/intake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          symptomDescription: symptomDesc,
          medicalHistory: medHistory.split(',').map(h => h.trim()).filter(h => h.length > 0),
          allergies: [],
          symptomDurationDays: calculateDurationDays(),
          age: userProfile?.age || 28,
          location: { latitude, longitude },
          inputSources: ['chat'],
          language: 'en'
        })
      });
      const data = await res.json();
      if (data.success) {
        setIntakeResult(data.data);
        setAuditLogs(prev => [
          { id: `LOG-${Math.floor(Math.random() * 2000) + 8000}`, action: 'patient_view', user: userProfile?.email || 'patient', role: 'patient', ip: '103.45.2.89', sev: 'LOW' },
          ...prev
        ]);
      } else {
        alert(data.error?.message || 'Intake failed.');
      }
    } catch (err) {
      alert(`Intake Error: ${err.message}`);
    } finally {
      setIntakeLoading(false);
    }
  };

  // AI predictions
  const runPrediction = async () => {
    setPredictionLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/prediction/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          previousSymptoms: [],
          medicalHistory: medHistory.split(',').map(h => h.trim()).filter(h => h.length > 0),
          allergies: [],
          age: userProfile?.age || 28,
          durationDays: calculateDurationDays(),
          photoUrl: photoUrl || '',
          voiceTranscript: voiceTranscript || ''
        })
      });
      const data = await res.json();
      if (data.success) {
        setPredictionResult(data.data);
      } else {
        alert(data.error?.message || 'Prediction failed.');
      }
    } catch (err) {
      alert(`Prediction Error: ${err.message}`);
    } finally {
      setPredictionLoading(false);
    }
  };

  const triggerVoiceAISubmit = async () => {
    setPredictionLoading(true);
    try {
      const targetSymptoms = ["fever", "chills", "sweating", "headache"];
      setSelectedSymptoms(targetSymptoms);
      setOnsetDate("2026-08-17");
      setSymptomSeverity("MEDIUM");
      setMedHistory("hypertension");
      setPhotoUrl("https://storage.googleapis.com/e-sanjivini-assets/rash-photo.jpg");
      setVoiceTranscript("fever, chills, and sweating");

      const res = await fetch('http://localhost:5000/api/prediction/predict', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          symptoms: targetSymptoms,
          previousSymptoms: ["mild headache"],
          medicalHistory: ["hypertension"],
          allergies: ["penicillin"],
          age: 28,
          durationDays: 5,
          photoUrl: "https://storage.googleapis.com/e-sanjivini-assets/rash-photo.jpg",
          voiceTranscript: "fever, chills, and sweating"
        })
      });
      const data = await res.json();
      if (data.success) {
        setPredictionResult(data.data);
      } else {
        alert(data.error?.message || 'Prediction failed.');
      }
    } catch (err) {
      alert(`Voice AI Submission Error: ${err.message}`);
    } finally {
      setPredictionLoading(false);
    }
  };

  // Outbreak calculations (Model 2)
  const runRiskAnalysis = async () => {
    setOutbreakLoading(true);
    const disease = predictionResult?.predictedDisease?.name || 'Sore Throat';
    try {
      const res = await fetch('http://localhost:5000/api/alerts/calculate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          disease,
          userLocation: { latitude, longitude }
        })
      });
      const data = await res.json();
      if (data.success) {
        setOutbreakResult(data.data);
        // Load nearby clinics
        fetchClinics();
      } else {
        alert(data.error?.message || 'Risk calculations failed.');
      }
    } catch (err) {
      alert(`Outbreak Analysis Error: ${err.message}`);
    } finally {
      setOutbreakLoading(false);
    }
  };

  const fetchClinics = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/doctors/hospitals?latitude=${latitude}&longitude=${longitude}&maxDistanceKm=20`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setNearbyHospitals(data.data);
        if (data.data.length > 0) {
          setSelectedHospital(data.data[0]);
        }
      }
    } catch (err) {
      console.log('Failed to fetch clinics: ', err.message);
    }
  };

  const bookClinicAlert = async () => {
    if (!selectedHospital) return;
    setBookingLoading(true);
    try {
      const visitTime = new Date();
      visitTime.setHours(visitTime.getHours() + 1);

      const res = await fetch('http://localhost:5000/api/alerts/confirm-booking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          hospitalName: selectedHospital.name,
          doctorEmail: 'ramesh.kumar@esanjivini.gov.in',
          appointmentDate: new Date().toISOString(),
          predictedDisease: predictionResult?.predictedDisease?.name || 'Sore Throat',
          riskLevel: outbreakResult?.zone?.toUpperCase() || 'RED',
          expectedVisitTime: visitTime.toISOString()
        })
      });
      const data = await res.json();
      if (data.success) {
        setBookingResult(data.data);
      } else {
        alert(data.error?.message || 'Booking alert failed.');
      }
    } catch (err) {
      alert(`Booking Slot Error: ${err.message}`);
    } finally {
      setBookingLoading(false);
    }
  };

  // Hospital Alert Queue loading
  const fetchHospitalQueue = async () => {
    setQueueLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/alerts/hospital/my-alerts', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setAlertQueue(data.data);
      }
    } catch (err) {
      console.log('Error downloading alerts queue: ', err.message);
    } finally {
      setQueueLoading(false);
    }
  };

  const updateAlertQueueStatus = async (reqId, nextState) => {
    try {
      const res = await fetch(`http://localhost:5000/api/alerts/hospital/alerts/request/${reqId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextState })
      });
      const data = await res.json();
      if (data.success) {
        fetchHospitalQueue();
      }
    } catch (err) {
      alert(`Status update error: ${err.message}`);
    }
  };

  // Doctor SOAP EMR
  const buildSOAPEMR = async () => {
    setDocLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/emr/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ consultationTranscript: consultTranscript })
      });
      const data = await res.json();
      if (data.success) {
        setGeneratedEMR(data.data.content);
        setAuditLogs(prev => [
          { id: `LOG-${Math.floor(Math.random() * 2000) + 8000}`, action: 'emr_access', user: userProfile?.email || 'doctor', role: 'doctor', ip: '192.168.1.104', sev: 'LOW' },
          ...prev
        ]);
      }
    } catch (err) {
      alert(`EMR compile error: ${err.message}`);
    } finally {
      setDocLoading(false);
    }
  };

  // Doctor prescriptions
  const buildPrescription = async () => {
    setDocLoading(true);
    try {
      const res = await fetch('http://localhost:5000/api/prescription/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ consultationTranscript: consultTranscript })
      });
      const data = await res.json();
      if (data.success) {
        setGeneratedPrescription(data.data.content);
        setAuditLogs(prev => [
          { id: `LOG-${Math.floor(Math.random() * 2000) + 8000}`, action: 'prescription_export', user: userProfile?.email || 'doctor', role: 'doctor', ip: '192.168.1.104', sev: 'LOW' },
          ...prev
        ]);
      }
    } catch (err) {
      alert(`Prescription compile error: ${err.message}`);
    } finally {
      setDocLoading(false);
    }
  };

  const sendChatMessage = (e) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userText = chatMessage;
    setChatHistory(prev => [...prev, { sender: 'user', text: userText }]);
    setChatMessage('');

    setTimeout(() => {
      let reply = "I understand. Please consult your physician for precise dosage advice.";
      if (userText.toLowerCase().includes('paracetamol')) {
        reply = "Paracetamol (500mg) is commonly used to treat mild-to-moderate fever and headaches. It should be taken after meals. Do not exceed 4g in 24 hours.";
      } else if (userText.toLowerCase().includes('cough') || userText.toLowerCase().includes('sore throat')) {
        reply = "For a sore throat, warm salt-water gargles and steam inhalations are recommended. Maintain hydration and monitor temperature.";
      }
      setChatHistory(prev => [...prev, { sender: 'ai', text: reply }]);
    }, 800);
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] px-4 py-12">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl shadow-xl p-8">
          <div className="flex flex-col items-center mb-6">
            <div className="h-12 w-12 bg-teal-50 border border-teal-100 text-teal-600 rounded-xl flex items-center justify-center mb-3">
              <BrainCircuit className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold font-outfit text-slate-800">E-Sanjivini</h2>
            <p className="text-xs text-slate-500 mt-1">Rural Health Screening Portal</p>
          </div>

          <div className="flex justify-center mb-6 border-b border-slate-100">
            <button 
              onClick={() => setIsLoginView(true)}
              className={`pb-3 px-6 text-sm font-semibold transition-colors ${isLoginView ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setIsLoginView(false)}
              className={`pb-3 px-6 text-sm font-semibold transition-colors ${!isLoginView ? 'text-teal-600 border-b-2 border-teal-600' : 'text-slate-400 hover:text-slate-600'}`}
            >
              Create Account
            </button>
          </div>

          <form className="space-y-4" onSubmit={handleAuthSubmit}>
            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}
            {authMessage && (
              <div className="bg-emerald-55 border border-emerald-22 text-emerald-700 text-xs p-3 rounded-xl flex items-center gap-2">
                <CheckCircle className="h-4 w-4 shrink-0" />
                <span>{authMessage}</span>
              </div>
            )}

            {!isLoginView && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Full Name</label>
                  <input 
                    type="text" 
                    required 
                    value={name} 
                    onChange={e => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:bg-white" 
                    placeholder="Chanchal Sharma"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Age</label>
                    <input 
                      type="number" 
                      required 
                      value={age} 
                      onChange={e => setAge(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:bg-white" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Mobile</label>
                    <input 
                      type="text" 
                      required 
                      value={mobileNumber} 
                      onChange={e => setMobileNumber(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:bg-white" 
                      placeholder="9876543210"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">System Role</label>
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    {['patient', 'doctor', 'hospital'].map(r => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setRole(r)}
                        className={`py-2 px-3 rounded-xl border text-xs font-semibold uppercase tracking-wider transition-colors ${role === r ? 'bg-teal-50 text-teal-700 border-teal-300' : 'bg-transparent text-slate-400 border-slate-200 hover:border-slate-300'}`}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                {(role === 'hospital' || role === 'doctor') && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Linked Hospital Facility</label>
                    <select 
                      value={hospitalName} 
                      onChange={e => setHospitalName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
                    >
                      <option value="All India Institute of Medical Sciences (AIIMS)">All India Institute of Medical Sciences (AIIMS)</option>
                      <option value="Safdarjung Hospital">Safdarjung Hospital</option>
                    </select>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Email address</label>
              <input 
                type="email" 
                required 
                value={email} 
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:bg-white" 
                placeholder="email@esanjivini.gov.in"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Password</label>
              <input 
                type="password" 
                required 
                value={password} 
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:bg-white" 
                placeholder="••••••••"
              />
            </div>

            <button 
              type="submit" 
              className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl py-3 mt-2 transition-all shadow-md shadow-teal-500/10 active:scale-[0.98]"
            >
              {isLoginView ? 'Sign In' : 'Register Profile'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex">
      {/* SIDEBAR */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        userProfile={userProfile} 
        onLogout={handleLogout} 
      />

      {/* VIEWPORT CONTROLLER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header activeTab={activeTab} setActiveTab={setActiveTab} />

        <div className="p-6 md:p-8 flex-1">
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <DashboardView auditLogs={auditLogs} alertQueue={alertQueue} />
          )}

          {/* Screening Tab */}
          {activeTab === 'screening' && (
            <ScreeningView 
              screeningMode={screeningMode} setScreeningMode={setScreeningMode}
              setActiveTab={setActiveTab}
              selectedSymptoms={selectedSymptoms} onToggleSymptom={handleToggleSymptom}
              customSymptomInput={customSymptomInput} setCustomSymptomInput={setCustomSymptomInput}
              onAddCustomSymptom={handleAddCustomSymptom}
              onsetDate={onsetDate} setOnsetDate={setOnsetDate}
              symptomSeverity={symptomSeverity} setSymptomSeverity={setSymptomSeverity}
              symptomDesc={symptomDesc} setSymptomDesc={setSymptomDesc}
              medHistory={medHistory} setMedHistory={setMedHistory}
              latitude={latitude} setLatitude={setLatitude}
              longitude={longitude} setLongitude={setLongitude}
              photoUrl={photoUrl} setPhotoUrl={setPhotoUrl}
              voiceTranscript={voiceTranscript} setVoiceTranscript={setVoiceTranscript}
              isRecording={isRecording} setIsRecording={setIsRecording}
              detectLocation={detectLocation}
              saveIntake={saveIntake} runPrediction={runPrediction}
              intakeLoading={intakeLoading} predictionLoading={predictionLoading}
              intakeResult={intakeResult} predictionResult={predictionResult}
              outbreakResult={outbreakResult} runRiskAnalysis={runRiskAnalysis} outbreakLoading={outbreakLoading}
              nearbyHospitals={nearbyHospitals} selectedHospital={selectedHospital} setSelectedHospital={setSelectedHospital}
              expectedVisitTime={expectedVisitTime} setExpectedVisitTime={setExpectedVisitTime}
              bookClinicAlert={bookClinicAlert} bookingLoading={bookingLoading} bookingResult={bookingResult}
              triggerVoiceAISubmit={triggerVoiceAISubmit}
              setBaramatiManual={setBaramatiManual}
              token={token}
            />
          )}

          {/* Outbreak Map Tab */}
          {activeTab === 'map' && (
            <MapView 
              outbreakResult={outbreakResult} 
              longitude={longitude} 
              latitude={latitude} 
              setBaramatiManual={setBaramatiManual}
              isBaramatiActive={isBaramatiActive}
            />
          )}

          {/* Travel Advisory Tab */}
          {activeTab === 'advisory' && (
            <AdvisoryView />
          )}

          {/* Companion Chat Tab */}
          {activeTab === 'companion' && (
            <CompanionView 
              chatMessage={chatMessage} setChatMessage={setChatMessage}
              chatHistory={chatHistory} sendChatMessage={sendChatMessage}
            />
          )}

          {/* Hospital Receptionist Alert Queue Tab */}
          {activeTab === 'hospitalQueue' && (
            <QueueView 
              alertQueue={alertQueue} queueLoading={queueLoading}
              loadHospitalAlertQueue={fetchHospitalQueue} updateAlertQueueStatus={updateAlertQueueStatus}
            />
          )}

          {/* Doctor Consult Room Tab */}
          {activeTab === 'doctorHub' && (
            <DoctorView 
              consultTranscript={consultTranscript} setConsultTranscript={setConsultTranscript}
              buildSOAPEMR={buildSOAPEMR} buildPrescription={buildPrescription}
              docLoading={docLoading}
              generatedEMR={generatedEMR} generatedPrescription={generatedPrescription}
            />
          )}
        </div>
      </div>
    </div>
  );
}
