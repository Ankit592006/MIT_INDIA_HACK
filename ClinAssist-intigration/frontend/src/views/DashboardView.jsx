import React from 'react';
import StatsGrid from '../components/StatsGrid';
import AuditTable from '../components/AuditTable';

export default function DashboardView({ auditLogs, alertQueue }) {
  // Compute critical alert count dynamically from hospital alert queue if present
  const criticalCount = alertQueue ? alertQueue.filter(a => a.riskLevel === 'HIGH').length : 1;
  
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-outfit text-slate-800">Welcome to E-Sanjivini Portal</h2>
        <p className="text-xs text-slate-500 mt-0.5">Access your clinical details and safety statistics.</p>
      </div>

      {/* Scorecards */}
      <StatsGrid criticalCount={criticalCount || 1} />

      {/* HIPAA Logs */}
      <AuditTable auditLogs={auditLogs} />
    </div>
  );
}
