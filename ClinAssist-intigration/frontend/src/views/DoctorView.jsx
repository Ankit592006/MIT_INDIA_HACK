import React from 'react';
import { Stethoscope, Mic, FileText, CheckCircle } from 'lucide-react';

export default function DoctorView({
  consultTranscript, setConsultTranscript,
  buildSOAPEMR, buildPrescription,
  docLoading,
  generatedEMR, generatedPrescription
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Recording Transcript */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Stethoscope className="h-5 w-5 text-teal-600" />
          <h3 className="text-base font-bold font-outfit text-slate-800">Consultation Recording</h3>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">Speech Consult Transcript Notes</label>
            <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
              <Mic className="h-3.5 w-3.5 text-red-500 animate-pulse" />
              Mic connected
            </span>
          </div>
          <textarea 
            rows={8}
            value={consultTranscript}
            onChange={e => setConsultTranscript(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-teal-500 focus:bg-white resize-none font-sans"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={buildSOAPEMR}
            disabled={docLoading}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl py-3 border border-slate-200 transition-all flex items-center justify-center gap-1.5"
          >
            Generate SOAP EMR
          </button>
          <button 
            onClick={buildPrescription}
            disabled={docLoading}
            className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl py-3 transition-all flex items-center justify-center gap-1.5 shadow-sm shadow-teal-500/10"
          >
            Generate Prescription
          </button>
        </div>
      </div>

      {/* Extracted Details */}
      <div className="space-y-6">
        
        {/* SOAP Note */}
        {generatedEMR && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-100 pb-2">
              <FileText className="h-4 w-4 text-teal-600" />
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Extracted SOAP EMR</h4>
            </div>
            <div className="space-y-3 text-xs">
              <div>
                <span className="font-bold text-slate-400 block">Chief Complaint:</span>
                <p className="text-slate-700 mt-0.5">{generatedEMR.chiefComplaint}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block">HPI:</span>
                <p className="text-slate-700 mt-0.5">{generatedEMR.historyOfPresentIllness}</p>
              </div>
              <div>
                <span className="font-bold text-slate-400 block mb-1">Extracted Symptoms:</span>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {Object.entries(generatedEMR.structuredSymptomMap).map(([sym, details]) => (
                    <div key={sym} className="bg-slate-50 border border-slate-150 rounded-lg p-2.5 flex justify-between">
                      <span className="text-slate-700 font-semibold capitalize">{sym}</span>
                      <span className="text-teal-600 font-mono text-[10px]">{details.severity} ({details.duration})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Prescription */}
        {generatedPrescription && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3 border-b border-slate-100 pb-2">
              <FileText className="h-4 w-4 text-teal-600" />
              <h4 className="text-sm font-bold uppercase tracking-wider text-slate-800">Smart Prescription Chart</h4>
            </div>
            <div className="space-y-4">
              <div>
                <span className="font-bold text-xs text-slate-400 block mb-2">Medications Checklist</span>
                <div className="space-y-2">
                  {generatedPrescription.medications.map((m, idx) => (
                    <div key={idx} className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex justify-between items-center">
                      <div>
                        <p className="text-xs font-bold text-slate-800">{m.name}</p>
                        <p className="text-[10px] text-slate-505 mt-0.5">Frequency: {m.frequency}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs font-mono font-bold text-teal-606">{m.dosage}</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">Duration: {m.duration}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <span className="font-bold text-xs text-slate-400 block mb-1.5">Lifestyle Advices</span>
                <ul className="space-y-1.5">
                  {generatedPrescription.lifestyleTips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5">
                      <CheckCircle className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
