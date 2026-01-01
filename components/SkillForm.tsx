
import React, { useState } from 'react';
import { 
  X, 
  ChevronRight, 
  Check, 
  Plus, 
  Trash2, 
  Book, 
  Youtube, 
  Globe, 
  Code, 
  Users, 
  Notebook,
  Sparkles,
  Zap
} from 'lucide-react';
import { Skill, SkillFrequency, SkillResource } from '../types';

interface SkillFormProps {
  onSave: (skill: Skill, firstTaskTitle?: string) => void;
  onCancel: () => void;
}

const SUGGESTED_SKILLS = [
  { name: 'AI / ML Study', icon: '🤖', color: '#8b5cf6' },
  { name: 'Finance Reading', icon: '📈', color: '#10b981' },
  { name: 'Creative Writing', icon: '✍️', color: '#f59e0b' },
  { name: 'Crypto Market', icon: '🪙', color: '#f97316' },
  { name: 'Stock Market', icon: '📊', color: '#3b82f6' },
  { name: 'Options Trading', icon: '📉', color: '#06b6d4' },
  { name: 'Coding', icon: '💻', color: '#6366f1' },
  { name: 'Design', icon: '🎨', color: '#ec4899' },
  { name: 'Public Speaking', icon: '🎤', color: '#f43f5e' },
  { name: 'Language Learning', icon: '🌐', color: '#14b8a6' },
  { name: 'Fitness', icon: '💪', color: '#84cc16' }
];

const METHODS = [
  { id: 'Books', icon: <Book size={14}/> },
  { id: 'YouTube', icon: <Youtube size={14}/> },
  { id: 'Online Course', icon: <Globe size={14}/> },
  { id: 'Projects', icon: <Code size={14}/> },
  { id: 'Notes', icon: <Notebook size={14}/> },
  { id: 'Community', icon: <Users size={14}/> }
];

