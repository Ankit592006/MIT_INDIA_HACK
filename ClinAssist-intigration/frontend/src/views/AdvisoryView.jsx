import React from 'react';
import { ShieldAlert, AlertTriangle, CheckCircle } from 'lucide-react';

export default function AdvisoryView() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-6">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
        <ShieldAlert className="h-5 w-5 text-teal-600" />
        <h3 className="text-base font-bold font-outfit text-slate-800">Travel Advisory & Containment Guidelines</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
          <h4 className="text-sm font-bold text-slate-700">General Public Health Directives</h4>
          <ul className="space-y-3">
            <li className="text-xs text-slate-600 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <span>Avoid close contact with people showing respiratory symptoms.</span>
            </li>
            <li className="text-xs text-slate-600 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <span>Wash hands frequently with soap and water or use sanitizer.</span>
            </li>
            <li className="text-xs text-slate-600 flex items-start gap-3">
              <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <span>If travel is mandatory, double-mask with N95 masks.</span>
            </li>
          </ul>
        </div>

        <div className="border border-slate-200 rounded-2xl p-5 space-y-3">
          <h4 className="text-sm font-bold text-slate-700">Local District Containment Protocol</h4>
          <ul className="space-y-3">
            <li className="text-xs text-slate-600 flex items-start gap-3">
              <CheckCircle className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>Avoid participating in village weekly markets or indoor public gatherings.</span>
            </li>
            <li className="text-xs text-slate-600 flex items-start gap-3">
              <CheckCircle className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
              <span>Get vaccinated against seasonal influenza prior to travel.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
