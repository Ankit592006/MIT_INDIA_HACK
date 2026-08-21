import React from 'react';
import { Activity, BrainCircuit, CheckCircle, Stethoscope, Mic, Image, Plus } from 'lucide-react';

export default function ScreeningView({
  screeningMode, setScreeningMode,
  setActiveTab,
  selectedSymptoms, onToggleSymptom,
  customSymptomInput, setCustomSymptomInput,
  onAddCustomSymptom,
  onsetDate, setOnsetDate,
  symptomSeverity, setSymptomSeverity,
  symptomDesc, setSymptomDesc,
  medHistory, setMedHistory,
  latitude, setLatitude,
  longitude, setLongitude,
  photoUrl, setPhotoUrl,
  voiceTranscript, setVoiceTranscript,
  isRecording, setIsRecording,
  detectLocation,
  saveIntake, runPrediction,
  intakeLoading, predictionLoading,
  intakeResult, predictionResult,
  outbreakResult, runRiskAnalysis, outbreakLoading,
  nearbyHospitals, selectedHospital, setSelectedHospital,
  expectedVisitTime, setExpectedVisitTime,
  bookClinicAlert, bookingLoading, bookingResult,
  triggerVoiceAISubmit,
  setBaramatiManual,
  token
}) {
  const commonSymptoms = [
    'Fever', 'Cough', 'Difficulty Breathing', 'Headache', 'Body Ache',
    'Running Nose', 'Diarrhea', 'Vomiting', 'Skin Rash', 'Sore Throat'
  ];

  // Simulating image upload file dialog URL fallback
  const handlePhotoUploadSimulate = () => {
    const mockUrl = "https://storage.googleapis.com/e-sanjivini-assets/rash-photo.jpg";
    setPhotoUrl(mockUrl);
  };

  // Uploading real JPG/PNG file to API Gateway -> Python Backend -> S3 Public URL
  const handlePhotoFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('http://localhost:5000/api/upload-image', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      const data = await res.json();
      if (data.photoUrl) {
        setPhotoUrl(data.photoUrl);
      } else {
        alert(data.error?.message || 'Failed to upload photo.');
      }
    } catch (err) {
      alert(`Upload error: ${err.message}`);
    }
  };

  // ─── 1. LANDING SCREEN (FIGMA LAYOUT) ───
  if (screeningMode === 'menu') {
    return (
      <div className="max-w-4xl mx-auto py-8 text-center space-y-8 animate-fadeIn">
        <div className="space-y-4">
          <span className="bg-teal-50 border border-teal-150 text-teal-700 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider">
            Rural Outbreak Surveillance
          </span>
          <h1 className="text-4xl font-extrabold font-outfit text-slate-800 tracking-tight leading-none">
            Know Your Risk. Take Action Early.
          </h1>
          <p className="text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
            An AI-powered health screening assistant designed to help communities identify health risks early and connect with appropriate healthcare facilities.
          </p>
        </div>

        <div className="flex justify-center gap-4">
          <button 
            onClick={() => setScreeningMode('form')}
            className="bg-teal-605 hover:bg-teal-750 text-white text-xs font-semibold px-6 py-3 rounded-xl transition-all shadow-md shadow-teal-500/10 active:scale-[0.98]"
          >
            Start Health Screening
          </button>
          <button 
            onClick={() => setActiveTab('map')}
            className="bg-white border border-slate-200 hover:border-slate-350 text-slate-600 text-xs font-semibold px-6 py-3 rounded-xl transition-all"
          >
            Explore Health Map
          </button>
        </div>

        <button 
          onClick={setBaramatiManual}
          className="text-xs text-purple-605 hover:underline font-bold inline-flex items-center gap-1"
        >
          🚀 Try Demo Screening (Baramati Scenario)
        </button>

        <div className="pt-6">
          <p className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest mb-6">
            How would you like to share your symptoms?
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            {/* CARD 1: FORM */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-left shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="h-10 w-10 bg-teal-50 border border-teal-100 text-teal-600 rounded-xl flex items-center justify-center mb-4">
                  <Activity className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-800">Fill Symptom Form</h4>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Answer a few simple questions about your condition and health history.
                </p>
              </div>
              <button 
                onClick={() => setScreeningMode('form')}
                className="text-xs text-teal-600 font-bold hover:underline mt-6 inline-flex items-center gap-1 self-start"
              >
                Start Form →
              </button>
            </div>

            {/* CARD 2: PHOTO */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-left shadow-sm hover:shadow-md hover:border-slate-300 transition-all flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="h-10 w-10 bg-blue-50 border border-blue-100 text-blue-600 rounded-xl flex items-center justify-center mb-4">
                  <Image className="h-5 w-5" />
                </div>
                <h4 className="font-bold text-sm text-slate-800">Upload Photo</h4>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Provide a photo of skin conditions, throat redness, or symptoms.
                </p>
              </div>
              <button 
                onClick={() => setScreeningMode('photo')}
                className="text-xs text-blue-600 font-bold hover:underline mt-6 inline-flex items-center gap-1 self-start"
              >
                Upload Image →
              </button>
            </div>

            {/* CARD 3: SWASTHYASAATHI */}
            <div className="bg-white border border-slate-200 rounded-2xl p-6 text-left shadow-sm hover:shadow-md hover:border-slate-300 transition-all border-l-4 border-l-teal-600 flex flex-col justify-between min-h-[220px]">
              <div>
                <div className="h-10 w-10 bg-teal-50 border border-teal-100 text-teal-600 rounded-xl flex items-center justify-center mb-4">
                  <BrainCircuit className="h-5 w-5 animate-pulse" />
                </div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-slate-800">SwasthyaSaathi</h4>
                  <span className="bg-teal-50 text-teal-700 text-[8px] font-bold px-1.5 py-0.5 rounded-md uppercase border border-teal-200">Voice AI</span>
                </div>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Start a real-time conversational voice call screening powered by ElevenLabs ConvAI.
                </p>
              </div>
              <button 
                onClick={() => setScreeningMode('swasthya_saathi')}
                className="text-xs text-teal-600 font-bold hover:underline mt-6 inline-flex items-center gap-1 self-start"
              >
                Start Conversation →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── 2. SWASTHYASAATHI VOICE AI SCREEN ───
  if (screeningMode === 'swasthya_saathi') {
    return (
      <div className="space-y-6 animate-fadeIn">
        <button 
          onClick={() => setScreeningMode('menu')}
          className="text-xs text-slate-500 hover:text-slate-800 font-semibold mb-2 flex items-center gap-1"
        >
          ← Back to Triage Methods
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* SwasthyaSaathi Console */}
          <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between min-h-[480px]">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <BrainCircuit className="h-5 w-5 text-teal-600 animate-pulse" />
                  <div>
                    <h3 className="text-base font-bold font-outfit text-slate-800">SwasthyaSaathi</h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Voice AI Assistant</p>
                  </div>
                </div>
                <span className="bg-teal-55 text-teal-700 text-[8px] font-bold px-2 py-0.5 rounded border border-teal-150 uppercase animate-pulse">
                  Listening
                </span>
              </div>

              {/* Waveform orb animation */}
              <div className="py-8 flex flex-col items-center justify-center text-center">
                <div className="relative h-28 w-28 rounded-full border border-teal-100 flex items-center justify-center bg-teal-50/20 shadow-inner">
                  <div className="absolute h-24 w-24 rounded-full border-2 border-teal-500/20 animate-ping"></div>
                  <div className="absolute h-20 w-20 rounded-full bg-teal-500/10 border border-teal-500/40 flex items-center justify-center">
                    <Mic className="h-8 w-8 text-teal-650 animate-bounce" />
                  </div>
                </div>
                <p className="text-xs text-slate-550 font-semibold mt-4">ElevenLabs Call in Progress...</p>
                <p className="text-[10px] text-slate-450 mt-1">"Speak naturally about your cough, fever, or pain..."</p>
              </div>

              {/* Conversational logger script */}
              <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 h-32 overflow-y-auto space-y-2 mt-2">
                <div className="text-xs">
                  <span className="font-bold text-teal-600">SwasthyaSaathi (AI):</span>
                  <p className="text-slate-655 mt-0.5">Namaste! I am SwasthyaSaathi. Tell me about your discomfort.</p>
                </div>
                <div className="text-xs border-t border-slate-200/50 pt-2">
                  <span className="font-bold text-slate-705">Patient:</span>
                  <p className="text-slate-655 mt-0.5">I have a bad headache, high fever, and sweating. I also have had chills since yesterday.</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <button
                onClick={triggerVoiceAISubmit}
                disabled={predictionLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl py-3 shadow-md shadow-teal-500/10 transition-all flex items-center justify-center gap-1.5"
              >
                {predictionLoading ? 'Processing transcript...' : 'Submit & Complete Screening'}
              </button>
            </div>
          </div>

          {/* Predictions and Recommendations */}
          <div className="lg:col-span-2 space-y-6">
            {renderResultsArea()}
          </div>
        </div>
      </div>
    );
  }

  // ─── 3. FORM / PHOTO INTAKE MINIMAL SCREEN ───
  return (
    <div className="space-y-6 animate-fadeIn">
      <button 
        onClick={() => setScreeningMode('menu')}
        className="text-xs text-slate-500 hover:text-slate-800 font-semibold mb-2 flex items-center gap-1"
      >
        ← Back to Triage Methods
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Minimal Intake Panel */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
            <Activity className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold font-outfit text-slate-800">
              {screeningMode === 'photo' ? 'Symptom Photo Upload' : 'Fill Triage Form'}
            </h3>
          </div>

          <div className="space-y-4">
            {screeningMode === 'photo' ? (
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">
                  Upload Photo of Symptom (JPG/PNG)
                </label>
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <input 
                      type="file"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={handlePhotoFileChange}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-teal-500 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={handlePhotoUploadSimulate}
                      className="bg-white border border-slate-200 hover:border-slate-350 text-slate-650 px-4 py-2 rounded-xl text-xs font-semibold transition-all shrink-0"
                    >
                      Simulate URL
                    </button>
                  </div>
                  {photoUrl && (
                    <div className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex flex-col items-center gap-2">
                      <img src={photoUrl} alt="Uploaded Symptom" className="max-h-32 object-contain rounded-lg border border-slate-200" />
                      <span className="text-[9px] text-slate-400 font-mono break-all">{photoUrl}</span>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                {/* Where are you experiencing discomfort? */}
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Where are you experiencing discomfort?
                  </label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {commonSymptoms.map((sym) => {
                      const isSelected = selectedSymptoms.includes(sym);
                      return (
                        <button
                          key={sym}
                          type="button"
                          onClick={() => onToggleSymptom(sym)}
                          className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                            isSelected 
                              ? 'bg-teal-650 text-white border-teal-600 shadow-sm'
                              : 'bg-white text-slate-600 border-slate-200 hover:border-slate-350'
                          }`}
                        >
                          {sym}
                        </button>
                      );
                    })}
                  </div>

                  {/* Other symptom... + Add */}
                  <div className="flex gap-2">
                    <input 
                      type="text"
                      value={customSymptomInput}
                      onChange={e => setCustomSymptomInput(e.target.value)}
                      placeholder="Other symptom..."
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={onAddCustomSymptom}
                      className="bg-white border border-slate-200 hover:border-slate-300 text-slate-650 px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shrink-0"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>

                {/* Selected Symptoms summary */}
                {selectedSymptoms.length > 0 && (
                  <div className="bg-slate-50 border border-slate-150 rounded-xl p-3">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Selected Symptoms:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSymptoms.map(sym => (
                        <span key={sym} className="text-xs bg-slate-200/70 border border-slate-300/50 text-slate-700 px-2 py-0.5 rounded-lg flex items-center gap-1">
                          {sym}
                          <button type="button" onClick={() => onToggleSymptom(sym)} className="text-slate-400 hover:text-red-500 font-semibold font-sans">×</button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Narrative Description</label>
              <textarea 
                rows={2}
                value={symptomDesc}
                onChange={e => setSymptomDesc(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-teal-500 focus:bg-white resize-none"
              />
            </div>

            {/* OnsetDate and Severity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Since when? (Onset Date)
                </label>
                <input 
                  type="date"
                  value={onsetDate}
                  onChange={e => setOnsetDate(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  How severe is it? (Severity)
                </label>
                <div className="grid grid-cols-3 gap-2 mt-1">
                  {['MILD', 'MODERATE', 'SEVERE'].map((sev) => {
                    const isSelected = symptomSeverity === sev;
                    return (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setSymptomSeverity(sev)}
                        className={`py-2 px-1 rounded-xl border text-[10px] font-bold transition-all text-center tracking-wider ${
                          isSelected
                            ? 'bg-teal-605 text-white border-teal-650 shadow-sm'
                            : 'bg-white text-slate-505 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {sev}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Medical History</label>
              <input 
                type="text"
                value={medHistory}
                onChange={e => setMedHistory(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Latitude</label>
                  <div className="flex gap-2">
                    <button type="button" onClick={detectLocation} className="text-[9px] text-teal-605 hover:text-teal-750 font-bold">GPS Locate</button>
                    <span className="text-slate-300 text-[9px]">|</span>
                    <button type="button" onClick={setBaramatiManual} className="text-[9px] text-teal-605 hover:text-teal-750 font-bold">Baramati</button>
                  </div>
                </div>
                <input 
                  type="text"
                  value={latitude}
                  onChange={e => setLatitude(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-teal-500 focus:bg-white font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Longitude</label>
                <input 
                  type="text"
                  value={longitude}
                  onChange={e => setLongitude(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-teal-500 focus:bg-white font-mono"
                />
              </div>
            </div>

            <div className="pt-2 grid grid-cols-2 gap-3">
              <button 
                onClick={saveIntake}
                disabled={intakeLoading}
                className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl py-2.5 border border-slate-200 transition-all flex items-center justify-center"
              >
                {intakeLoading ? 'Saving...' : '1. Save Intake'}
              </button>
              <button 
                onClick={runPrediction}
                disabled={predictionLoading}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl py-2.5 shadow-md shadow-teal-500/10 transition-all flex items-center justify-center"
              >
                {predictionLoading ? 'Classifying...' : '2. Run AI Model'}
              </button>
            </div>
          </div>
        </div>

        {/* Diagnostic Results (displayed side-by-side) */}
        <div className="lg:col-span-2 space-y-6">
          {renderResultsArea()}
        </div>
      </div>
    </div>
  );

  // Helper render mapping predictions and recommendations
  function renderResultsArea() {
    return (
      <>
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
            <BrainCircuit className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold font-outfit text-slate-800">AI Diagnostic Predictions</h3>
          </div>

          {!predictionResult ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <BrainCircuit className="h-12 w-12 text-slate-350 mb-3" />
              <p className="text-sm text-slate-550">Run AI Triage Prediction to view suspected outbreak clusters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Diagnosed Disease</p>
                  <h4 className="text-3xl font-extrabold font-outfit text-slate-800 mt-1">{predictionResult.predictedDisease.name}</h4>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Risk Severity Factor</p>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="flex-1 bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
                      <div 
                        className={`h-full rounded-full transition-all duration-1000 ${
                          predictionResult.riskLevel === 'HIGH' ? 'bg-red-500' :
                          predictionResult.riskLevel === 'MEDIUM' ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ 
                          width: predictionResult.riskLevel === 'HIGH' ? '100%' :
                                 predictionResult.riskLevel === 'MEDIUM' ? '66%' : '33%' 
                        }}
                      ></div>
                    </div>
                    <span className={`text-xs font-bold ${
                      predictionResult.riskLevel === 'HIGH' ? 'text-red-600' :
                      predictionResult.riskLevel === 'MEDIUM' ? 'text-amber-600' : 'text-emerald-600'
                    }`}>
                      {predictionResult.riskLevel}
                    </span>
                  </div>
                </div>

                <div className="pt-2">
                  <button 
                    onClick={runRiskAnalysis}
                    disabled={outbreakLoading}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl py-3 transition-all flex items-center justify-center gap-2"
                  >
                    {outbreakLoading ? 'Mapping zones...' : '3. Analyze Outbreak risk'}
                  </button>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Triage Profile</p>
                  <div className="flex justify-between text-xs border-b border-slate-200/60 py-2">
                    <span className="text-slate-500">Risk Severity:</span>
                    <span className={`font-bold ${
                      predictionResult.riskLevel === 'HIGH' ? 'text-red-600' :
                      predictionResult.riskLevel === 'MEDIUM' ? 'text-amber-600' : 'text-emerald-600'
                    }`}>{predictionResult.riskLevel}</span>
                  </div>
                  <div className="flex justify-between text-xs border-b border-slate-200/60 py-2">
                    <span className="text-slate-500">FastAPI Model:</span>
                    <span className="font-mono text-teal-600">{predictionResult.modelVersion}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* CLINIC RECOMMENDATIONS */}
        {outbreakResult && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
              <Stethoscope className="h-5 w-5 text-teal-600" />
              <h3 className="text-base font-bold font-outfit text-slate-800">Clinic Recommendations</h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Select Clinic Facility</label>
                <select 
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                  onChange={e => {
                    const h = nearbyHospitals.find(hosp => hosp._id === e.target.value);
                    setSelectedHospital(h);
                  }}
                >
                  {nearbyHospitals.map(h => (
                    <option key={h._id} value={h._id}>
                      {h.name} ({h.distance.toFixed(1)} km away)
                    </option>
                  ))}
                  {nearbyHospitals.length === 0 && (
                    <option>Sushrut Memorial Charitable Rural Clinic (Simulated)</option>
                  )}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Expected ETA</label>
                  <input 
                    type="text"
                    value={expectedVisitTime}
                    onChange={e => setExpectedVisitTime(e.target.value)}
                    className="w-full bg-slate-55 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
                  />
                </div>
                <div className="flex items-end">
                  <button 
                    onClick={bookClinicAlert}
                    disabled={bookingLoading}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl py-3 transition-all active:scale-[0.98] flex items-center justify-center gap-1.5"
                  >
                    {bookingLoading ? 'Booking...' : 'Book Pre-Arrival alert'}
                  </button>
                </div>
              </div>
            </div>

            {bookingResult && (
              <div className="mt-4 bg-emerald-55 border border-emerald-100 rounded-xl p-4 flex items-start gap-3">
                <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs font-bold text-emerald-800 uppercase tracking-wider">Alert Queue Booked</h4>
                  <p className="text-xs text-slate-600 mt-0.5">Pre-arrival dashboard alert has been transmitted to receptionist queue.</p>
                  <p className="text-[10px] text-slate-500 mt-2 font-mono">Reference alertId: {bookingResult.alertId}</p>
                </div>
              </div>
            )}
          </div>
        )}
      </>
    );
  }
}
