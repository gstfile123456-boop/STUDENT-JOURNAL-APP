import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Check, 
  Clock, 
  Calendar, 
  Target, 
  StickyNote, 
  Trash2, 
  Copy, 
  ArrowRight,
  Zap,
  Tag,
  AlertCircle,
  ChevronRight,
  Lock
} from 'lucide-react';
import { Task, Subject, TaskPriority, TaskType, Skill } from '../types';

interface TaskFormProps {
  mode: 'add' | 'edit';
  task?: Task;
  subjects: Subject[];
  skills?: Skill[]; // Optional: To show the name of the skill being linked
  fixedType?: TaskType;
  initialSubjectId?: string;
  onSave: (task: Omit<Task, 'id' | 'status'> | Task) => void;
  onDelete?: (id: string) => void;
  onCancel: () => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ 
  mode, 
  task, 
  subjects, 
  skills = [],
  fixedType,
  initialSubjectId,
  onSave, 
  onDelete, 
  onCancel 
}) => {
  const [title, setTitle] = useState(task?.title || '');
  const [subjectId, setSubjectId] = useState(task?.subjectId || initialSubjectId || '');
  const [plannedMinutes, setPlannedMinutes] = useState(task?.plannedMinutes || 30);
  const [date, setDate] = useState(task?.date || Date.now());
  const [startTime, setStartTime] = useState(task?.plannedStartTime || '');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority || 'medium');
  const [type, setType] = useState<TaskType>(fixedType || task?.type || 'study');
  const [notes, setNotes] = useState(task?.notes || '');
  const [error, setError] = useState<string | null>(null);
  
  const timeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fixedType) {
      setType(fixedType);
    }
  }, [fixedType]);

  useEffect(() => {
    if (initialSubjectId && mode === 'add') {
      setSubjectId(initialSubjectId);
    }
  }, [initialSubjectId, mode]);

  const isSkillTask = type === 'skill';
  const linkedSkill = isSkillTask ? skills.find(s => s.id === (task?.skillId || task?.subjectId)) : null;

  useEffect(() => {
    if (!isSkillTask && !subjectId && subjects.length > 0) {
      setSubjectId(subjects[0].id);
    }
  }, [subjects, subjectId, isSkillTask]);

  const isSaveDisabled = !title.trim() || (!isSkillTask && !subjectId);

  const handleSave = () => {
    if (isSaveDisabled) return;

    setError(null);

    const taskData = {
      title: title.trim(),
      subjectId: isSkillTask ? (task?.skillId || subjectId) : subjectId,
      plannedMinutes,
      date,
      plannedStartTime: startTime || undefined,
      priority,
      type,
      notes: notes.trim(),
    };

    if (mode === 'edit' && task) {
      onSave({ ...task, ...taskData });
    } else {
      onSave(taskData as Omit<Task, 'id' | 'status'>);
    }
  };

  const formatTimeToDisplay = (timeStr: string) => {
    if (!timeStr) return "Anytime";
    const [hours, minutes] = timeStr.split(':').map(Number);
    const d = new Date();
    d.setHours(hours, minutes);
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const handleRowClick = () => {
    if (timeInputRef.current) {
      try { timeInputRef.current.showPicker(); } 
      catch (e) { timeInputRef.current.focus(); timeInputRef.current.click(); }
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-white flex flex-col animate-in slide-in-from-right duration-500">
      <header className="sticky top-0 z-10 px-6 pt-8 pb-4 bg-white/80 backdrop-blur-xl flex items-center justify-between border-b border-slate-50">
        <button onClick={onCancel} className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 active:scale-90 transition-transform">
          <X size={20} />
        </button>
        <h2 className="text-lg font-black text-slate-900 tracking-tight">
          {type === 'exam' ? 'Revision Item' : isSkillTask ? 'Skill Action' : mode === 'add' ? 'New Task' : 'Edit Task'}
        </h2>
        <button 
          onClick={handleSave}
          disabled={isSaveDisabled}
          className={`px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            isSaveDisabled ? 'bg-slate-100 text-slate-300' : 'bg-emerald-500 text-white shadow-lg shadow-emerald-100 active:scale-95'
          }`}
        >
          Save
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-8 space-y-10 no-scrollbar max-w-lg mx-auto w-full bg-white">
        {error && (
          <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl flex items-center gap-3 text-rose-600 text-xs font-bold animate-in fade-in zoom-in duration-300">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <section className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Title *</label>
          <input 
            autoFocus
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={type === 'exam' ? "Revision task name..." : isSkillTask ? "Mastery step..." : "Task Title"}
            className="w-full text-2xl font-black text-slate-900 placeholder:text-slate-200 outline-none border-b-2 border-slate-50 focus:border-emerald-400 transition-all py-2 bg-white"
          />
        </section>

        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Tag size={14} /> Domain / Subject
            </label>
            {initialSubjectId && <Lock size={12} className="text-slate-300" />}
          </div>
          
          {isSkillTask ? (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-cyan-50 border-2 border-cyan-100 text-cyan-700">
              <Zap size={18} fill="currentColor" />
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest leading-none">Learning Skill</p>
                <p className="text-sm font-black mt-1">{linkedSkill?.name || "Self Mastery"}</p>
              </div>
            </div>
          ) : initialSubjectId ? (
            <div className="flex items-center gap-4 p-5 rounded-[2rem] bg-slate-50 border-2 border-slate-100">
               <div className="w-12 h-12 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-2xl shadow-sm">
                  {subjects.find(s => s.id === subjectId)?.icon || '📚'}
               </div>
               <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Locked Context</p>
                  <p className="text-sm font-black text-slate-800">{subjects.find(s => s.id === subjectId)?.name}</p>
               </div>
            </div>
          ) : (
            <div className="flex flex-wrap gap-3">
              {subjects.filter(s => !s.isArchived).map(sub => (
                <button 
                  key={sub.id}
                  onClick={() => setSubjectId(sub.id)}
                  className={`px-4 py-2.5 rounded-2xl border-2 flex items-center gap-2 transition-all active:scale-95 ${
                    subjectId === sub.id 
                      ? 'border-slate-900 bg-slate-900 text-white shadow-xl shadow-slate-200' 
                      : 'border-slate-50 bg-white text-slate-500 hover:border-slate-200'
                  }`}
                >
                  <span className="text-sm">{sub.icon}</span>
                  <span className="text-xs font-black">{sub.name}</span>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-8">
          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
              <Calendar size={14} /> Schedule
            </label>
            <div className="flex p-1 bg-slate-50 rounded-2xl border border-slate-100">
              {[
                { label: 'Today', date: new Date().getTime() },
                { label: 'Tomorrow', date: new Date().getTime() + 86400000 }
              ].map(d => (
                <button 
                  key={d.label}
                  onClick={() => setDate(d.date)}
                  className={`flex-1 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    new Date(date).toDateString() === new Date(d.date).toDateString() ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
              <Clock size={14} /> Planned Start
            </label>
            <div className="relative group cursor-pointer" onClick={handleRowClick}>
              <div className="flex items-center justify-between p-5 rounded-[2rem] bg-slate-50 border border-slate-100 group-active:scale-[0.98] transition-all hover:bg-slate-100/50">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 shadow-sm">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Global Start</p>
                    <p className={`text-sm font-black transition-colors ${startTime ? 'text-emerald-600' : 'text-slate-700'}`}>
                      {formatTimeToDisplay(startTime)}
                    </p>
                  </div>
                </div>
                <ChevronRight size={20} className="text-slate-300" />
              </div>
              <input ref={timeInputRef} type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10 pointer-events-none" />
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex justify-between px-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
              <Clock size={14} /> Session Duration
            </label>
            <span className="text-xs font-black text-emerald-600">{plannedMinutes} min</span>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[15, 30, 45, 60].map(m => (
              <button key={m} onClick={() => setPlannedMinutes(m)} className={`py-3 rounded-2xl border-2 font-black text-xs transition-all active:scale-95 ${plannedMinutes === m ? 'border-emerald-500 bg-emerald-50 text-emerald-600' : 'border-slate-50 bg-white text-slate-400'}`}>
                {m}m
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
            <StickyNote size={14} /> Revision Notes
          </label>
          <textarea 
            value={notes} 
            onChange={(e) => setNotes(e.target.value)} 
            placeholder="Key topics, links, or goals for this session..." 
            className="w-full h-32 p-6 rounded-[2.5rem] bg-slate-50 border border-slate-100 text-slate-700 font-bold text-sm outline-none focus:border-emerald-400 transition-all resize-none"
          />
        </section>

        {mode === 'edit' && onDelete && (
          <button onClick={() => task && onDelete(task.id)} className="w-full py-5 rounded-3xl bg-rose-50 text-rose-500 font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all">
            <Trash2 size={18} className="inline mr-2" /> Delete Task
          </button>
        )}
        <div className="pb-20" />
      </main>
    </div>
  );
};

export default TaskForm;