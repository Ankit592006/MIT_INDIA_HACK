import React from 'react';
import { Map, CheckCircle, Stethoscope, Pin } from 'lucide-react';

export default function MapView({ 
  outbreakResult, 
  longitude, 
  latitude,
  setBaramatiManual,
  isBaramatiActive
}) {
  // Baramati clinical facility list mapping
  const baramatiHospitals = [
    { name: 'Baramati Hospital & Research Centre', spec: 'General Medicine, Cardiology & ICU Care', type: 'Private Tertiary Care' },
    { name: 'Silver Jubilee Sub-District Hospital', spec: 'Public Health, Pediatrics, Maternity & Emergency Care', type: 'Government Facility' },
    { name: 'Giriraj Hospital Baramati', spec: 'Orthopedics, Accident & Trauma Surgery', type: 'Specialty Center' },
    { name: 'Dr. Kurane Accident Hospital Baramati', spec: 'Traumatology, Emergency Surgery & Fracture Center', type: 'Specialty Center' }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Map Control Wrapper */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Map className="h-5 w-5 text-teal-600" />
            <div>
              <h3 className="text-base font-bold font-outfit text-slate-800">Health Map & Containment Zones</h3>
              <p className="text-xs text-slate-500 mt-0.5">Model calculations of regional outbreak clusters (Model 2).</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={setBaramatiManual}
              className={`text-xs font-semibold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                isBaramatiActive 
                  ? 'bg-teal-50 border border-teal-200 text-teal-700' 
                  : 'bg-white border border-slate-200 hover:border-slate-350 text-slate-650'
              }`}
            >
              <Pin className="h-3.5 w-3.5" />
              Add Manually (Baramati)
            </button>
          </div>
        </div>

        {!outbreakResult ? (
          <div className="py-16 flex flex-col items-center justify-center text-center">
            <Map className="h-16 w-16 text-slate-300 mb-3" />
            <h4 className="text-sm font-semibold text-slate-500 font-outfit">Outbreak Radar Map Offline</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-xs mb-4">Please submit a symptom screening triage or add your location manually to calculate outbreak risk zones.</p>
            <button
              onClick={setBaramatiManual}
              className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold px-6 py-2.5 rounded-xl transition-all shadow-md shadow-teal-500/10 active:scale-[0.98]"
            >
              Set Location to Baramati
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            {/* Radar Circles */}
            <div className="md:col-span-2 flex flex-col items-center justify-center bg-slate-50 border border-slate-150 rounded-2xl p-6">
              <div className="relative h-44 w-44 rounded-full border border-slate-200 flex items-center justify-center bg-white shadow-inner">
                <div className={`absolute h-32 w-32 rounded-full border-2 border-dashed transition-all ${
                  outbreakResult.zone === 'red' ? 'border-red-400 bg-red-500/5 animate-pulse' :
                  outbreakResult.zone === 'yellow' ? 'border-amber-400 bg-amber-500/5' : 'border-teal-400 bg-teal-500/5'
                }`}></div>
                <div className="h-2.5 w-2.5 bg-teal-600 rounded-full animate-ping"></div>
                <div className="h-2 w-2 bg-teal-700 rounded-full"></div>

                <div className="absolute bottom-3 text-center">
                  <span className={`text-[9px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full border ${
                    outbreakResult.zone === 'red' ? 'bg-red-55 border-red-200 text-red-600' :
                    outbreakResult.zone === 'yellow' ? 'bg-amber-55 border-amber-200 text-amber-700' : 'bg-teal-50 border-teal-300 text-teal-700'
                  }`}>
                    {outbreakResult.zone === 'red' ? 'High Risk containment zone' :
                     outbreakResult.zone === 'yellow' ? 'Moderate Risk containment zone' : 'Low Risk surveillance zone'}
                  </span>
                </div>
              </div>
              <p className="text-[10px] text-slate-500 mt-3 font-mono">Outbreak Center GPS: [{longitude}, {latitude}]</p>
              {isBaramatiActive && (
                <span className="text-[9px] bg-slate-200 text-slate-600 border border-slate-300 px-2 py-0.5 rounded-md mt-1 font-bold">
                  Baramati, Maharashtra
                </span>
              )}
            </div>

            {/* Advisory precautions */}
            <div className="md:col-span-3 space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Travel & Outbreak Advisory</h4>
                <p className="text-sm font-semibold text-slate-800 mt-1 leading-relaxed">{outbreakResult.travelAdvisory}</p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Model Recommended Precautions</h4>
                <div className="space-y-2">
                  {outbreakResult.precautions.map((p, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-655 bg-slate-50 border border-slate-100 rounded-xl p-3">
                      <CheckCircle className="h-4.5 w-4.5 text-teal-600 shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* HOSPITALS NEAR ME SECTION */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Stethoscope className="h-5 w-5 text-teal-600" />
          <div>
            <h3 className="text-base font-bold font-outfit text-slate-800">Hospitals Near Me</h3>
            <p className="text-xs text-slate-500 mt-0.5">Specialized healthcare facilities in your immediate containment radius.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(isBaramatiActive ? baramatiHospitals : baramatiHospitals.slice(0, 2)).map((hosp, idx) => (
            <div key={idx} className="border border-slate-200 hover:border-slate-300 rounded-xl p-4 transition-all bg-slate-50/30 flex items-start gap-3 shadow-sm">
              <div className="h-9 w-9 bg-teal-50 border border-teal-100 text-teal-600 rounded-lg flex items-center justify-center shrink-0">
                <Stethoscope className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-slate-800 truncate">{hosp.name}</h4>
                <p className="text-[10px] text-teal-600 font-bold uppercase tracking-wider mt-0.5">{hosp.type}</p>
                <p className="text-xs text-slate-500 mt-1">
                  <span className="font-semibold text-slate-700">Specialties: </span>
                  {hosp.spec}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
