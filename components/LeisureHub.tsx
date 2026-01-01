import React, { useMemo, useState } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Coffee, 
  Sparkles, 
  Calendar,
  Sun,
  Layout,
  Clock,
  Check,
  MoreVertical,
  MessageSquare
} from 'lucide-react';
import { LeisureEntry, Subject } from '../types';
import { LEISURE_ACTIVITY_TYPES } from '../constants';
import LeisureForm from './LeisureForm';
import EmptyState from './EmptyState';

interface LeisureHubProps {
  entries: LeisureEntry[];
  onBack: () => void;
  onAddLeisure: (entry: LeisureEntry) => void;
  onUpdateLeisure: (entry: LeisureEntry) => void;
  onDeleteLeisure: (id: string) => void;
}

const LeisureHub: React.FC<LeisureHubProps> = ({ 
  entries, 
  onBack, 
  onAddLeisure, 
  onUpdateLeisure,
  onDeleteLeisure 
}) => {
  const [view, setView] = useState<'main' | 'add' | 'edit'>('main');
  const [editingEntry, setEditingEntry] = useState<LeisureEntry | null>(null);

  const activeEntries = useMemo(() => entries.filter(e => e.status === 'pending'), [entries]);
  const completedTodayCount = useMemo(() => 
    entries.filter(e => e.status === 'completed' && new Date(e.date).toDateString() === new Date().toDateString()).length
  , [entries]);

  const groupedByDate = useMemo(() => {
    const groups: Record<string, LeisureEntry[]> = {};
    const sorted = [...entries].sort((a, b) => b.date - a.date);
    
    sorted.forEach(entry => {
      const dateKey = new Date(entry.date).toDateString();
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(entry);
    });
    return groups;
  }, [entries]);

  const handleToggleStatus = (entry: LeisureEntry) => {
    onUpdateLeisure({
      ...entry,
      status: entry.status === 'completed' ? 'pending' : 'completed'
    });
  };

  const handleEdit = (entry: LeisureEntry) => {
    setEditingEntry(entry);
    setView('edit');
  };

  if (view === 'add') {
    return <LeisureForm onSave={(e) => { onAddLeisure(e); setView('main'); }} onCancel={() => setView('main')} />;
  }

  if (view === 'edit' && editingEntry) {
    return <LeisureForm initialData={editingEntry} onSave={(e) => { onUpdateLeisure(e); setView('main'); }} onCancel={() => setView('main')} />;
  }

  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-700 bg-slate-50/20 overflow-x-hidden">
      {/* HEADER */}
      <header className="relative pt-12 pb-16 px-6 bg-gradient-to-br from-sky-300 via-sky-200 to-purple-300 text-slate-800 overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/20 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-200/40 blur-2xl rounded-full -translate-x-20 translate-y-20" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/40 backdrop-blur-md border border-white/60 flex items-center justify-center active:scale-90 transition-all text-slate-600">
            <ChevronLeft size={24} />
          </button>
          <div className="px-4 py-1.5 rounded-full bg-white/40 backdrop-blur-md border border-white/60 text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2 text-slate-700">
            <Sun size={12} className="text-amber-500" />
            Balance Mode
          </div>
          <button onClick={() => setView('add')} className="w-11 h-11 rounded-2xl bg-white/40 backdrop-blur-md border border-white/60 flex items-center justify-center active:scale-90 transition-all text-slate-600">
            <Plus size={24} />
          </button>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-black tracking-tight mb-2 text-slate-900">Leisure</h1>
          <p className="text-sm font-bold text-slate-600/80">Relax, recharge, and enjoy the journey</p>
        </div>
      </header>

      <main className="px-6 -mt-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
        
        {/* OVERVIEW CARDS */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white/80 backdrop-blur-xl p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-sky-500 uppercase tracking-widest">Planned</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{activeEntries.length}</h3>
          </div>
          <div className="bg-white/80 backdrop-blur-xl p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Today</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{completedTodayCount}</h3>
          </div>
          <div className="bg-white/80 backdrop-blur-xl p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-purple-500 uppercase tracking-widest">Balance</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">--</h3>
          </div>
        </div>

        {/* LEISURE LIST */}
        <section className="space-y-10">
          {Object.keys(groupedByDate).length > 0 ? (
            /* Fix: Cast Object.entries to ensure 'items' is inferred as LeisureEntry[] instead of unknown */
            (Object.entries(groupedByDate) as [string, LeisureEntry[]][]).map(([date, items]) => (
              <div key={date} className="space-y-4">
                <div className="flex items-center gap-3 px-2">
                   <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">
                     {new Date(date).toDateString() === new Date().toDateString() ? 'Today' : date}
                   </h3>
                   <div className="h-px flex-1 bg-slate-100" />
                </div>
                
                <div className="space-y-3">
                  {items.map(item => {
                    const activity = LEISURE_ACTIVITY_TYPES.find(a => a.key === item.activityTypeKey);
                    const isCompleted = item.status === 'completed';
                    
                    return (
                      <div 
                        key={item.id}
                        className={`bg-white p-5 rounded-[2.5rem] border-2 transition-all flex items-center justify-between group shadow-sm ${
                          isCompleted ? 'border-sky-500/30 bg-sky-50/10 opacity-70' : 'border-slate-50 hover:border-sky-100'
                        }`}
                        onClick={() => handleEdit(item)}
                      >
                         <div className="flex items-center gap-4 flex-1 min-w-0">
                           <div 
                             className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-slate-50"
                             style={{ backgroundColor: `${activity?.color || '#cbd5e1'}15` }}
                           >
                             {activity?.key === 'custom' ? item.activityTypeCustom?.[0] || '✨' : activity?.icon}
                           </div>
                           <div className="min-w-0">
                             <h4 className={`text-sm font-black text-slate-800 truncate ${isCompleted ? 'line-through opacity-40' : ''}`}>
                               {activity?.key === 'custom' ? item.activityTypeCustom : activity?.label}
                             </h4>
                             <div className="flex items-center gap-2 mt-0.5">
                                {item.plannedStartTime && (
                                  <div className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase tracking-tighter">
                                    <Clock size={10} /> {item.plannedStartTime}
                                  </div>
                                )}
                                {item.details && (
                                  <p className="text-[9px] font-medium text-slate-400 truncate max-w-[150px]">
                                    • {item.details}
                                  </p>
                                )}
                             </div>
                           </div>
                         </div>
                         
                         <button 
                           onClick={(e) => {
                             e.stopPropagation();
                             handleToggleStatus(item);
                           }}
                           className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                             isCompleted 
                               ? 'bg-sky-500 text-white shadow-lg' 
                               : 'bg-slate-50 text-slate-200 border border-slate-100 hover:text-sky-400 hover:bg-sky-50'
                           }`}
                         >
                            <Check size={20} strokeWidth={3} />
                         </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          ) : (
            <EmptyState 
              icon={<Coffee />}
              headline="Rest matters too."
              subtext="Plan a little time to relax today."
              ctaText="Add Leisure Activity"
              onAction={() => setView('add')}
              colorClass="text-sky-400"
            />
          )}
        </section>

        {/* Calm Note */}
        <section className="bg-purple-50/50 p-6 rounded-[2.5rem] border border-purple-100 flex items-start gap-4 mb-20">
          <Sparkles size={18} className="text-purple-400 shrink-0 mt-0.5" />
          <p className="text-[10px] font-bold text-purple-700 leading-relaxed">
            Taking time for hobbies is not losing time. It's sharpening the saw. Nice work for planning your rest.
          </p>
        </section>

      </main>

      {/* QUICK ACTIONS */}
      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <div className="glass-card p-2 rounded-[3.5rem] shadow-2xl border-white flex items-center gap-2 pointer-events-auto backdrop-blur-3xl">
           <button 
            onClick={() => setView('add')}
            className="flex items-center gap-3 px-10 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl active:scale-95 transition-all group"
           >
              <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Rest Step</span>
           </button>
        </div>
      </div>
    </div>
  );
};

export default LeisureHub;