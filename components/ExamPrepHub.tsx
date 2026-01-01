import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Calendar, 
  Target, 
  Clock, 
  AlertCircle,
  Sparkles,
  ArrowRight,
  TrendingUp,
  Award,
  CheckCircle2,
  ChevronRight,
  LayoutGrid
} from 'lucide-react';
import { Subject, Task, Exam } from '../types';
import TaskCard from './TaskCard';
import ExamForm from './ExamForm';

interface ExamPrepHubProps {
  subjects: Subject[];
  tasks: Task[];
  exams: Exam[];
  onBack: () => void;
  onUpdateExams: (exams: Exam[]) => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onOpenExamDetail: (exam: Exam) => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
}

const ExamPrepHub: React.FC<ExamPrepHubProps> = ({ 
  subjects, 
  tasks, 
  exams, 
  onBack, 
  onUpdateExams, 
  onUpdateTasks,
  onOpenExamDetail,
  onAddTask,
  onEditTask
}) => {
  const [isAddingExam, setIsAddingExam] = useState(false);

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

  const handleSaveNewExam = (newExam: Exam) => {
    onUpdateExams([...exams, newExam]);
    setIsAddingExam(false);
  };

  const examTasks = useMemo(() => tasks.filter(t => t.type === 'exam'), [tasks]);
  
  const nearestExam = useMemo(() => {
    if (exams.length === 0) return null;
    const now = Date.now();
    const upcoming = exams.filter(e => e.examDate >= now);
    if (upcoming.length === 0) return [...exams].sort((a, b) => b.examDate - a.examDate)[0];
    return [...upcoming].sort((a, b) => a.examDate - b.examDate)[0];
  }, [exams]);

  const daysLeft = nearestExam 
    ? Math.ceil((nearestExam.examDate - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  if (isAddingExam) {
    return (
      <ExamForm 
        subjects={subjects}
        onSave={handleSaveNewExam}
        onCancel={() => setIsAddingExam(false)}
      />
    );
  }

  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-500 bg-slate-50/30 overflow-x-hidden">
      <header className="relative pt-12 pb-16 px-6 bg-gradient-to-br from-blue-500 to-teal-400 text-white overflow-hidden">
        <div className="glossy-shine" />
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <Award size={12} className="text-yellow-300" />
            Revision Command
          </div>
          <button onClick={() => setIsAddingExam(true)} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <Plus size={20} />
          </button>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-black tracking-tight mb-2">Exam Prep</h1>
          <p className="text-sm font-medium text-white/80">Strategic schedules and focused study sessions</p>
        </div>
      </header>

      <main className="px-6 -mt-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
        
        {/* STATS */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1">
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Schedules</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{exams.length}</h3>
          </div>
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1">
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Next Nudge</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{daysLeft > 0 ? `${daysLeft}d` : 'Today'}</h3>
          </div>
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1">
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">To Do</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{examTasks.filter(t => t.status === 'pending').length}</h3>
          </div>
        </div>

        {/* UPCOMING EXAMS LIST */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Exam Schedule</h3>
            <button 
              onClick={() => setIsAddingExam(true)}
              className="text-[10px] font-black text-blue-600 uppercase bg-blue-50 px-3 py-1.5 rounded-xl flex items-center gap-2 active:scale-95 transition-all"
            >
              <Plus size={12} /> New Schedule
            </button>
          </div>

          <div className="space-y-4">
            {exams.length > 0 ? [...exams].sort((a, b) => a.examDate - b.examDate).map((exam) => {
              const mainDaysRemaining = Math.ceil((exam.examDate - Date.now()) / (1000 * 60 * 60 * 24));
              const isPassed = mainDaysRemaining < 0;
              const associatedSubjects = subjects.filter(s => exam.subjectIds.includes(s.id));

              return (
                <button 
                  key={exam.id} 
                  onClick={() => onOpenExamDetail(exam)}
                  className="w-full relative p-6 rounded-[2.5rem] bg-white border border-slate-100 shadow-lg flex items-center justify-between group active:scale-[0.98] transition-all text-left overflow-hidden"
                >
                  <div className="absolute left-0 top-0 bottom-0 w-2 bg-blue-500/20" />
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="flex -space-x-3 shrink-0">
                       {associatedSubjects.slice(0, 3).map(s => (
                         <div key={s.id} className="w-11 h-11 rounded-2xl flex items-center justify-center text-xl shadow-sm border-2 border-white bg-slate-50 transition-transform group-hover:scale-110">
                            {s.icon}
                         </div>
                       ))}
                       {associatedSubjects.length > 3 && (
                         <div className="w-11 h-11 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-[10px] font-black border-2 border-white shadow-sm">
                            +{associatedSubjects.length - 3}
                         </div>
                       )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-lg font-black text-slate-900 tracking-tight truncate">{exam.title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <Calendar size={10} className="text-slate-300" />
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {new Date(exam.examDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right ml-4">
                    <p className={`text-xl font-black tracking-tighter ${mainDaysRemaining >= 0 && mainDaysRemaining <= 3 ? 'text-rose-500' : 'text-slate-900'}`}>
                      {isPassed ? 'Archived' : mainDaysRemaining === 0 ? 'Today' : `${mainDaysRemaining}d`}
                    </p>
                    {!isPassed && <p className="text-[8px] font-black text-slate-300 uppercase tracking-[0.2em]">Countdown</p>}
                  </div>
                </button>
              );
            }) : (
              <div className="py-16 text-center bg-white rounded-[3rem] border border-dashed border-slate-200 px-10 flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-[2rem] bg-slate-50 text-slate-200 flex items-center justify-center">
                   <LayoutGrid size={32} />
                </div>
                <div>
                   <h4 className="text-sm font-black text-slate-800">No Schedules Yet</h4>
                   <p className="text-[10px] font-bold text-slate-400 mt-1">Create a schedule with your subjects to start tracking revision tasks.</p>
                </div>
                <button onClick={() => setIsAddingExam(true)} className="mt-2 px-6 py-2.5 rounded-2xl bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest active:scale-95">Add Exam Schedule</button>
              </div>
            )}
          </div>
        </section>

        {/* REVISION TASKS */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Revision Queue</h3>
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-amber-500" />
              <span className="text-[10px] font-black text-amber-600 uppercase tracking-widest">Task Layer</span>
            </div>
          </div>

          <div className="space-y-4">
            {examTasks.length > 0 ? examTasks.map((task) => {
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
                <div className="w-16 h-16 rounded-[2rem] bg-emerald-50 text-emerald-500 flex items-center justify-center">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-800">Revision is Clear</h4>
                  <p className="text-[10px] font-bold text-slate-400 mt-1">Linked exam tasks will appear here automatically.</p>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-100 flex items-start gap-4 mb-20">
          <AlertCircle size={18} className="text-blue-500 shrink-0 mt-0.5" />
          <p className="text-[10px] font-bold text-blue-700 leading-relaxed">
            Separate your high-level schedule from your daily tasks. Use schedules to plan the "when" and tasks to plan the "how".
          </p>
        </section>
      </main>

      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <div className="glass-card p-2 rounded-[3.5rem] shadow-2xl border-white flex items-center gap-2 pointer-events-auto backdrop-blur-3xl">
           <button 
            onClick={onAddTask}
            className="flex items-center gap-3 px-8 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl active:scale-95 transition-all group"
           >
              <Plus size={20} className="group-hover:rotate-90 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Add Revision Task</span>
           </button>
           <button 
            onClick={() => setIsAddingExam(true)}
            className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center active:scale-95 transition-all border border-blue-100 shadow-sm"
           >
              <Target size={24} />
           </button>
        </div>
      </div>
    </div>
  );
};

export default ExamPrepHub;