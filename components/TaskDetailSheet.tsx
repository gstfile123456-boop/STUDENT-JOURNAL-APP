
import React, { useState } from 'react';
import { 
  X, 
  Clock, 
  Calendar, 
  StickyNote, 
  Trash2, 
  Check, 
  Save, 
  ChevronRight,
  Zap,
  Target,
  Briefcase
} from 'lucide-react';
import { Task, Subject, TaskPriority } from '../types';

interface TaskDetailSheetProps {
  task: Task;
  subject: Subject;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, updates: Partial<Task>) => void;
  onDelete: (id: string) => void;
}

const TaskDetailSheet: React.FC<TaskDetailSheetProps> = ({ 
  task, 
  subject, 
  isOpen, 
  onClose, 
  onUpdate, 
  onDelete 
}) => {
  const [plannedTime, setPlannedTime] = useState(task.plannedMinutes);
  const [priority, setPriority] = useState<TaskPriority>(task.priority);
  const [notes, setNotes] = useState(task.notes || '');

  if (!isOpen) return null;

  const handleSave = () => {
    onUpdate(task.id, { 
      plannedMinutes: plannedTime, 
      priority, 
      notes: notes.trim() 
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center px-4 pb-4 animate-in fade-in duration-300">
      <div 
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-md" 
        onClick={onClose}
      />
      
      <div className="relative w-full max-w-lg bg-white rounded-[3.5rem] shadow-2xl p-8 overflow-hidden animate-in slide-in-from-bottom duration-500">
        <div className="glossy-shine opacity-5" />
        
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div className="flex-1 mr-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: subject.color }}>
                {subject.name}
              </span>
              <div className="px-2 py-0.5 rounded-lg bg-slate-50 text-[8px] font-black text-slate-400 uppercase">
                {task.type}
              </div>
            </div>
            <h2 className="text-2xl font-black text-slate-900 leading-tight">{task.title}</h2>
          </div>
          <button 
            onClick={onClose}
            className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center hover:bg-slate-100 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Form Body */}
        <div className="space-y-8">
          {/* Time Picker */}
          <section className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Clock size={14} /> Planned Duration
              </label>
              <span className="text-sm font-black text-emerald-600">{plannedTime} min</span>
            </div>
            <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
              <input 
                type="range" 
                min="5" 
                max="180" 
                step="5"
                value={plannedTime}
                onChange={(e) => setPlannedTime(Number(e.target.value))}
                className="w-full h-2 bg-emerald-100 rounded-full appearance-none accent-emerald-500 cursor-pointer"
              />
              <div className="flex justify-between mt-3 text-[9px] font-bold text-slate-300 uppercase tracking-tighter">
                <span>5m</span>
                <span>60m</span>
                <span>120m</span>
                <span>180m</span>
              </div>
            </div>
          </section>

          {/* Priority Picker */}
          <section className="space-y-3">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <Target size={14} /> Priority Level
            </label>
            <div className="flex p-1.5 bg-slate-50 rounded-3xl border border-slate-100">
              {(['low', 'medium', 'high'] as TaskPriority[]).map((p) => (
                <button 
                  key={p}
                  onClick={() => setPriority(p)}
                  className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    priority === p 
                    ? 'bg-white text-slate-900 shadow-sm' 
                    : 'text-slate-400 hover:text-slate-600'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </section>

          {/* Notes */}
          <section className="space-y-3">
            <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-2">
              <StickyNote size={14} /> Notes
            </label>
            <textarea 
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What needs to be achieved in this session?"
              className="w-full h-32 p-6 rounded-[2.5rem] bg-slate-50 border border-slate-100 text-slate-700 font-bold text-sm outline-none focus:border-emerald-400 transition-all resize-none"
            />
          </section>

          {/* Actions */}
          <div className="flex gap-4 pt-4">
            <button 
              onClick={() => onDelete(task.id)}
              className="w-16 h-16 rounded-[2rem] bg-rose-50 text-rose-500 flex items-center justify-center hover:bg-rose-100 transition-colors shrink-0"
            >
              <Trash2 size={24} />
            </button>
            <button 
              onClick={handleSave}
              className="flex-1 py-5 rounded-[2.5rem] bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all"
            >
              <Save size={18} /> Update Task
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDetailSheet;
