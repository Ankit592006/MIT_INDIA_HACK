import React from 'react';
import { 
  BrainCircuit, 
  ClipboardList, 
  Activity, 
  Map, 
  ShieldAlert, 
  MessageSquare, 
  Bell, 
  Stethoscope, 
  User, 
  LogOut 
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, userProfile, onLogout }) {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 hidden md:flex">
      <div>
        {/* LOGO */}
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="h-9 w-9 bg-teal-50 border border-teal-100 text-teal-600 rounded-xl flex items-center justify-center">
            <BrainCircuit className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-outfit font-bold text-lg text-slate-800 tracking-wide">E-Sanjivini</h2>
            <p className="text-[9px] text-slate-400 font-semibold uppercase tracking-wider">Rural Health Hub</p>
          </div>
        </div>

        {/* MENU */}
        <div className="p-4 space-y-1">
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-3 mb-2">Patient Views</p>
          
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${activeTab === 'dashboard' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'text-slate-600 border-transparent hover:bg-slate-50'}`}
          >
            <ClipboardList className="h-4.5 w-4.5" />
            Patient Dashboard
          </button>

          <button 
            onClick={() => setActiveTab('screening')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${activeTab === 'screening' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'text-slate-600 border-transparent hover:bg-slate-50'}`}
          >
            <Activity className="h-4.5 w-4.5" />
            Start Screening
          </button>

          <button 
            onClick={() => setActiveTab('map')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${activeTab === 'map' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'text-slate-600 border-transparent hover:bg-slate-50'}`}
          >
            <Map className="h-4.5 w-4.5" />
            Health Map & Risk Zones
          </button>

          <button 
            onClick={() => setActiveTab('advisory')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${activeTab === 'advisory' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'text-slate-600 border-transparent hover:bg-slate-50'}`}
          >
            <ShieldAlert className="h-4.5 w-4.5" />
            Travel Advisory
          </button>

          <button 
            onClick={() => setActiveTab('companion')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${activeTab === 'companion' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'text-slate-600 border-transparent hover:bg-slate-50'}`}
          >
            <MessageSquare className="h-4.5 w-4.5" />
            AI Health Companion
          </button>

          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest pl-3 pt-4 mb-2">Staff Simulation</p>

          <button 
            onClick={() => setActiveTab('hospitalQueue')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${activeTab === 'hospitalQueue' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'text-slate-600 border-transparent hover:bg-slate-50'}`}
          >
            <Bell className="h-4.5 w-4.5" />
            Hospital Alerts Queue
          </button>

          <button 
            onClick={() => setActiveTab('doctorHub')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all ${activeTab === 'doctorHub' ? 'bg-teal-50 text-teal-700 border-teal-100' : 'text-slate-600 border-transparent hover:bg-slate-50'}`}
          >
            <Stethoscope className="h-4.5 w-4.5" />
            Doctor Workspace
          </button>
        </div>
      </div>

      {/* USER CARD */}
      <div className="p-4 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 border border-slate-200">
            <User className="h-4 w-4" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-800">{userProfile?.name}</p>
            <p className="text-[9px] text-teal-600 font-bold uppercase tracking-wider">{userProfile?.role}</p>
          </div>
        </div>
        <button 
          onClick={onLogout}
          className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors"
          title="Sign Out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
