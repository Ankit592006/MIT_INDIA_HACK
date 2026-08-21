import React from 'react';
import { ShieldAlert, Activity, ShieldCheck } from 'lucide-react';

export default function StatsGrid({ criticalCount = 1, syncCount = 124, score = "98.4%" }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* CARD 1: CRITICAL ALERTS */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4 shadow-sm">
        <div className="h-10 w-10 bg-red-50 border border-red-100 text-red-600 rounded-xl flex items-center justify-center shrink-0">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Critical Alerts</p>
          <h3 className="text-2xl font-extrabold text-slate-800 mt-1 font-outfit">
            {criticalCount < 10 ? `0${criticalCount}` : criticalCount} Active
          </h3>
          <p className="text-[10px] text-slate-500 mt-1">Containment zones verified</p>
        </div>
      </div>

      {/* CARD 2: FHIR SYNCS */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4 shadow-sm">
        <div className="h-10 w-10 bg-purple-50 border border-purple-100 text-purple-600 rounded-xl flex items-center justify-center shrink-0">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">FHIR Syncs</p>
          <h3 className="text-2xl font-extrabold text-slate-800 mt-1 font-outfit">{syncCount} Syncs</h3>
          <p className="text-[10px] text-slate-500 mt-1">EMR synchronized with sub-district hub</p>
        </div>
      </div>

      {/* CARD 3: COMPLIANCE SCORE */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-4 shadow-sm">
        <div className="h-10 w-10 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Compliance Score</p>
          <h3 className="text-2xl font-extrabold text-slate-800 mt-1 font-outfit">{score}</h3>
          <p className="text-[10px] text-slate-500 mt-1">HIPAA compliant security audit</p>
        </div>
      </div>
    </div>
  );
}
