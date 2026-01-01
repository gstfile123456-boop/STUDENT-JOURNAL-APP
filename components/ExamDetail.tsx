import React, { useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Calendar, 
  Target, 
  Clock,
  Sparkles,
  Award,
  Trash2,
  BookOpen,
  ChevronRight,
  Tag
} from 'lucide-react';
import { Subject, Task, Exam } from '../types';
import TaskCard from './TaskCard';

interface ExamDetailProps {
  exam: Exam;
  subjects: Subject[];
  tasks: Task[];
  onBack: () => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onAddTask: (linkedExamId?: string, subjectId?: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteExam: (id: string) => void;
}

const ExamDetail: React.FC<ExamDetailProps> = ({ 
  exam, 
  subjects, 
  tasks, 
  onBack, 
  onUpdateTasks,
  onAddTask,
  onEditTask,
  onDeleteExam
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

  const mainDaysRemaining = Math.ceil((exam.examDate - Date.now()) / (1000 * 60 * 60 * 24));
  
  const examTasks = useMemo(() => tasks.filter(t => 
    t.type === 'exam' && (t.linkedExamId === exam.id || exam.subjectIds.includes(t.subjectId))
  ), [tasks, exam]);

  const completedCount = examTasks.filter(t => t.status === 'completed').length;
  const associatedSubjects = subjects.filter(s => exam.subjectIds.includes(s.id));

  return (
    <div className="min-h-screen pb-40 relative animate-in slide-in-from-right duration-500 bg-slate-50/30 overflow-x-hidden">
      <header className="relative pt-12 pb-20 px-6 bg-white border-b border-slate-100 overflow-hidden text-slate-900">
        <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/5 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center active:scale-90 transition-all text-slate-500">
            <ChevronLeft size={24} />
          </button>
          <div className="px-4 py-1.5 rounded-full bg-blue-50 text-[10px] font-black uppercase tracking-widest text-blue-600 border border-blue-100 flex items-center gap-2">
            <Award size={12} />
            Exam Intelligence
          </div>
          <button onClick={() => onDeleteExam(exam.id)} className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center active:scale-90 transition-all border border-rose-100 shadow-sm shadow-rose-100/20">
            <Trash2 size={20} />
          </button>
        </div>

        <div className="relative z-10">
            <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.25em] mb-2">Schedule Module</p>
            <h1 className="text-4xl font-black tracking-tight mb-4">{exam.title}</h1>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-100">
                <Calendar size={14} className="text-blue-500" />
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                   {new Date(exam.examDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
                </span>
              </div>
              <div className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest ${mainDaysRemaining <= 3 && mainDaysRemaining >= 0 ? 'bg-rose-50 text-rose-600 animate-pulse' : 'bg-blue-50 text-blue-600'}`}>
                 {mainDaysRemaining < 0 ? "Completed" : mainDaysRemaining === 0 ? "Starting Today" : `${mainDaysRemaining} Days Remaining`}
              </div>
            </div>
        </div>
      </header>

      <main className="px-6 py-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
         
         <section className="bg-slate-900 p-8 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
            <div className="glossy-shine opacity-10" />
            <div className="relative z-10 space-y-6">
               <div className="flex items-center justify-between">
                  <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-white/50">Revision Progress</h3>
                  <Sparkles size={16} className="text-amber-400" />
               </div>
               <div className="flex items-baseline gap-2">
                  <h2 className="text-5xl font-black tracking-tighter">
                     {examTasks.length > 0 ? Math.round((completedCount / examTasks.length) * 100) : 0}%
                  </h2>
                  <p className="text-xs font-bold text-white/40">Readiness Score</p>
               </div>
               <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-400 shadow-[0_0_12px_#10b981] transition-all duration-1000 ease-out" 
                    style={{ width: `${examTasks.length > 0 ? (completedCount / examTasks.length) * 100 : 0}%` }} 
                  />
               </div>
            </div>
         </section>

         {/* SUBJECT BREAKDOWN */}
         <section className="space-y-6">
           <div className="flex items-center justify-between px-2">
             <h3 className="text-xl font-black text-slate-900 tracking-tight">Subject Schedules</h3>
             <Target size={16} className="text-slate-300" />
           </div>
           
           <div className="space-y-4">
             {associatedSubjects.map(sub => {
               const override = exam.overrides?.find(o => o.subjectId === sub.id);
               const subjectTasksCount = examTasks.filter(t => t.subjectId === sub.id).length;
               
               return (
                 <div key={sub.id} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6 transition-all hover:shadow-md">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-4">
                         <div className="w-12 h-12 rounded-[1.5rem] flex items-center justify-center text-3xl shadow-sm border border-slate-50" style={{ backgroundColor: `${sub.color}15` }}>
                           {sub.icon}
                         </div>
                         <div>
                            <h4 className="text-sm font-black text-slate-800">{sub.name}</h4>
                            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                               {override?.subjectExamDate 
                                ? new Date(override.subjectExamDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                : 'Main Date'}
                                {override?.subjectExamTime && ` • ${override.subjectExamTime}`}
                            </p>
                         </div>
                      </div>
                      <button 
                        onClick={() => onAddTask(exam.id, sub.id)}
                        className="p-3 rounded-2xl bg-slate-50 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-all active:scale-90"
                        title="Link Task to this Subject"
                      >
                        <Plus size={18} />
                      </button>
                    </div>

                    {override?.topics && override.topics.length > 0 && (
                      <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-50">
                        {override.topics.map((t, idx) => (
                          <div key={idx} className="px-3 py-1.5 rounded-xl bg-slate-50 text-slate-500 text-[9px] font-black uppercase tracking-tight border border-slate-100/50 flex items-center gap-1.5">
                             <Tag size={10} className="text-blue-400" /> {t}
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                       <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">{subjectTasksCount} Revision Items</span>
                       <div className="h-1 flex-1 mx-4 bg-slate-50 rounded-full overflow-hidden">
                          <div className="h-full bg-blue-400 rounded-full transition-all duration-700" style={{ width: `${subjectTasksCount > 0 ? 100 : 0}%` }} />
                       </div>
                    </div>
                 </div>
               );
             })}
           </div>
         </section>

         {/* TASK QUEUE */}
         <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
               <h3 className="text-xl font-black text-slate-900 tracking-tight">Task Queue</h3>
               <button 
                onClick={() => onAddTask(exam.id)} 
                className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1.5 rounded-xl flex items-center gap-2 active:scale-95 transition-all"
               >
                 <Plus size={12} /> Add Item
               </button>
            </div>

            <div className="space-y-4">
               {examTasks.length > 0 ? examTasks.map((task) => {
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
                    />
                  );
               }) : (
                  <div className="py-16 text-center bg-white rounded-[3rem] border border-slate-100 flex flex-col items-center gap-4">
                    <div className="w-16 h-16 rounded-[2rem] bg-slate-50 text-slate-300 flex items-center justify-center">
                      <BookOpen size={32} />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-800">Queue is Empty</h4>
                      <p className="text-[10px] font-bold text-slate-400 mt-1 max-w-[200px] mx-auto">Link revision tasks to this schedule to track your preparation here.</p>
                    </div>
                    <button 
                      onClick={() => onAddTask(exam.id)}
                      className="mt-2 px-6 py-2.5 rounded-2xl bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest"
                    >
                      Create First Task
                    </button>
                  </div>
               )}
            </div>
         </section>
      </main>

      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <button 
          onClick={() => onAddTask(exam.id)}
          className="flex items-center gap-3 px-10 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-2xl pointer-events-auto active:scale-95 transition-all group border-4 border-white"
        >
          <Plus size={20} className="group-hover:rotate-90 transition-transform" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em]">Add Revision Task</span>
        </button>
      </div>
    </div>
  );
};

export default ExamDetail;