import React, { useState, useRef } from 'react';
import { X, Check, Calendar, Clock, ChevronRight, MessageSquare, Plus, Sparkles } from 'lucide-react';
import { LeisureEntry, PaymentMethod } from '../types';
import { LEISURE_ACTIVITY_TYPES } from '../constants';

interface LeisureFormProps {
  onSave: (entry: LeisureEntry) => void;
  onCancel: () => void;
  initialData?: LeisureEntry;
}

const LeisureForm: React.FC<LeisureFormProps> = ({ onSave, onCancel, initialData }) => {
  const [activityTypeKey, setActivityTypeKey] = useState(initialData?.activityTypeKey || LEISURE_ACTIVITY_TYPES[0].key);
  const [activityTypeCustom, setActivityTypeCustom] = useState(initialData?.activityTypeCustom || '');
  const [details, setDetails] = useState(initialData?.details || '');
  const [date, setDate] = useState(initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState(initialData?.plannedStartTime || '');
  const [plannedMinutes, setPlannedMinutes] = useState(initialData?.plannedMinutes || 30);

  const dateInputRef = useRef<HTMLInputElement>(null);
  const timeInputRef = useRef<HTMLInputElement>(null);

  const isSaveDisabled = activityTypeKey === 'custom' && !activityTypeCustom.trim();

  const handleSave = () => {
    if (isSaveDisabled) return;

    const entry: LeisureEntry = {
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      activityTypeKey,
      activityTypeCustom: activityTypeKey === 'custom' ? activityTypeCustom.trim() : undefined,
      details: details.trim() || undefined,
      date: new Date(date).getTime(),
      plannedStartTime: startTime || undefined,
      plannedMinutes: plannedMinutes || undefined,
      status: initialData?.status || 'pending',
      createdAt: initialData?.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    onSave(entry);
  };

  const selectedType = LEISURE_ACTIVITY_TYPES.find(t => t.key === activityTypeKey);

  return (
    <div className="fixed inset-0 z-[150] bg-white flex flex-col animate-in slide-in-from-right duration-500">
      <header className="sticky top-0 z-10 px-6 pt-8 pb-4 bg-white/80 backdrop-blur-xl flex items-center justify-between border-b border-slate-50">
        <button onClick={onCancel} className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
          <X size={20} />
        </button>
        <h2 className="text-lg font-black text-slate-900 tracking-tight">Plan Rest & Play</h2>
        <button 
          onClick={handleSave}
          disabled={isSaveDisabled}
          className={`px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            isSaveDisabled ? 'bg-slate-100 text-slate-300' : 'bg-sky-500 text-white shadow-lg shadow-sky-100'
          }`}
        >
          Save
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-10 space-y-10 no-scrollbar max-w-lg mx-auto w-full">
        {/* ACTIVITY TYPE PICKER */}
        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
            <Sparkles size={14} className="text-sky-500" /> Activity Type
          </label>
          <div className="grid grid-cols-4 gap-3">
            {LEISURE_ACTIVITY_TYPES.map(type => (
              <button 
                key={type.key}
                onClick={() => setActivityTypeKey(type.key)}
                className={`flex flex-col items-center gap-2 p-3 rounded-[1.5rem] border-2 transition-all active:scale-95 ${
                  activityTypeKey === type.key 
                    ? 'border-sky-500 bg-sky-50 text-sky-600 shadow-sm' 
                    : 'border-slate-50 bg-white text-slate-400'
                }`}
              >
                <span className="text-xl">{type.icon}</span>
                <span className="text-[8px] font-black uppercase tracking-tighter text-center">{type.label}</span>
              </button>
            ))}
          </div>
          
          {activityTypeKey === 'custom' && (
            <input 
              type="text" 
              autoFocus
              value={activityTypeCustom}
              onChange={e => setActivityTypeCustom(e.target.value)}
              placeholder="What are you planning?"
              className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 outline-none focus:border-sky-400 transition-all animate-in slide-in-from-top-2"
            />
          )}
        </section>

        {/* DETAILS */}
        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
            <MessageSquare size={14} /> Details (optional)
          </label>
          <textarea 
            value={details}
            onChange={e => setDetails(e.target.value)}
            placeholder="Add notes... e.g., movie name, place, friends, plan"
            className="w-full h-32 p-6 rounded-[2.5rem] bg-slate-50 border border-slate-100 text-slate-700 font-bold text-sm outline-none focus:border-sky-400 transition-all resize-none"
          />
        </section>

        {/* DATE & TIME */}
        <div className="grid grid-cols-1 gap-8">
           <section className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                <Calendar size={14} /> Date
              </label>
              <div 
                className="relative p-5 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-between"
                onClick={() => dateInputRef.current?.showPicker()}
              >
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-sky-500">
                      <Calendar size={20} />
                   </div>
                   <p className="text-sm font-black text-slate-700">{new Date(date).toLocaleDateString()}</p>
                </div>
                <ChevronRight size={20} className="text-slate-300" />
                <input ref={dateInputRef} type="date" value={date} onChange={e => setDate(e.target.value)} className="absolute inset-0 opacity-0 pointer-events-none" />
              </div>
           </section>

           <section className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                <Clock size={14} /> Planned Time (optional)
              </label>
              <div 
                className="relative p-5 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-between"
                onClick={() => timeInputRef.current?.showPicker()}
              >
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-sky-500">
                      <Clock size={20} />
                   </div>
                   <p className="text-sm font-black text-slate-700">{startTime || 'Anytime'}</p>
                </div>
                <ChevronRight size={20} className="text-slate-300" />
                <input ref={timeInputRef} type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="absolute inset-0 opacity-0 pointer-events-none" />
              </div>
           </section>
        </div>

        <div className="pb-20" />
      </main>
    </div>
  );
};

export default LeisureForm;