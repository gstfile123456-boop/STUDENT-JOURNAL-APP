import React, { useState, useEffect, useMemo } from 'react';
import { 
  ChevronLeft, X, Check, Clock, Calendar, 
  Target, Flame, Star, AlertCircle, Plus, 
  Play, Pause, RefreshCcw, Save, Trash2,
  ChevronRight, LayoutGrid, Timer, Edit3,
  BookOpen, ListTodo, MessageSquare, TrendingUp,
  Sparkles, History, GraduationCap, Brain,
  Zap, Info, ToggleLeft, ToggleRight, BarChart3,
  ClipboardList, Search
} from 'lucide-react';
import { Journal, JournalEntry, Subject, Difficulty, Topic } from '../types';
import { DonutChart, MiniBarChart, DotsProgress } from './Charts';

interface JournalViewProps {
  journal: Journal;
  subjects: Subject[]; // Passed down live from StudyHub
  onBack: () => void;
  onUpdate: (journalId: string, entries: JournalEntry[]) => void;
}

const DIFFICULTY_MULTIPLIERS = {
  easy: 0.8,
  medium: 1.0,
  hard: 1.3
};

const JournalView: React.FC<JournalViewProps> = ({ journal, subjects, onBack, onUpdate }) => {
  const [entries, setEntries] = useState<JournalEntry[]>(journal.entries || []);
  const [activeTab, setActiveTab] = useState<'log' | 'insights'>('log');
  
  // Daily Log Form State
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [autoSplit, setAutoSplit] = useState(false);
  const [targetDays, setTargetDays] = useState(1);
  const [isDone, setIsDone] = useState(false);
  
  // Pomodoro State
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  
  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (timeLeft === 0) {
      clearInterval(interval);
      setIsActive(false);
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft]);

  const planningMetrics = useMemo(() => {
    if (!selectedTopic) return { dailyMinutes: 45, totalAdjusted: 45, multiplier: 1 };
    const diff = selectedTopic.difficulty || 'medium';
    const multiplier = DIFFICULTY_MULTIPLIERS[diff];
    const base = selectedTopic.baseEstMinutes || 45;
    const totalAdjusted = base * multiplier;
    const rawDaily = totalAdjusted / (targetDays || 1);
    const dailyMinutes = Math.round(rawDaily / 5) * 5;
    return { dailyMinutes, totalAdjusted: Math.round(totalAdjusted), multiplier };
  }, [selectedTopic, targetDays]);

  const isHardLimitReached = useMemo(() => {
    const today = new Date().toDateString();
    const hardToday = entries.filter(e => {
      const entryDate = new Date(e.timestamp).toDateString();
      return entryDate === today && e.title.includes('(Hard)');
    }).length;
    return hardToday >= 2;
  }, [entries]);

  const handleAddSession = () => {
    if (!selectedSubject) return;
    const title = selectedTopic 
      ? `${selectedSubject.name}: ${selectedTopic.name} ${selectedTopic.difficulty === 'hard' ? '(Hard)' : ''}` 
      : `${selectedSubject.name} Session`;
    const newEntry: JournalEntry = {
      id: Date.now().toString(),
      title,
      content: isDone ? 'Completed full session' : 'Partial progress logged',
      timestamp: Date.now(),
      completed: isDone,
      duration: planningMetrics.dailyMinutes,
      subjectId: selectedSubject.id
    };
    const updated = [newEntry, ...entries];
    setEntries(updated);
    onUpdate(journal.id, updated);
    setSelectedSubject(null);
    setSelectedTopic(null);
  };

  // --- GUIDED RENDERERS ---

  // A) Daily Study Planner
  const renderDailyLog = () => (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom duration-500">
      <section>
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-4">Focus Domain</h4>
        <div className="flex flex-wrap gap-3">
          {subjects.filter(s => !s.isArchived).map(sub => (
            <button 
              key={sub.id} 
              onClick={() => { setSelectedSubject(sub); setSelectedTopic(null); }}
              className={`px-5 py-3 rounded-2xl flex items-center gap-3 transition-all active:scale-95 border-2 ${
                selectedSubject?.id === sub.id 
                ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-200' 
                : 'bg-white border-slate-100 text-slate-600 hover:border-emerald-200 shadow-sm'
              }`}
            >
              <span className="text-lg">{sub.icon}</span>
              <span className="text-xs font-black">{sub.name}</span>
            </button>
          ))}
        </div>
      </section>

      {selectedSubject && selectedSubject.topics && (
        <section className="animate-in slide-in-from-left duration-300">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 mb-4">Select Chapter</h4>
          <div className="grid grid-cols-1 gap-3">
            {selectedSubject.topics.map(topic => (
              <button 
                key={topic.id}
                onClick={() => setSelectedTopic(topic)}
                className={`p-5 rounded-3xl border-2 flex items-center justify-between transition-all group ${
                  selectedTopic?.id === topic.id ? 'bg-slate-50 border-emerald-500' : 'bg-white border-slate-100'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-3 h-3 rounded-full shadow-[0_0_8px] ${
                    topic.difficulty === 'hard' ? 'bg-rose-500 shadow-rose-200' : 
                    topic.difficulty === 'medium' ? 'bg-amber-400 shadow-amber-200' : 'bg-emerald-400 shadow-emerald-200'
                  }`} />
                  <div className="text-left">
                    <span className="text-sm font-black text-slate-800 block">{topic.name}</span>
                    <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest">Base: {topic.baseEstMinutes}m</span>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-tighter transition-colors ${
                  topic.difficulty === 'hard' ? 'bg-rose-50 text-rose-600' : 
                  topic.difficulty === 'medium' ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-600'
                }`}>
                  {topic.difficulty}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {selectedTopic && (
        <section className="bg-white p-7 rounded-[3rem] border border-slate-100 shadow-2xl shadow-slate-200/50 space-y-7 animate-in zoom-in duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
             <BarChart3 size={80} />
          </div>
          <div className="flex items-center justify-between relative z-10">
            <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-[0.15em] flex items-center gap-2">
              <Sparkles size={14} className="text-yellow-500" />
              Strategic Planning
            </h4>
            <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase ${selectedTopic.difficulty === 'hard' ? 'bg-rose-50 text-rose-500' : 'bg-emerald-50 text-emerald-500'}`}>
              {selectedTopic.difficulty === 'hard' ? 'High Intensity Path' : 'Optimized Path'}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-5 relative z-10">
             <div className="p-5 bg-slate-50 rounded-[2rem] border border-white">
                <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Daily Target</p>
                <div className="flex items-baseline gap-1">
                   <p className="text-3xl font-black text-slate-900">{planningMetrics.dailyMinutes}</p>
                   <span className="text-[10px] font-black text-slate-400 uppercase">Min</span>
                </div>
             </div>
             <div className="p-5 bg-slate-50 rounded-[2rem] border border-white">
                <p className="text-[9px] font-black text-slate-400 uppercase mb-2 tracking-widest">Target Days</p>
                <div className="flex items-center gap-4">
                   <button onClick={() => setTargetDays(Math.max(1, targetDays - 1))} className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center">-</button>
                   <p className="text-2xl font-black text-slate-900">{targetDays}</p>
                   <button onClick={() => setTargetDays(targetDays + 1)} className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center">+</button>
                </div>
             </div>
          </div>
          {selectedTopic.difficulty === 'hard' && isHardLimitReached && (
            <div className="flex items-start gap-3 p-4 bg-amber-50 rounded-2xl border border-amber-100">
               <AlertCircle size={18} className="text-amber-500 mt-0.5 shrink-0" />
               <p className="text-[10px] font-bold text-amber-700 leading-normal">
                 Difficulty Balance: You have 2 Hard sessions today. Retention may be lower.
               </p>
            </div>
          )}
        </section>
      )}

      <section className="flex gap-4">
        <button 
          onClick={handleAddSession}
          disabled={!selectedSubject || !selectedTopic}
          className="flex-1 p-7 rounded-[3rem] bg-slate-900 text-white shadow-2xl flex flex-col items-center justify-center gap-3 active:scale-95 disabled:opacity-20 transition-all"
        >
          <Save size={24} />
          <span className="text-[10px] font-black uppercase tracking-widest">Log into Hub</span>
        </button>
      </section>
    </div>
  );

  // C) Subject Hub (Detailed Progress)
  const renderSubjectHub = () => (
    <div className="space-y-10 animate-in fade-in duration-500">
      {subjects.filter(s => !s.isArchived).map(sub => (
        <div key={sub.id} className="bg-white p-7 rounded-[3rem] border border-slate-50 shadow-xl relative overflow-hidden group">
          <div className="flex justify-between items-start mb-8 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-lg border-2 border-white" style={{ backgroundColor: `${sub.color}15` }}>
                {sub.icon}
              </div>
              <div>
                <h4 className="text-base font-black text-slate-800">{sub.name}</h4>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Curriculum Progress</p>
              </div>
            </div>
            <DonutChart percentage={sub.progress || 0} size={56} strokeWidth={6} color={sub.color} glow={false} label={`${sub.progress || 0}%`} />
          </div>
          <div className="space-y-3 relative z-10">
            {sub.topics?.map(topic => (
              <div key={topic.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-white">
                 <div className="flex items-center gap-3">
                   <div className={`w-2 h-2 rounded-full ${topic.status === 'done' ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                   <div className="flex flex-col">
                      <span className="text-xs font-bold text-slate-600">{topic.name}</span>
                   </div>
                 </div>
                 {topic.status === 'done' && <Check size={14} className="text-emerald-500" />}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  // F) Assignment Tracker
  const renderAssignmentTracker = () => (
    <div className="space-y-8 animate-in zoom-in duration-500">
      <div className="flex items-center justify-between mb-4 px-2">
         <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Drafting Queue</h3>
         <button className="text-emerald-500"><Plus size={20} /></button>
      </div>
      {[
        { title: 'Economics Case Study', sub: 'Economics', due: '3 Days', prog: 45 },
        { title: 'Algorithm Lab Report', sub: 'Coding', due: '12 Hours', prog: 85 }
      ].map((item, i) => (
        <div key={i} className="bg-white p-6 rounded-[2.5rem] border border-slate-50 shadow-xl flex items-center gap-5">
           <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0">
              <ClipboardList size={24} />
           </div>
           <div className="flex-1 min-w-0">
              <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">{item.sub}</p>
              <h4 className="text-sm font-black text-slate-800 truncate mb-3">{item.title}</h4>
              <div className="flex items-center justify-between gap-3">
                 <div className="h-1.5 flex-1 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-emerald-500" style={{ width: `${item.prog}%` }} />
                 </div>
                 <span className="text-[10px] font-black text-emerald-600">{item.prog}%</span>
              </div>
           </div>
           <div className="flex flex-col items-center gap-1 shrink-0">
              <p className="text-[8px] font-black text-rose-500 uppercase tracking-tighter">Due in</p>
              <p className="text-xs font-black text-slate-900 whitespace-nowrap">{item.due}</p>
           </div>
        </div>
      ))}
    </div>
  );

  // General Insights
  const renderInsights = () => (
    <div className="space-y-10 animate-in fade-in duration-500">
      <div className="bg-white p-10 rounded-[4rem] border border-slate-100 shadow-xl text-center relative overflow-hidden">
        <div className="relative z-10">
          <div className="w-20 h-20 rounded-[2.5rem] bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-6">
             <TrendingUp size={36} strokeWidth={3} />
          </div>
          <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">Strategy Efficacy</h3>
          <p className="text-xs font-bold text-slate-400 mb-10 leading-relaxed px-6">
            Your study momentum is currently <span className="text-emerald-500">Peak Flow</span>.
          </p>
          <div className="flex items-end justify-center gap-5 h-40">
            {[30, 60, 45, 90, 70, 85, 95].map((val, i) => (
              <div key={i} className="flex flex-col items-center gap-4">
                 <div className="w-6 bg-gradient-to-t from-indigo-500 to-cyan-300 rounded-full shadow-lg" style={{ height: `${val}%` }} />
                 <span className="text-[9px] font-black text-slate-300">D{i+1}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 relative pb-40 overflow-x-hidden">
      <header className={`relative pt-12 pb-24 px-6 bg-gradient-to-br ${journal.gradient} text-white overflow-hidden`}>
        <div className="glossy-shine" />
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="px-5 py-2 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black uppercase tracking-[0.2em]">
            Precision Hub
          </div>
          <div className="w-12" />
        </div>
        <div className="relative z-10 flex flex-col items-center text-center">
          <div className="w-24 h-24 rounded-[3.5rem] bg-white/20 backdrop-blur-xl border border-white/40 flex items-center justify-center mb-8 shadow-2xl">
             {/* FIX: Cast to ReactElement<any> to allow dynamic props like 'size' */}
             {React.cloneElement(journal.icon as React.ReactElement<any>, { size: 44, className: 'relative z-10' })}
          </div>
          <h1 className="text-4xl font-black tracking-tighter mb-3 drop-shadow-lg">{journal.name}</h1>
          <p className="text-xs font-bold text-white/70 max-w-[280px] leading-relaxed px-4">{journal.purpose}</p>
        </div>
      </header>

      <div className="px-6 -mt-12 relative z-20 max-w-lg mx-auto">
        <div className="glass-card p-8 rounded-[3.5rem] border-white shadow-2xl text-center space-y-2">
           <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Hub Mastery</p>
           <h3 className="text-3xl font-black text-slate-900 tracking-tight">{journal.progress}% Coverage</h3>
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
             {entries.length} detailed logs captured
           </p>
        </div>
      </div>

      <main className="px-6 mt-12 max-w-lg mx-auto">
        <div className="flex p-2 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm mb-12">
           <button 
            onClick={() => setActiveTab('log')}
            className={`flex-1 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-3 ${
              activeTab === 'log' ? 'bg-slate-900 text-white shadow-2xl' : 'text-slate-400'
            }`}
           >
             <Edit3 size={18} /> Guided Log
           </button>
           <button 
            onClick={() => setActiveTab('insights')}
            className={`flex-1 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-3 ${
              activeTab === 'insights' ? 'bg-slate-900 text-white shadow-2xl' : 'text-slate-400'
            }`}
           >
             <BarChart3 size={18} /> Analytics
           </button>
        </div>

        <div className="pb-20">
          {activeTab === 'log' ? (
            <>
              {journal.id === 'dsp' && renderDailyLog()}
              {journal.id === 'swp' && renderSubjectHub()}
              {journal.id === 'at' && renderAssignmentTracker()}
              {!['dsp', 'swp', 'at'].includes(journal.id) && (
                <div className="text-center py-24 opacity-25">
                  <div className="w-20 h-20 rounded-[2.5rem] bg-slate-100 flex items-center justify-center mx-auto mb-6">
                    <History size={40} />
                  </div>
                  <p className="font-black uppercase tracking-[0.2em] text-xs">Module Building...</p>
                </div>
              )}
            </>
          ) : (
            renderInsights()
          )}
        </div>
      </main>

      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <div className="glass-card px-10 py-5 rounded-[3.5rem] shadow-[0_20px_50px_rgba(16,185,129,0.3)] border-white flex items-center gap-12 pointer-events-auto backdrop-blur-3xl">
          <button className="text-slate-300 hover:text-emerald-500 transition-all hover:scale-125 transform">
            <Calendar size={28} />
          </button>
          <button className="w-20 h-20 -mt-16 rounded-[2.5rem] bg-slate-900 text-white flex items-center justify-center shadow-2xl shadow-slate-400 active:scale-90 transition-all border-[6px] border-white group">
            <Sparkles size={36} className="group-hover:rotate-12 transition-transform" />
          </button>
          <button onClick={onBack} className="text-slate-300 hover:text-rose-500 transition-all hover:scale-125 transform">
            <X size={28} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default JournalView;