import React from 'react';
import { Search, Bell } from 'lucide-react';

export default function Header({ activeTab, setActiveTab }) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 md:px-8 flex justify-between items-center shrink-0">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative max-w-xs w-full hidden sm:block">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-2.5" />
          <input 
            type="text" 
            placeholder="Search patient, EMR record ID..." 
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-teal-500 focus:bg-white"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Mobile dropdown layout */}
        <div className="md:hidden flex gap-2">
          <select 
            value={activeTab} 
            onChange={e => setActiveTab(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs focus:outline-none"
          >
            <option value="dashboard">Patient Dashboard</option>
            <option value="screening">Start Screening</option>
            <option value="map">Map Radar</option>
            <option value="advisory">Advisory</option>
            <option value="companion">AI Companion</option>
            <option value="hospitalQueue">Hospital Alerts</option>
            <option value="doctorHub">Doctor Hub</option>
          </select>
        </div>

        <div className="h-8 w-8 bg-slate-50 text-slate-600 rounded-full flex items-center justify-center border border-slate-200 relative">
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 bg-red-500 rounded-full"></span>
        </div>
      </div>
    </header>
  );
}
