import React, { useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight,
  Plus, 
  Rocket, 
  Flame, 
  Coins, 
  Award, 
  Sparkles
} from 'lucide-react';
import { SideHustle, Task, SideHustleType } from '../types';
import EmptyState from './EmptyState';

interface SideHustlesHubProps {
  hustles: SideHustle[];
  tasks: Task[];
  onBack: () => void;
  onOpenHustleDetail: (hustle: SideHustle) => void;
  onAddHustle: () => void;
  onAddTask: () => void;
}

// Fixed type mapping to match SideHustleType defined in types.ts
const typeLabels: Record<SideHustleType, string> = {
  content: 'Content Creation',
  freelance: 'Freelancing',
  product: 'Digital Product',
  learning: 'Learning Skill',
  job: 'Part-Time Jobs',
  teaching: 'Teaching',
  custom: 'Custom Project'
};

// Fixed type color mapping to match SideHustleType defined in types.ts
const typeColors: Record<SideHustleType, string> = {
  content: 'bg-emerald-50 text-emerald-600',
  freelance: 'bg-indigo-50 text-indigo-600',
  product: 'bg-purple-50 text-purple-600',
  learning: 'bg-amber-50 text-amber-600',
  job: 'bg-cyan-50 text-cyan-600',
  teaching: 'bg-rose-50 text-rose-600',
  custom: 'bg-slate-50 text-slate-600'
};

const SideHustlesHub: React.FC<SideHustlesHubProps> = ({ 
  hustles, 
  tasks, 
  onBack, 
  onOpenHustleDetail,
  onAddHustle,
  onAddTask
}) => {
  const activeHustlesCount = hustles.filter(h => h.status === 'active').length;
  const pendingHustleTasks = tasks.filter(t => t.type === 'hustle' && t.status === 'pending').length;
  const consistencyStreak = 12;

  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-500 bg-slate-50/30 overflow-x-hidden">
      {/* HEADER */}
      <header className="relative pt-12 pb-16 px-6 bg-gradient-to-br from-emerald-500 to-teal-400 text-white overflow-hidden">
        <div className="glossy-shine" />
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <Rocket size={12} className="text-yellow-300" />
            Build Mode
          </div>
          <button onClick={onAddHustle} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <Plus size={20} />
          </button>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-black tracking-tight mb-2">Side Hustles</h1>
          <p className="text-sm font-medium text-white/80">Small projects, consistent effort</p>
        </div>
      </header>

      <main className="px-6 -mt-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
        
        {/* OVERVIEW CARDS */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Active</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{activeHustlesCount}</h3>
          </div>
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-teal-500 uppercase tracking-widest">Backlog</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{pendingHustleTasks}</h3>
          </div>
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Streak</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{consistencyStreak}d</h3>
          </div>
        </div>

        {/* CORE SECTION: HUSTLES LIST */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Active Projects</h3>
            <button onClick={onAddHustle} className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1.5 rounded-xl flex items-center gap-2 active:scale-95 transition-all">
              <Plus size={12} /> Add New
            </button>
          </div>

          <div className="space-y-4">
            {hustles.length > 0 ? (
              hustles.map((hustle) => {
                const projectTasks = tasks.filter(t => t.subjectId === hustle.id && t.status === 'pending').length;
                return (
                  <button 
                    key={hustle.id} 
                    onClick={() => onOpenHustleDetail(hustle)}
                    className="w-full relative p-6 rounded-[2.5rem] bg-white border border-slate-100 shadow-lg flex items-center justify-between group active:scale-[0.98] transition-all text-left"
                  >
                    <div className="absolute left-0 top-6 bottom-6 w-1.5 rounded-r-full transition-all group-hover:w-2" style={{ backgroundColor: hustle.color }} />
                    <div className="flex items-center gap-4 flex-1 min-w-0 pl-3">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-slate-50 transition-transform group-hover:scale-110" style={{ backgroundColor: `${hustle.color}10` }}>
                        {hustle.icon}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-lg font-black text-slate-900 tracking-tight truncate">{hustle.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest ${typeColors[hustle.type]}`}>
                            {typeLabels[hustle.type]}
                          </span>
                          <div className="w-1 h-1 rounded-full bg-slate-200" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{projectTasks} steps left</span>
                        </div>
                      </div>
                    </div>
                    <ChevronRight size={20} className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all" />
                  </button>
                );
              })
            ) : (
              <EmptyState 
                icon={<Rocket />}
                headline="Start with one small project."
                subtext="Side projects grow one task at a time."
                ctaText="Add Side Hustle"
                onAction={onAddHustle}
                colorClass="text-emerald-400"
              />
            )}
          </div>
        </section>

        {/* Momentum Note */}
        <section className="bg-orange-50/50 p-6 rounded-[2.5rem] border border-orange-100 flex items-start gap-4">
          <Flame size={18} className="text-orange-500 shrink-0 mt-0.5" />
          <p className="text-[10px] font-bold text-orange-700 leading-relaxed">
            Side projects grow when you show up. Even 15 minutes counts as a win. Nice work for keeping the momentum alive.
          </p>
        </section>

      </main>

      {/* Floating Action Bar */}
      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <div className="glass-card p-2 rounded-[3.5rem] shadow-2xl border-white flex items-center gap-2 pointer-events-auto backdrop-blur-3xl">
           <button 
            onClick={onAddTask}
            className="flex items-center gap-3 px-8 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl active:scale-95 transition-all group"
           >
              <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Build Task</span>
           </button>
           <button 
            onClick={onAddHustle}
            className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center active:scale-95 transition-all border border-emerald-100 shadow-sm"
           >
              <Coins size={24} />
           </button>
        </div>
      </div>
    </div>
  );
};

export default SideHustlesHub;