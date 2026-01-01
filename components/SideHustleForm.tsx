import React, { useState } from 'react';
import { X, Check, Target, Info, Sparkles } from 'lucide-react';
import { SideHustle, SideHustleType } from '../types';
import { SIDE_HUSTLE_TYPES } from '../constants';

interface SideHustleFormProps {
  initialData?: SideHustle;
  onSave: (hustle: SideHustle) => void;
  onCancel: () => void;
}

const COLORS = [
  '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#f43f5e', '#fb923c', '#f59e0b'
];

const SideHustleForm: React.FC<SideHustleFormProps> = ({ initialData, onSave, onCancel }) => {
  const [name, setName] = useState(initialData?.name || '');
  const [type, setType] = useState<SideHustleType>(initialData?.type || 'content');
  const [description, setDescription] = useState(initialData?.description || '');
  const [color, setColor] = useState(initialData?.color || COLORS[0]);
  const [icon, setIcon] = useState(initialData?.icon || SIDE_HUSTLE_TYPES[0].icon);

  const handleSave = () => {
    if (!name.trim()) return;
    
    const hustle: SideHustle = {
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      name: name.trim(),
      type,
      description: description.trim(),
      color,
      icon,
      status: initialData?.status || 'active',
      createdAt: initialData?.createdAt || Date.now()
    };
    onSave(hustle);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-white flex flex-col animate-in slide-in-from-right duration-500">
      <header className="px-6 pt-12 pb-6 bg-white border-b border-slate-50 flex items-center justify-between">
        <button onClick={onCancel} className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
          <X size={20} />
        </button>
        <h2 className="text-lg font-black text-slate-900 tracking-tight">
          {initialData ? 'Edit Hustle' : 'New Project'}
        </h2>
        <button 
          onClick={handleSave}
          disabled={!name.trim()}
          className="px-6 py-2.5 rounded-2xl bg-slate-900 text-white font-black text-xs uppercase tracking-widest disabled:opacity-30 active:scale-95 transition-all"
        >
          Save
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-8 space-y-10 no-scrollbar max-w-lg mx-auto w-full">
        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Project Name</label>
          <input 
            autoFocus
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. YouTube, Tutoring, Delivery Work"
            className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-lg font-black text-slate-800 outline-none focus:border-emerald-400 transition-all"
          />
        </section>

        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Focus Type</label>
          <div className="grid grid-cols-2 gap-3">
            {SIDE_HUSTLE_TYPES.map(ht => (
              <button 
                key={ht.key}
                onClick={() => { setType(ht.key); setIcon(ht.icon); }}
                className={`p-4 rounded-2xl border-2 flex items-center gap-3 transition-all ${
                  type === ht.key ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-50 bg-white text-slate-600'
                }`}
              >
                <span className="text-xl">{ht.icon}</span>
                <span className="text-[10px] font-black uppercase leading-tight text-left">{ht.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Description (Optional)</label>
          <textarea 
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="What is the main goal of this project?"
            className="w-full h-24 p-5 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-600 outline-none focus:border-emerald-400 transition-all resize-none"
          />
        </section>

        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Identity Color</label>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {COLORS.map(c => (
              <button 
                key={c}
                onClick={() => setColor(c)}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border-4 transition-all shrink-0 ${
                  color === c ? 'border-slate-900 scale-110' : 'border-white opacity-80'
                }`}
                style={{ backgroundColor: c }}
              >
                {color === c && <Check size={16} className="text-white" />}
              </button>
            ))}
          </div>
        </section>

        <div className="bg-emerald-50 p-6 rounded-[2.5rem] border border-emerald-100 flex items-start gap-4">
          <Sparkles size={18} className="text-emerald-500 shrink-0 mt-0.5" />
          <p className="text-[10px] font-bold text-emerald-700 leading-relaxed">
            Side projects grow when you show up. Even 15 minutes counts as a win. Nice work for keeping the momentum alive.
          </p>
        </div>
        
        <div className="pb-20" />
      </main>
    </div>
  );
};

export default SideHustleForm;