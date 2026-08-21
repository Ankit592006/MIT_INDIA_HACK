import React from 'react';

export default function AuditTable({ auditLogs }) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
      <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-base font-bold font-outfit text-slate-800">HIPAA Access Audit Log</h3>
          <p className="text-xs text-slate-500 mt-0.5">Audit records log of clinical EMR accesses & prescription exports.</p>
        </div>
        <span className="text-xs text-teal-600 bg-teal-50 border border-teal-100 px-3 py-1 rounded-lg font-semibold">
          HIPAA Secure
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-400 border-b border-slate-100">
              <th className="py-2.5 font-bold uppercase tracking-wider">Log ID</th>
              <th className="py-2.5 font-bold uppercase tracking-wider">Action Event</th>
              <th className="py-2.5 font-bold uppercase tracking-wider">User Identity</th>
              <th className="py-2.5 font-bold uppercase tracking-wider">Role</th>
              <th className="py-2.5 font-bold uppercase tracking-wider">IP Address</th>
              <th className="py-2.5 font-bold uppercase tracking-wider">Severity</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {auditLogs.map((log, idx) => (
              <tr key={idx} className="hover:bg-slate-50/50">
                <td className="py-3 font-mono font-medium text-slate-600">{log.id}</td>
                <td className="py-3 font-semibold text-slate-700 capitalize">
                  <span className={`px-2 py-0.5 rounded-lg text-[10px] font-mono font-semibold ${
                    log.action === 'unauthorized_access' ? 'text-red-600 bg-red-50 border border-red-100' :
                    log.action === 'prescription_export' ? 'text-teal-700 bg-teal-50 border border-teal-100' :
                    'text-slate-500 bg-slate-100 border border-slate-200'
                  }`}>
                    {log.action}
                  </span>
                </td>
                <td className="py-3 text-slate-600">{log.user}</td>
                <td className="py-3 text-slate-500 uppercase tracking-wider text-[10px] font-bold">{log.role}</td>
                <td className="py-3 text-slate-500 font-mono">{log.ip}</td>
                <td className="py-3">
                  <span className={`px-2 py-0.5 rounded-lg text-[9px] font-bold ${
                    log.sev === 'HIGH' ? 'bg-red-100 text-red-700 font-semibold' : 'bg-slate-100 text-slate-600'
                  }`}>
                    {log.sev}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
