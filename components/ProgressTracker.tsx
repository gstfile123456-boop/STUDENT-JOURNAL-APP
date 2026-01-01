import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  LayoutGrid, 
  Target, 
  Zap, 
  Rocket, 
  Sun, 
  ChevronRight,
  TrendingUp,
  Award,
  History
} from 'lucide-react';
import { Task, Subject, TaskType } from '../types';
import { filterTasksByPeriod, formatDuration } from '../utils/taskHelpers';

interface ProgressTrackerProps {
  tasks: Task[];
  subjects: Subject[];
  sideHustles: any[];
  onBack: () => void;
}

const ProgressTracker: React.FC<ProgressTrackerProps> = ({ tasks, subjects, sideHustles, onBack }) => {
  const [period, setPeriod] = useState<'today' | 'week' | 'month'>('week');
  const [showCompletedList, setShowCompletedList] = useState(true);

  const filteredTasks = useMemo(() => filterTasksByPeriod(tasks, period), [tasks, period]);
  
  const metrics = useMemo(() => {
    const total = filteredTasks.length;
    const completed = filteredTasks.filter(t => t.status === 'completed').length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    const plannedMins = filteredTasks.reduce((acc, t) => acc + t.plannedMinutes, 0);
    const completedMins = filteredTasks.filter(t => t.status === 'completed').reduce((acc, t) => acc + t.plannedMinutes, 0);
    
    return { total, completed, rate, plannedMins, completedMins };
  }, [filteredTasks]);

  const categoryBreakdown = useMemo(() => {
    const types: TaskType[] = ['study', 'exam', 'skill', 'hustle', 'leisure'];
    return types.map(type => {
      const typeTasks = filteredTasks.filter(t => t.type === type);
      const total = typeTasks.length;
      const completed = typeTasks.filter(t => t.status === 'completed').length;
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { type, total, completed, rate };
    }).filter(cat => cat.total > 0);
  }, [filteredTasks]);

  const subjectBreakdown = useMemo(() => {
    const studyTasks = filteredTasks.filter(t => t.type === 'study');
    const subjectIds = Array.from(new Set(studyTasks.map(t => t.subjectId)));
    
    return subjectIds.map(sid => {
      const sub = subjects.find(s => s.id === sid);
      const subTasks = studyTasks.filter(t => t.subjectId === sid);
      const total = subTasks.length;
      const completed = subTasks.filter(t => t.status === 'completed').length;
      const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
      return { name: sub?.name || 'Unknown', icon: sub?.icon || '📚', color: sub?.color || '#cbd5e1', total, completed, rate };
    }).sort((a, b) => b.rate - a.rate);
  }, [filteredTasks, subjects]);

  const getCategoryLabel = (type: TaskType) => {
    switch (type) {
      case 'study': return { label: 'Study Hub', icon: <Target size={14} />, color: 'bg-emerald-500' };
      case 'exam': return { label: 'Exam Prep', icon: <Target size={14} />, color: 'bg-amber-500' };
      case 'skill': return { label: 'Skills Lab', icon: <Zap size={14} />, color: 'bg-indigo-500' };
      case 'hustle': return { label: 'Side Hustle', icon: <Rocket size={14} />, color: 'bg-orange-500' };
      case 'leisure': return { label: 'Leisure', icon: <Sun size={14} />, color: 'bg-sky-400' };
      default: return { label: type, icon: <LayoutGrid size={14} />, color: 'bg-slate-400' };
    }
  };

  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-500 bg-slate-50/30 overflow-x-hidden">
      <header className="sticky top-0 z-50 px-6 pt-12 pb-6 bg-white/80 backdrop-blur-3xl border-b border-slate-100 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="text-center">
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-1">Live Feed</p>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Progress Tracker</h1>
          </div>
          <div className="w-11" />
        </div>

        <div className="flex p-1 bg-slate-100 rounded-2xl border border-slate-200">
          {(['today', 'week', 'month'] as const).map(p => (
            <button 
              key={p}
              onClick={() => setPeriod(p)}
              className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                period === p ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </header>

      <main className="px-6 py-8 space-y-10 max-w-lg mx-auto w-full">
        {/* SUMMARY CARDS */}
        <section className="grid grid-cols-2 gap-4">
          <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-white flex flex-col justify-between gap-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Completed</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black text-slate-900 tracking-tighter">{metrics.completed}</span>
              <span className="text-xs font-bold text-slate-300">/ {metrics.total}</span>
            </div>
          </div>
          <div className="bg-white p-6 rounded-[2.5rem] shadow-xl border border-white flex flex-col justify-between gap-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Success Rate</p>
            <div className="flex items-center justify-between">
              <span className="text-4xl font-black text-slate-900 tracking-tighter">{metrics.rate}%</span>
              <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center">
                <TrendingUp size={20} className="text-emerald-500" />
              </div>
            </div>
          </div>
        </section>

        {/* TIME SUMMARY */}
        <section className="bg-slate-900 p-8 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
          <div className="glossy-shine opacity-10" />
          <div className="relative z-10 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Focus Efficiency</h3>
              <Award size={18} className="text-amber-400" />
            </div>
            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-3xl font-black text-white">{formatDuration(metrics.completedMins)}</p>
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Productive Time</p>
              </div>
              <div className="space-y-1">
                <p className="text-3xl font-black text-white">{formatDuration(metrics.plannedMins)}</p>
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Total Planned</p>
              </div>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-400 shadow-[0_0_10px_#10b981]" 
                style={{ width: `${metrics.rate}%` }} 
              />
            </div>
          </div>
        </section>

        {/* COMPLETED LOGS (LOG MIGRATION) */}
        {metrics.completed > 0 && (
          <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Activity Log</h3>
              <button 
                onClick={() => setShowCompletedList(!showCompletedList)}
                className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1 rounded-lg"
              >
                {showCompletedList ? 'Hide' : 'Show All'}
              </button>
            </div>
            
            {showCompletedList && (
              <div className="space-y-3 animate-in slide-in-from-top-2 duration-300">
                {filteredTasks.filter(t => t.status === 'completed').map(task => (
                  <div key={task.id} className="p-5 bg-white border border-slate-100 rounded-[2.2rem] shadow-sm flex items-center gap-4 group transition-all hover:border-emerald-100">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center shrink-0">
                      <CheckCircle2 size={20} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-black text-slate-800 truncate">{task.title}</h4>
                      <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                        Completed at {new Date(task.completedAt || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="px-3 py-1 rounded-lg bg-slate-50 text-[9px] font-black text-slate-400 uppercase tracking-tighter">
                      {task.type}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* BY CATEGORY */}
        <section className="space-y-6">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Breakdown</h3>
          <div className="bg-white p-2 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-1">
            {categoryBreakdown.length > 0 ? categoryBreakdown.map(cat => {
              const info = getCategoryLabel(cat.type);
              return (
                <div key={cat.type} className="p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center text-white ${info.color}`}>
                        {info.icon}
                      </div>
                      <span className="text-sm font-black text-slate-800">{info.label}</span>
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase">{cat.completed} / {cat.total}</span>
                  </div>
                  <div className="h-2 w-full bg-slate-50 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-1000 ${info.color}`} style={{ width: `${cat.rate}%` }} />
                  </div>
                </div>
              );
            }) : (
              <div className="py-12 text-center text-slate-300 font-bold italic text-sm">No tasks scheduled for this period</div>
            )}
          </div>
        </section>

        {/* STUDY DETAIL */}
        {subjectBreakdown.length > 0 && (
          <section className="space-y-6">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Academic Mastery</h3>
            <div className="space-y-3">
              {subjectBreakdown.map(sub => (
                <div key={sub.name} className="bg-white p-5 rounded-[2rem] border border-slate-100 shadow-sm flex items-center justify-between gap-6">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl bg-slate-50 border border-slate-100">
                      {sub.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-black text-slate-800 truncate">{sub.name}</h4>
                      <div className="h-1 w-full bg-slate-100 rounded-full mt-2 overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-1000" style={{ width: `${sub.rate}%`, backgroundColor: sub.color }} />
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-slate-900">{sub.rate}%</p>
                    <p className="text-[8px] font-bold text-slate-400 uppercase">{sub.completed} of {sub.total}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default ProgressTracker;