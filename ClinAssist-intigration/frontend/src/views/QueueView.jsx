import React from 'react';
import { Bell, Users, Clock, UserCheck, Check } from 'lucide-react';

export default function QueueView({
  alertQueue, queueLoading,
  loadHospitalAlertQueue, updateAlertQueueStatus
}) {
  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex justify-between items-center mb-6 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-teal-600 animate-bounce" />
            <div>
              <h3 className="text-base font-bold font-outfit text-slate-800">Clinic Alerts Dashboard Queue</h3>
              <p className="text-xs text-slate-500 mt-0.5">Real-time incoming pre-arrival triage queue (high-risk at top).</p>
            </div>
          </div>
          <button 
            onClick={loadHospitalAlertQueue}
            className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold px-4 py-2 rounded-xl transition-all"
          >
            Refresh Queue
          </button>
        </div>

        {queueLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <div className="h-8 w-8 border-4 border-slate-200 border-t-teal-500 rounded-full animate-spin mb-3"></div>
            <p className="text-sm text-slate-500">Loading alerts queue...</p>
          </div>
        ) : alertQueue.length === 0 ? (
          <div className="py-12 flex flex-col items-center justify-center text-center">
            <Users className="h-12 w-12 text-slate-350 mb-3" />
            <h4 className="text-sm font-semibold text-slate-500 font-outfit">Queue Empty</h4>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">No pre-arrival alerts have been forwarded to this facility location.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {alertQueue.map((alert) => (
              <div 
                key={alert._id || alert.requestId}
                className={`bg-white border rounded-2xl p-5 relative overflow-hidden transition-all border-l-4 shadow-sm hover:shadow-md ${
                  alert.riskLevel === 'HIGH' ? 'border-l-red-500 border-slate-200 bg-red-500/[0.01]' :
                  alert.riskLevel === 'MEDIUM' ? 'border-l-amber-500 border-slate-200' : 'border-l-teal-500 border-slate-200'
                }`}
              >
                <div className="flex justify-between items-start mb-3">
                  <span className={`text-[9px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full ${
                    alert.riskLevel === 'HIGH' ? 'bg-red-50 text-red-600 border border-red-100 animate-pulse' :
                    alert.riskLevel === 'MEDIUM' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-teal-50 text-teal-700 border border-teal-100'
                  }`}>
                    {alert.riskLevel} RISK
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono capitalize">{alert.status}</span>
                </div>

                <h4 className="text-base font-bold font-outfit text-slate-800">{alert.patientDetails.name}</h4>
                <p className="text-xs text-teal-600 font-semibold mt-0.5 mb-3">Triage Illness: {alert.predictedDisease}</p>

                <div className="space-y-1.5 text-xs border-y border-slate-100 py-3 mb-4">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Age / Contact:</span>
                    <span className="text-slate-700 font-medium">{alert.patientDetails.age} yrs | {alert.patientDetails.mobileNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Symptoms:</span>
                    <span className="text-slate-700 font-medium truncate max-w-[150px]">{alert.symptoms.join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">ETA:</span>
                    <span className="text-teal-600 font-semibold">{new Date(alert.expectedVisitTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  {alert.status === 'sent' && (
                    <button
                      onClick={() => updateAlertQueueStatus(alert.requestId, 'acknowledged')}
                      className="w-full bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-xl py-2.5 transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Acknowledge pre-arrival
                    </button>
                  )}
                  {alert.status === 'acknowledged' && (
                    <button
                      onClick={() => updateAlertQueueStatus(alert.requestId, 'discharged')}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl py-2.5 transition-all flex items-center justify-center gap-1 shadow-sm"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Discharge Patient
                    </button>
                  )}
                  {alert.status === 'discharged' && (
                    <span className="w-full text-center text-xs text-slate-400 py-2 font-semibold">Triage Resolved & Discharged</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
