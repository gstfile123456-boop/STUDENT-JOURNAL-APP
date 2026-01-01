
import React, { useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Target, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  Briefcase, 
  TrendingUp,
  Sparkles,
  Award
} from 'lucide-react';
import { CareerGoal, Task, Subject } from '../types';
import TaskCard from './TaskCard';

interface CareerGoalDetailProps {
  goal: CareerGoal;
  tasks: Task[];
  subjects: Subject[];
  onBack: () => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteGoal: (id: string) => void;
}

const CareerGoalDetail: React.FC<CareerGoalDetailProps> = ({ 
  goal, 
  tasks, 
  subjects,
  onBack, 
  onUpdateTasks,
  onAddTask,
  onEditTask,
  onDeleteGoal
}) => {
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

  // Logic: In this lightweight demo, career tasks are filtered by type 'career'
  const goalTasks = useMemo(() => tasks.filter(t => t.type === 'career'), [tasks]);
  const completedCount = goalTasks.filter(t => t.status === 'completed').length;

  return (
    <div className="min-h-screen pb-40 relative animate-in slide-in-from-right duration-500 bg-slate-50/30">
      {/* Immersive Header */}
      <header className="relative pt-12 pb-20 px-6 bg-white border-b border-slate-100 overflow-hidden text-slate-900">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center active:scale-90 transition-all text-slate-500">
            <ChevronLeft size={24} />
          </button>
          <button onClick={() => onDeleteGoal(goal.id)} className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center active:scale-90 transition-all border border-rose-100">
            <Trash2 size={20} />
          </button>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-4">
             <div className="w-16 h-16 rounded-[2rem] bg-blue-50 text-blue-500 flex items-center justify-center text-4xl shadow-xl border-2 border-white">
                <Target size={32} />
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-500">Career Goal</p>
                <h1 className="text-3xl font-black tracking-tight">{goal.title}</h1>
             </div>
          </div>

          <p className="text-sm font-bold text-slate-400 leading-relaxed max-w-[280px]">
            {goal.description || "Consistent professional preparation leads to career success."}
          </p>

          <div className="flex flex-wrap gap-4">
             <div className="flex items-center gap-2 px-4 py-2 rounded-2xl border bg-blue-50 border-blue-100 text-blue-600">
                <Award size={14} />
                <span className="text-[10px] font-black uppercase">Active Prep</span>
             </div>
             <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100">
                <Clock size={14} className="text-slate-400" />
                <span className="text-[10px] font-black uppercase text-slate-600">Lvl 2 Experience</span>
             </div>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
         
         {/* Goal Progress Card */}
         <section className="bg-slate-900 p-8 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="glossy-shine opacity-10" />
            <div className="relative z-10 space-y-6">
               <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Preparation Mastery</h3>
                  <Sparkles size={16} className="text-amber-400" />
               </div>
               <div className="flex items-baseline gap-2">
                  <h2 className="text-5xl font-black tracking-tighter">
                     {goalTasks.length > 0 ? Math.round((completedCount / goalTasks.length) * 100) : 0}%
                  </h2>
                  <p className="text-xs font-bold text-white/40">Readiness score</p>
               </div>
               <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-400 shadow-[0_0_12px_#3b82f6]" 
                    style={{ width: `${goalTasks.length > 0 ? (completedCount / goalTasks.length) * 100 : 0}%` }} 
                  />
               </div>
            </div>
         </section>

         {/* Career Tasks Section */}
         <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
               <h3 className="text-xl font-black text-slate-900 tracking-tight">Career Queue</h3>
               <button onClick={onAddTask} className="text-[10px] font-black text-blue-600 uppercase bg-blue-50 px-3 py-1.5 rounded-xl">Add Task</button>
            </div>

            <div className="space-y-4">
               {goalTasks.length > 0 ? goalTasks.map((task) => {
                  const subject = subjects.find(s => s.id === task.subjectId) || subjects[0];
                  return (
                    <TaskCard 
                      key={task.id}
                      task={task}
                      subject={subject}
                      onToggle={handleToggleTask}
                      onClick={onEditTask}
                      onReschedule={handleRescheduleTask}
                    />
                  );
               }) : (
                  <div className="py-12 text-center bg-white rounded-[2.5rem] border border-slate-100 flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-[2rem] bg-slate-50 text-slate-300 flex items-center justify-center">
                      <Plus size={32} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-800">No Career Tasks</h4>
                      <p className="text-[10px] font-bold text-slate-400 mt-1">Start by adding a resume update or networking task.</p>
                    </div>
                  </div>
               )}
            </div>
         </section>

         {/* Tip Card */}
         <section className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-100 flex items-start gap-4">
           <TrendingUp size={18} className="text-blue-500 shrink-0 mt-0.5" />
           <p className="text-[10px] font-bold text-blue-700 leading-relaxed">
             Networking is the most effective career preparation tool. Try to schedule at least two "outreach" tasks per week.
           </p>
         </section>
      </main>

      {/* Floating Action Bar */}
      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <button 
          onClick={onAddTask}
          className="flex items-center gap-3 px-10 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl pointer-events-auto active:scale-95 transition-all group"
        >
          <Plus size={20} className="group-hover:rotate-90 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Add Career Item</span>
        </button>
      </div>
    </div>
  );
};

export default CareerGoalDetail;
