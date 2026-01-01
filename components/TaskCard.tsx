import React, { useState, useMemo } from 'react';
import { 
  Check, 
  Clock, 
  Target, 
  Briefcase, 
  ArrowRight,
  Rocket,
  Calendar,
  Zap,
  AlertCircle,
  Play,
  History,
  Moon
} from 'lucide-react';
import { Task, Subject, TaskType } from '@/types';
import { isReadyForFocus, spillsIntoNextDay, isPastPlannedTime, formatDuration } from '@/utils/taskHelpers';

interface TaskCardProps {
  task: Task;
  subject: Subject;
  allTasks?: Task[]; 
  onToggle: (id: string) => void;
  onClick: (task: Task) => void;
  onReschedule: (id: string) => void;
  onFocusNow?: (task: Task) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ 
  task, 
  subject, 
  allTasks = [], 
  onToggle, 
  onClick, 
  onReschedule,
  onFocusNow 
}) => {
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [startX, setStartX] = useState(0);

  const isCompleted = task.status === 'completed';

  const getTypeIcon = (type: TaskType) => {
    switch (type) {
      case 'exam': return <Target size={12} />;
      case 'skill': return <Zap size={12} />;
      case 'career': return <Briefcase size={12} />;
      case 'hustle': return <Rocket size={12} />;
      case 'leisure': return <Calendar size={12} />;
      default: return <Clock size={12} />;
    }
  };

  const getTypeStyles = (type: TaskType) => {
    switch (type) {
      case 'exam': return 'bg-amber-50 text-amber-500';
      case 'skill': return 'bg-cyan-50 text-cyan-500';
      case 'career': return 'bg-indigo-50 text-indigo-500';
      case 'hustle': return 'bg-orange-50 text-orange-500';
      case 'leisure': return 'bg-sky-50 text-sky-500';
      default: return 'bg-emerald-50 text-emerald-500';
    }
  };

  const formatStartTime = (time?: string) => {
    if (!time) return "Anytime";
    const [hours, minutes] = time.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes);
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  // Edge cases labels
  const hasSpillover = useMemo(() => spillsIntoNextDay(task.plannedStartTime, task.plannedMinutes), [task]);
  const hasPassedTime = useMemo(() => isPastPlannedTime(task), [task]);

  const hasOverlapWarning = useMemo(() => {
    if (!task.plannedStartTime || isCompleted) return false;
    const targetStart = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };
    const s1 = targetStart(task.plannedStartTime);
    const e1 = s1 + task.plannedMinutes;

    return allTasks.some(other => {
      if (other.id === task.id || !other.plannedStartTime || other.status === 'completed' || new Date(other.date).toDateString() !== new Date(task.date).toDateString()) return false;
      const s2 = targetStart(other.plannedStartTime);
      const e2 = s2 + other.plannedMinutes;
      return s1 < e2 && s2 < e1;
    });
  }, [task, allTasks, isCompleted]);

  const canFocusNow = useMemo(() => isReadyForFocus(task), [task]);

  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX);
    setIsSwiping(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isSwiping) return;
    const currentX = e.touches[0].clientX;
    const diff = currentX - startX;
    if (diff > 80) setSwipeOffset(80);
    else if (diff < -80) setSwipeOffset(-80);
    else setSwipeOffset(diff);
  };

  const handleTouchEnd = () => {
    if (swipeOffset > 60) onToggle(task.id);
    if (swipeOffset < -60) onReschedule(task.id);
    setSwipeOffset(0);
    setIsSwiping(false);
  };

  return (
    <div className="relative group overflow-hidden rounded-[2rem] animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className={`absolute inset-0 flex items-center justify-between px-6 transition-opacity ${isSwiping ? 'opacity-100' : 'opacity-0'}`}>
        <div className="flex items-center gap-3 text-emerald-500 font-black text-[10px] uppercase tracking-widest">
          <Check size={20} /> Nice work
        </div>
        <div className="flex items-center gap-3 text-amber-500 font-black text-[10px] uppercase tracking-widest">
          Rescheduled <ArrowRight size={20} />
        </div>
      </div>

      <div 
        onClick={() => onClick(task)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{ transform: `translateX(${swipeOffset}px)` }}
        className={`relative z-10 bg-white p-5 rounded-[2rem] border-2 transition-all flex items-center justify-between shadow-sm active:scale-[0.98] ${
          isCompleted ? 'border-emerald-500/30 bg-emerald-50/10' : 'border-slate-50 hover:border-emerald-100'
        }`}
      >
        <div 
          className="absolute left-0 top-3 bottom-3 w-1.5 rounded-r-full transition-all"
          style={{ backgroundColor: subject.color, opacity: isCompleted ? 0.3 : 1 }}
        />

        <div className="flex items-center gap-4 flex-1 min-w-0 pl-3">
          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className={`text-[9px] font-black uppercase tracking-[0.15em] transition-opacity ${isCompleted ? 'opacity-40' : ''}`} style={{ color: subject.color }}>
                {subject.name}
              </span>
              {task.priority === 'high' && !isCompleted && (
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-[0_0_8px_#f43f5e]" />
              )}
              {hasOverlapWarning && (
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 text-amber-600 animate-in fade-in slide-in-from-left-1 duration-500">
                  <AlertCircle size={10} />
                  <span className="text-[8px] font-black uppercase">Overlaps</span>
                </div>
              )}
              {hasSpillover && !isCompleted && (
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-indigo-50 text-indigo-600 animate-in fade-in slide-in-from-left-1 duration-500">
                  <Moon size={10} />
                  <span className="text-[8px] font-black uppercase">Spills into next day</span>
                </div>
              )}
              {hasPassedTime && !isCompleted && !canFocusNow && (
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-50 text-slate-400 animate-in fade-in slide-in-from-left-1 duration-500">
                  <History size={10} />
                  <span className="text-[8px] font-black uppercase">Planned earlier</span>
                </div>
              )}
            </div>
            
            <h4 className={`text-base font-black text-slate-800 truncate transition-all duration-300 ${
              isCompleted ? 'line-through text-slate-300 italic' : ''
            }`}>
              {task.title}
            </h4>

            <div className={`flex items-center gap-3 mt-2 transition-opacity ${isCompleted ? 'opacity-30' : ''}`}>
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl ${getTypeStyles(task.type)}`}>
                {getTypeIcon(task.type)}
                <span className="text-[9px] font-black uppercase tracking-tighter">
                  {formatStartTime(task.plannedStartTime)} • {formatDuration(task.plannedMinutes)}
                </span>
              </div>
              {canFocusNow && onFocusNow && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    onFocusNow(task);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest shadow-lg shadow-slate-200 active:scale-90 transition-all"
                >
                  <Play size={10} className="fill-current" />
                  Focus Now
                </button>
              )}
            </div>
          </div>
        </div>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-all duration-300 active:scale-75 ${
            isCompleted 
              ? 'bg-emerald-500 text-white shadow-[0_8px_20px_-5px_rgba(16,185,129,0.5)] scale-100' 
              : 'bg-slate-50 text-slate-200 border border-slate-100 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-400'
          }`}
        >
          <Check size={28} strokeWidth={3} className={`transition-all duration-300 ${isCompleted ? 'scale-100 opacity-100 rotate-0' : 'scale-0 opacity-0 rotate-12'}`} />
          {!isCompleted && <div className="w-6 h-6 rounded-full border-2 border-slate-100" />}
        </button>
      </div>
    </div>
  );
};

export default TaskCard;