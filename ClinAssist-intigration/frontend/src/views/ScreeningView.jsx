import React from 'react';
import { Activity, BrainCircuit, CheckCircle, Stethoscope, Mic, Image, Plus } from 'lucide-react';

export default function ScreeningView({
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
  bookClinicAlert, bookingLoading, bookingResult
}) {
  const commonSymptoms = [
    'Fever', 'Cough', 'Difficulty Breathing', 'Headache', 'Body Ache',
    'Running Nose', 'Diarrhea', 'Vomiting', 'Skin Rash', 'Sore Throat'
  ];

  // Simulating voice note recording
  const handleVoiceRecordClick = () => {
    if (isRecording) {
      setIsRecording(false);
      const transcript = "fever, headache, chills";
      setVoiceTranscript(transcript);
      // Automatically toggle matched symptoms
      const words = transcript.split(',').map(w => w.trim().toLowerCase());
      words.forEach(w => {
        const matched = commonSymptoms.find(cs => cs.toLowerCase() === w);
        if (matched && !selectedSymptoms.includes(matched)) {
          onToggleSymptom(matched);
        }
      });
    } else {
      setIsRecording(true);
      setVoiceTranscript('');
    }
  };

  // Simulating image upload file dialog
  const handlePhotoUploadSimulate = () => {
    const mockUrl = "https://storage.googleapis.com/e-sanjivini-assets/rash-photo.jpg";
    setPhotoUrl(mockUrl);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* SCREENING FORM */}
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
            <Activity className="h-5 w-5 text-teal-600" />
            <h3 className="text-base font-bold font-outfit text-slate-800">Fill Triage Form</h3>
          </div>

          <div className="space-y-4">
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
                            ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                            : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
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

            {/* Voice note and Photo attachment options */}
            <div className="border-t border-slate-100 pt-3 space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Add Photo of Symptom (Optional)
                </label>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    value={photoUrl}
                    onChange={e => setPhotoUrl(e.target.value)}
                    placeholder="Provide image URL..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-xs focus:outline-none focus:border-teal-500 focus:bg-white font-mono"
                  />
                  <button
                    type="button"
                    onClick={handlePhotoUploadSimulate}
                    className="bg-white border border-slate-200 hover:border-slate-300 text-slate-650 px-4 py-2 rounded-xl text-xs font-semibold transition-all flex items-center gap-1 shrink-0"
                  >
                    <Image className="h-3.5 w-3.5 text-teal-600" />
                    Simulate
                  </button>
                </div>
                {photoUrl && (
                  <p className="text-[10px] text-emerald-600 mt-1 font-semibold flex items-center gap-1">
                    ✓ Photo URL loaded successfully
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
                  Add Voice Note (Optional)
                </label>
                <div className="flex gap-2 items-center">
                  <button
                    type="button"
                    onClick={handleVoiceRecordClick}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                      isRecording 
                        ? 'bg-red-50 text-red-650 border-red-200 animate-pulse'
                        : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <Mic className={`h-4 w-4 ${isRecording ? 'text-red-500' : 'text-slate-450'}`} />
                    {isRecording ? 'Stop Recording' : 'Record voice note'}
                  </button>
                  {voiceTranscript && (
                    <span className="text-[10px] text-emerald-600 font-semibold truncate max-w-[150px]">
                      ✓ Transcribed: "{voiceTranscript}"
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Latitude</label>
                  <button onClick={detectLocation} className="text-[9px] text-teal-600 hover:text-teal-700 font-bold">GPS Locate</button>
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

        {intakeResult && (
          <div className="bg-emerald-50 border border-emerald-100 text-emerald-800 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider">Intake Saved</h4>
              <p className="text-[10px] text-slate-500 font-mono mt-0.5">Ref: {intakeResult.requestId}</p>
            </div>
          </div>
        )}
      </div>

      {/* CLASSIFICATIONS & RECOMMENDATIONS */}
      <div className="lg:col-span-2 space-y-6">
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none"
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
      </div>
    </div>
  );
}