const SkillForm: React.FC<SkillFormProps> = ({ onSave, onCancel }) => {
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [customName, setCustomName] = useState('');
  const [color, setColor] = useState('#10b981');
  const [icon, setIcon] = useState('✨');
  
  const [methodTags, setMethodTags] = useState<string[]>([]);
  const [resources, setResources] = useState<SkillResource[]>([]);
  const [resTitle, setResTitle] = useState('');
  
  const [frequency, setFrequency] = useState<SkillFrequency>('daily');
  const [sessionMinutes, setSessionMinutes] = useState(30);
  const [firstTask, setFirstTask] = useState('');

  const handleSelectSuggested = (s: typeof SUGGESTED_SKILLS[0]) => {
    setName(s.name);
    setColor(s.color);
    setIcon(s.icon);
    setStep(2);
  };

  const handleCustomSkill = () => {
    if (!customName.trim()) return;
    setName(customName.trim());
    setStep(2);
  };

  const toggleMethod = (m: string) => {
    setMethodTags(prev => prev.includes(m) ? prev.filter(i => i !== m) : [...prev, m]);
  };

  const addResource = () => {
    if (!resTitle.trim()) return;
    setResources(prev => [...prev, { id: Math.random().toString(36).substr(2, 9), title: resTitle.trim() }]);
    setResTitle('');
  };

  const removeResource = (id: string) => {
    setResources(prev => prev.filter(r => r.id !== id));
  };

  const handleFinalSave = () => {
    const newSkill: Skill = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      color,
      icon,
      status: 'active',
      methodTags,
      resources,
      frequency,
      sessionMinutes,
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    onSave(newSkill, firstTask.trim() || undefined);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-white flex flex-col animate-in slide-in-from-right duration-500">
      <header className="px-6 pt-12 pb-6 bg-white/80 backdrop-blur-xl flex items-center justify-between border-b border-slate-50">
        <button onClick={onCancel} className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
          <X size={20} />
        </button>
        <div className="flex gap-2">
          {[1, 2, 3].map(s => (
            <div key={s} className={`h-1.5 w-6 rounded-full transition-all ${step >= s ? 'bg-emerald-500' : 'bg-slate-100'}`} />
          ))}
        </div>
        <div className="w-10" />
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-10 no-scrollbar max-w-lg mx-auto w-full">
        {step === 1 && (
          <div className="space-y-10 animate-in fade-in duration-500">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Select Skill</h2>
              <p className="text-sm font-medium text-slate-400">What do you want to build next?</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {SUGGESTED_SKILLS.map(s => (
                <button 
                  key={s.name}
                  onClick={() => handleSelectSuggested(s)}
                  className="p-5 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-between group active:scale-[0.98] transition-all"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-2xl">{s.icon}</span>
                    <span className="text-sm font-black text-slate-800">{s.name}</span>
                  </div>
                  <ChevronRight size={18} className="text-slate-300 group-hover:text-emerald-500 transition-colors" />
                </button>
              ))}
            </div>

            <div className="pt-6 border-t border-slate-100 space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Or create custom</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Type skill name..."
                  value={customName}
                  onChange={e => setCustomName(e.target.value)}
                  className="flex-1 px-6 py-4 rounded-2xl bg-white border-2 border-slate-50 text-sm font-bold focus:border-emerald-400 outline-none"
                />
                <button 
                  onClick={handleCustomSkill}
                  className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center active:scale-90 transition-all"
                >
                  <Plus size={24} />
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-10 animate-in fade-in slide-in-from-right duration-500">
            <div className="space-y-2">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Learning Plan</h2>
              <p className="text-sm font-medium text-slate-400">How will you master {name}?</p>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Learning Methods</label>
              <div className="flex flex-wrap gap-2">
                {METHODS.map(m => (
                  <button 
                    key={m.id}
                    onClick={() => toggleMethod(m.id)}
                    className={`px-5 py-2.5 rounded-2xl border-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all ${
                      methodTags.includes(m.id) 
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-600' 
                        : 'bg-white border-slate-50 text-slate-400'
                    }`}
                  >
                    {m.icon} {m.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Resources (Books, Courses, etc.)</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="Title or URL..."
                  value={resTitle}
                  onChange={e => setResTitle(e.target.value)}
                  className="flex-1 px-5 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold focus:border-emerald-400 outline-none"
                />
                <button 
                  onClick={addResource}
                  className="w-12 h-12 rounded-2xl bg-slate-900 text-white flex items-center justify-center"
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="space-y-2">
                {resources.map(r => (
                  <div key={r.id} className="p-4 bg-white rounded-xl border border-slate-100 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-600">{r.title}</span>
                    <button onClick={() => removeResource(r.id)} className="text-slate-300 hover:text-rose-500"><Trash2 size={14}/></button>
                  </div>
                ))}
              </div>
            </div>

            <button 
              onClick={() => setStep(3)}
              className="w-full py-5 rounded-[2.5rem] bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-3"
            >
              Continue <ChevronRight size={18} />
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-10 animate-in fade-in slide-in-from-right duration-500">
             <div className="space-y-2">
              <h2 className="text-3xl font-black text-slate-900 tracking-tight">Final Details</h2>
              <p className="text-sm font-medium text-slate-400">Lock in your commitment.</p>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Practice Frequency</label>
              <div className="flex p-1.5 bg-slate-50 rounded-3xl border border-slate-100">
                {(['daily', 'weekly', 'custom'] as SkillFrequency[]).map(f => (
                  <button 
                    key={f}
                    onClick={() => setFrequency(f)}
                    className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      frequency === f ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex justify-between px-1">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Session Duration</label>
                 <span className="text-xs font-black text-emerald-600">{sessionMinutes} min</span>
              </div>
              <input 
                type="range" min="5" max="120" step="5"
                value={sessionMinutes}
                onChange={e => setSessionMinutes(Number(e.target.value))}
                className="w-full h-2 bg-slate-100 rounded-full appearance-none accent-emerald-500"
              />
            </div>

            <div className="space-y-4 pt-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
                <Sparkles size={14} className="text-amber-500" /> First Next Step (Optional)
              </label>
              <input 
                type="text" 
                placeholder="e.g. Set up development environment..."
                value={firstTask}
                onChange={e => setFirstTask(e.target.value)}
                className="w-full px-6 py-4 rounded-2xl bg-white border-2 border-slate-50 text-sm font-bold focus:border-emerald-400 outline-none"
              />
            </div>

            <button 
              onClick={handleFinalSave}
              className="w-full py-5 rounded-[2.5rem] bg-emerald-500 text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-emerald-100 flex items-center justify-center gap-3 active:scale-95 transition-all"
            >
              <Check size={20} /> Create Skill Hub
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

export default SkillForm;
