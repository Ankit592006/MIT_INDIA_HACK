import React from 'react';
import { Map, CheckCircle } from 'lucide-react';

export default function MapView({ outbreakResult, longitude, latitude }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <Map className="h-5 w-5 text-teal-600" />
        <div>
          <h3 className="text-base font-bold font-outfit text-slate-800">Health Map & Containment Zones</h3>
          <p className="text-xs text-slate-500 mt-0.5">Model calculations of regional outbreak clusters (Model 2).</p>
        </div>
      </div>

      {!outbreakResult ? (
        <div className="py-16 flex flex-col items-center justify-center text-center">
          <Map className="h-16 w-16 text-slate-300 mb-3" />
          <h4 className="text-sm font-semibold text-slate-500 font-outfit">Outbreak Radar Map Offline</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-sm">Please submit a symptom screening triage first to enable risk calculations.</p>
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
                  outbreakResult.zone === 'red' ? 'bg-red-50 border-red-200 text-red-600' :
                  outbreakResult.zone === 'yellow' ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-teal-50 border-teal-300 text-teal-700'
                }`}>
                  {outbreakResult.zone === 'red' ? 'High Risk containment zone' :
                   outbreakResult.zone === 'yellow' ? 'Moderate Risk containment zone' : 'Low Risk surveillance zone'}
                </span>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 mt-3 font-mono">Outbreak Center GPS: [{longitude}, {latitude}]</p>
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
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-100 rounded-xl p-3">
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
  );
}
