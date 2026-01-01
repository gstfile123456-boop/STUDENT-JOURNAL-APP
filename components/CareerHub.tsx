
import React, { useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Briefcase, 
  Target, 
  Award, 
  Building2, 
  AlertCircle
} from 'lucide-react';
import { CareerGoal, Application, Task, Subject, ApplicationStatus } from '../types';
import EmptyState from './EmptyState';

interface CareerHubProps {
  goals: CareerGoal[];
  applications: Application[];
  tasks: Task[];
  subjects: Subject[];
  onBack: () => void;
  onOpenGoalDetail: (goal: CareerGoal) => void;
  onAddGoal: () => void;
  onAddApplication: () => void;
  onAddTask: () => void;
}

const statusColors: Record<ApplicationStatus, string> = {
  planned: 'bg-slate-100 text-slate-500',
  applied: 'bg-blue-50 text-blue-600',
  interview: 'bg-amber-50 text-amber-600',
  offer: 'bg-emerald-50 text-emerald-600',
  rejected: 'bg-rose-50 text-rose-500',
};

const CareerHub: React.FC<CareerHubProps> = ({ 
  goals, 
  applications, 
  tasks, 
  onBack, 
  onOpenGoalDetail,
  onAddGoal,
  onAddApplication,
  onAddTask
}) => {
  const careerTasks = useMemo(() => tasks.filter(t => t.type === 'career'), [tasks]);
  const interviewTasks = useMemo(() => careerTasks.filter(t => t.title.toLowerCase().includes('interview')), [careerTasks]);
  const activeApplications = applications.filter(a => a.status !== 'rejected' && a.status !== 'offer').length;

  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-500 bg-slate-50/30 overflow-x-hidden">
      {/* CAREER HUB HEADER */}
      <header className="relative pt-12 pb-16 px-6 bg-gradient-to-br from-blue-600 to-teal-400 text-white overflow-hidden">
        <div className="glossy-shine" />
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <Award size={12} className="text-yellow-300" />
            Career Mode
          </div>
          <button onClick={onAddTask} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <Plus size={20} />
          </button>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-black tracking-tight mb-2">Career</h1>
          <p className="text-sm font-medium text-white/80">Every career starts with one small step</p>
        </div>
      </header>

      <main className="px-6 -mt-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
        
        {/* OVERVIEW CARDS */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Goals</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{goals.length}</h3>
          </div>
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-teal-500 uppercase tracking-widest">Active</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{activeApplications}</h3>
          </div>
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Prep</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{interviewTasks.length}</h3>
          </div>
        </div>

        {/* CAREER GOALS SECTION */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Career Goals</h3>
            <button onClick={onAddGoal} className="text-[10px] font-black text-blue-600 uppercase bg-blue-50 px-3 py-1.5 rounded-xl flex items-center gap-2 active:scale-95 transition-all">
              <Plus size={12} /> Add Goal
            </button>
          </div>

          <div className="space-y-4">
            {goals.length > 0 ? (
              goals.map((goal) => (
                <button 
                  key={goal.id} 
                  onClick={() => onOpenGoalDetail(goal)}
                  className="w-full relative p-6 rounded-[2.5rem] bg-white border border-slate-100 shadow-lg flex items-center justify-between group active:scale-[0.98] transition-all text-left"
                >
                  <div className="absolute left-0 top-6 bottom-6 w-1.5 rounded-r-full bg-blue-500 group-hover:w-2 transition-all" />
                  <div className="flex items-center gap-4 flex-1 min-w-0 pl-3">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-500 flex items-center justify-center text-2xl shadow-sm border border-slate-50 transition-transform group-hover:scale-110">
                      <Target size={24} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-lg font-black text-slate-900 tracking-tight truncate">{goal.title}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                        {careerTasks.filter(t => t.status === 'pending').length} items to go
                      </p>
                    </div>
                  </div>
                  <div className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest ${goal.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-50 text-slate-400'}`}>
                    {goal.status}
                  </div>
                </button>
              ))
            ) : (
              <EmptyState 
                icon={<Briefcase />}
                headline="Every career starts small."
                subtext="Add a career goal to begin preparing."
                ctaText="Add Career Goal"
                onAction={onAddGoal}
                colorClass="text-blue-400"
              />
            )}
          </div>
        </section>

        {/* APPLICATION TRACKER SECTION */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Applications</h3>
            <button onClick={onAddApplication} className="text-[10px] font-black text-teal-600 uppercase bg-teal-50 px-3 py-1.5 rounded-xl flex items-center gap-2 active:scale-95 transition-all">
              <Plus size={12} /> Add Track
            </button>
          </div>

          <div className="space-y-4">
            {applications.length > 0 ? (
              applications.map((app) => (
                <div key={app.id} className="p-6 rounded-[2.5rem] bg-white border border-slate-100 shadow-lg flex items-center justify-between group transition-all hover:border-blue-100">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center">
                      <Building2 size={20} />
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-black text-slate-800 truncate">{app.company}</h4>
                      <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{app.role}</p>
                    </div>
                  </div>
                  <div className={`px-4 py-1.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-colors ${statusColors[app.status]}`}>
                    {app.status}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-12 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200">
                <p className="text-xs font-bold text-slate-400 italic">No tracked applications yet.</p>
              </div>
            )}
          </div>
        </section>

        {/* Focus Note */}
        <section className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-100 flex items-start gap-4">
          <AlertCircle size={18} className="text-blue-500 shrink-0 mt-0.5" />
          <p className="text-[10px] font-bold text-blue-700 leading-relaxed">
            Consistency is built through small actions. Career tasks are standard tasks that help you stay organized without the pressure.
          </p>
        </section>

      </main>

      {/* Quick Action Bar */}
      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <div className="glass-card p-2 rounded-[3.5rem] shadow-2xl border-white flex items-center gap-2 pointer-events-auto backdrop-blur-3xl">
           <button 
            onClick={onAddTask}
            className="flex items-center gap-3 px-8 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl active:scale-95 transition-all group"
           >
              <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Career Step</span>
           </button>
           <button 
            onClick={onAddGoal}
            className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center active:scale-95 transition-all border border-blue-100 shadow-sm"
           >
              <Briefcase size={24} />
           </button>
        </div>
      </div>
    </div>
  );
};

export default CareerHub;
