
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Calendar, 
  CheckCircle2, 
  Clock, 
  MoreVertical, 
  ArrowRight,
  TrendingUp,
  LayoutGrid,
  Zap,
  Star,
  Sparkles
} from 'lucide-react';
import { Task, Subject } from '../types';
import TaskCard from './TaskCard';
import FocusMode from './FocusMode';
import { sortTasks } from '../utils/taskHelpers';

interface WeeklyPlannerProps {
  tasks: Task[];
  subjects: Subject[];
  onBack: () => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
}

const WeeklyPlanner: React.FC<WeeklyPlannerProps> = ({ 
  tasks, 
  subjects, 
  onBack, 
  onUpdateTasks,
  onAddTask,
  onEditTask
}) => {
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [focusingTask, setFocusingTask] = useState<Task | null>(null);

  // Helper to get dates of the selected week
  const weekDates = useMemo(() => {
    const dates = [];
    const today = new Date();
    // Get the Monday of the current week
    const first = today.getDate() - today.getDay() + (today.getDay() === 0 ? -6 : 1);
    const monday = new Date(today.setDate(first));
    monday.setHours(0, 0, 0, 0);
    
    // Offset by week
    monday.setDate(monday.getDate() + (currentWeekOffset * 7));

    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, [currentWeekOffset]);

  const weekRangeLabel = useMemo(() => {
    const start = weekDates[0];
    const end = weekDates[6];
    const options: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric' };
    return `${start.toLocaleDateString('en-US', options)} – ${end.toLocaleDateString('en-US', options)}`;
  }, [weekDates]);

  const handleToggleTask = (taskId: string) => {
    onUpdateTasks(tasks.map(t => 
      t.id === taskId ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t
    ));
  };

  const handleRescheduleTask = (taskId: string) => {
    onUpdateTasks(tasks.map(t => {
      if (t.id === taskId) {
        const d = new Date(t.date);
        d.setDate(d.getDate() + 1);
        return { ...t, date: d.getTime() };
      }
      return t;
    }));
  };

  // Week Summary Metrics
  const weekTasks = useMemo(() => {
    const start = weekDates[0].getTime();
    const end = weekDates[6].getTime() + 86400000;
    return tasks.filter(t => t.date >= start && t.date < end);
  }, [tasks, weekDates]);

  const completedCount = weekTasks.filter(t => t.status === 'completed').length;
  const totalMinutes = weekTasks.reduce((acc, t) => acc + (t.status === 'completed' ? t.plannedMinutes : 0), 0);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;

  const weekProgress = weekTasks.length > 0 
    ? Math.round((completedCount / weekTasks.length) * 100) 
    : 0;

  if (focusingTask) {
    const focusSubject = subjects.find(s => s.id === focusingTask.subjectId) || subjects[0];
    return (
      <FocusMode 
        task={focusingTask}
        subject={focusSubject}
        onClose={() => setFocusingTask(null)}
        onComplete={(id) => {
          handleToggleTask(id);
          setFocusingTask(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-500 bg-slate-50/30">
      <header className="relative pt-12 pb-16 px-6 bg-white border-b border-slate-100 overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-3xl rounded-full translate-x-20 -translate-y-20" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center active:scale-90 transition-all">
            <ChevronLeft size={24} className="text-slate-600" />
          </button>
          
          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-100">
            <TrendingUp size={12} className="text-emerald-500" />
            <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
              Week Progress: {weekProgress}%
            </span>
          </div>

          <button onClick={onAddTask} className="w-11 h-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center active:scale-90 transition-all shadow-xl shadow-slate-200">
            <Plus size={20} />
          </button>
        </div>

        <div className="flex items-center justify-between relative z-10">
          <div>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 mb-1">This Week</h1>
            <p className="text-sm font-bold text-slate-400">{weekRangeLabel}</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setCurrentWeekOffset(prev => prev - 1)}
              className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={() => setCurrentWeekOffset(prev => prev + 1)}
              className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 hover:text-slate-900 transition-colors"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 relative z-20 space-y-12 max-w-lg mx-auto w-full">
        <div className="flex overflow-x-auto gap-3 no-scrollbar pb-2">
          {weekDates.map((date) => {
            const isToday = date.toDateString() === new Date().toDateString();
            const dayTasks = weekTasks.filter(t => new Date(t.date).toDateString() === date.toDateString());
            const doneTasks = dayTasks.filter(t => t.status === 'completed').length;
            
            return (
              <div 
                key={date.getTime()}
                className={`min-w-[70px] flex-1 p-4 rounded-[2.2rem] border-2 transition-all flex flex-col items-center gap-2 ${
                  isToday 
                    ? 'bg-emerald-500 border-emerald-500 text-white shadow-xl shadow-emerald-100 scale-105' 
                    : 'bg-white border-slate-50 text-slate-400'
                }`}
              >
                <span className="text-[10px] font-black uppercase tracking-tighter">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span>
                <span className={`text-lg font-black tracking-tighter ${isToday ? 'text-white' : 'text-slate-800'}`}>{date.getDate()}</span>
                <div className="flex gap-1 mt-1">
                  {dayTasks.length > 0 ? (
                    <div className="flex flex-col items-center">
                      <span className={`text-[8px] font-black uppercase ${isToday ? 'text-white/80' : 'text-slate-300'}`}>{dayTasks.length}t</span>
                      <div className={`h-1 w-4 rounded-full mt-1 ${isToday ? 'bg-white/30' : 'bg-slate-100'}`}>
                        <div 
                          className={`h-full rounded-full ${isToday ? 'bg-white' : 'bg-emerald-500'}`} 
                          style={{ width: `${(doneTasks / dayTasks.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="h-1 w-4 rounded-full mt-1 bg-slate-50" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-12">
          {weekDates.map((date) => {
            const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
            const dayDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            // Requirement: Sort tasks automatically
            const dayTasks = sortTasks(weekTasks.filter(t => new Date(t.date).toDateString() === date.toDateString()));
            const isToday = date.toDateString() === new Date().toDateString();

            return (
              <section key={date.getTime()} className="space-y-6">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-3">
                    <h3 className={`text-xl font-black tracking-tight ${isToday ? 'text-emerald-600' : 'text-slate-900'}`}>
                      {isToday ? 'Today' : dayName}
                    </h3>
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-200" />
                    <span className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{dayDate}</span>
                  </div>
                  {dayTasks.length > 0 && (
                    <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{dayTasks.length} Planned</span>
                  )}
                </div>

                <div className="space-y-4">
                  {dayTasks.length > 0 ? (
                    dayTasks.map((task) => {
                      const subject = subjects.find(s => s.id === task.subjectId) || subjects[0];
                      return (
                        <TaskCard 
                          key={task.id}
                          task={task}
                          subject={subject}
                          allTasks={tasks}
                          onToggle={handleToggleTask}
                          onClick={onEditTask}
                          onReschedule={handleRescheduleTask}
                          onFocusNow={setFocusingTask}
                        />
                      );
                    })
                  ) : (
                    <div className="py-8 px-6 rounded-[2.5rem] bg-slate-50/50 border border-dashed border-slate-200 flex items-center justify-between group hover:border-emerald-200 transition-colors cursor-pointer" onClick={onAddTask}>
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-300">
                          <Plus size={20} />
                        </div>
                        <span className="text-xs font-bold text-slate-400 italic">No tasks planned for {dayName.toLowerCase()}</span>
                      </div>
                      <Plus size={16} className="text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  )}
                </div>
              </section>
            );
          })}
        </div>

        <section className="bg-slate-900 p-10 rounded-[4rem] text-white shadow-2xl relative overflow-hidden">
          <div className="glossy-shine opacity-10" />
          <div className="relative z-10 space-y-8">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-white/10 backdrop-blur-md">
                <Sparkles size={20} className="text-emerald-400" />
              </div>
              <div>
                <h4 className="text-lg font-black tracking-tight">Week Summary</h4>
                <p className="text-[10px] font-black text-white/50 uppercase tracking-[0.2em]">Live Intelligence</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="space-y-2">
                <p className="text-3xl font-black text-white">{completedCount} of {weekTasks.length}</p>
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Tasks Completed</p>
                <div className="h-1.5 w-full bg-white/5 rounded-full mt-4 overflow-hidden">
                   <div className="h-full bg-emerald-400 shadow-[0_0_8px_#10b981]" style={{ width: `${weekProgress}%` }} />
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-3xl font-black text-white">{hours}h {mins}m</p>
                <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">Focus Time Done</p>
                <div className="flex items-center gap-2 mt-4">
                  <TrendingUp size={12} className="text-emerald-400" />
                  <span className="text-[8px] font-black uppercase tracking-tighter text-emerald-400">+12% vs last week</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <div className="glass-card p-2 rounded-[3.5rem] shadow-2xl border-white flex items-center gap-2 pointer-events-auto backdrop-blur-3xl">
           <button 
            onClick={onAddTask}
            className="flex items-center gap-3 px-8 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl active:scale-95 transition-all group"
           >
              <Plus size={20} className="group-hover:rotate-90 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Add Task</span>
           </button>
           <button 
            onClick={() => setCurrentWeekOffset(0)}
            className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center active:scale-95 transition-all border border-emerald-100 shadow-sm"
           >
              <Calendar size={24} />
           </button>
        </div>
      </div>
    </div>
  );
};

export default WeeklyPlanner;
