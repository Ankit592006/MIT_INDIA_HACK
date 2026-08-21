import React from 'react';
import { BrainCircuit } from 'lucide-react';

export default function CompanionView({
  chatMessage, setChatMessage,
  chatHistory, sendChatMessage
}) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm h-[500px] flex flex-col justify-between">
      <div className="flex items-center gap-2 border-b border-slate-100 pb-3 shrink-0">
        <BrainCircuit className="h-5 w-5 text-teal-600 animate-pulse" />
        <div>
          <h3 className="text-base font-bold font-outfit text-slate-800">AI Health Companion Chat</h3>
          <p className="text-xs text-slate-500">Ask questions about medical terms, precautions, or EMR notes.</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-2 my-2">
        {chatHistory.map((chat, idx) => (
          <div key={idx} className={`flex ${chat.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-xs ${
              chat.sender === 'user' ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-800 border border-slate-200'
            }`}>
              {chat.text}
            </div>
          </div>
        ))}
      </div>

      {/* Inputs */}
      <form onSubmit={sendChatMessage} className="flex gap-2 shrink-0">
        <input 
          type="text"
          value={chatMessage}
          onChange={e => setChatMessage(e.target.value)}
          placeholder="Ask about Paracetamol dosage or cough symptoms..."
          className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs focus:outline-none focus:border-teal-500 focus:bg-white"
        />
        <button 
          type="submit" 
          className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-3 rounded-xl text-xs font-semibold transition-colors shadow-md shadow-teal-500/10"
        >
          Send
        </button>
      </form>
    </div>
  );
}
