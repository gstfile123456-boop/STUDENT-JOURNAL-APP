
import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, CheckCircle2, Timer, Check, AlertCircle } from 'lucide-react';
import { Task, Subject } from '../types';
import { formatDuration } from '../utils/taskHelpers';

interface FocusModeProps {
  task: Task;
  subject: Subject;
  onClose: () => void;
  onComplete: (id: string) => void;
}

const FocusMode: React.FC<FocusModeProps> = ({ task, subject, onClose, onComplete }) => {
  const [secondsLeft, setSecondsLeft] = useState(task.plannedMinutes * 60);
  const [isActive, setIsActive] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isActive && secondsLeft > 0) {
      timerRef.current = window.setInterval(() => {
        setSecondsLeft(prev => prev - 1);
      }, 1000);
    } else {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (secondsLeft === 0 && !isFinished) {
        setIsFinished(true);
      }
    }
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isActive, secondsLeft, isFinished]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = 1 - (secondsLeft / (task.plannedMinutes * 60));

  const handleExitClick = () => {
    if (isActive || secondsLeft < (task.plannedMinutes * 60)) {
      setShowExitConfirm(true);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in duration-500 overflow-hidden">
      <div className="glossy-shine opacity-[0.03]" />
      
      <button 
        onClick={handleExitClick}
        className="absolute top-12 right-8 w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 active:scale-90 transition-all z-20"
      >
        <X size={24} />
      </button>

      <div className="flex flex-col items-center text-center max-w-sm w-full space-y-12 relative z-10">
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: subject.color }}>
              {subject.name}
            </span>
            <div className="w-1 h-1 rounded-full bg-slate-200" />
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Focus Session</span>
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight px-4">{task.title}</h2>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Planned Duration: {formatDuration(task.plannedMinutes)}
          </p>
        </div>

        {/* Big Timer Display */}
        <div className="relative w-64 h-64 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle cx="128" cy="128" r="120" fill="transparent" stroke="#f8fafc" strokeWidth="6" />
            <circle 
              cx="128" cy="128" r="120" fill="transparent" 
              stroke={subject.color} strokeWidth="10" 
              strokeDasharray={754} 
              strokeDashoffset={754 * (1 - progress)}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-linear opacity-80"
            />
          </svg>
          <div className="relative z-10 flex flex-col items-center">
            {isFinished ? (
               <div className="animate-in zoom-in duration-500 flex flex-col items-center">
                 <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mb-4">
                    <CheckCircle2 size={40} />
                 </div>
                 <p className="text-xl font-black text-slate-900">Session complete</p>
               </div>
            ) : (
              <>
                <p className="text-6xl font-black text-slate-900 tracking-tighter tabular-nums">
                  {formatTime(secondsLeft)}
                </p>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2">Remaining</p>
              </>
            )}
          </div>
        </div>

        {isFinished ? (
          <div className="space-y-4 w-full animate-in slide-in-from-bottom duration-500">
            <button 
              onClick={() => onComplete(task.id)}
              className="w-full py-6 rounded-[2.5rem] bg-emerald-500 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-100 active:scale-95 transition-all flex items-center justify-center gap-3"
            >
              <Check size={20} /> Mark Task Complete
            </button>
            <button 
              onClick={onClose}
              className="w-full py-6 rounded-[2.5rem] bg-slate-50 text-slate-400 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
            >
              Close Focus
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-6 w-full">
            <div className="flex items-center gap-4 w-full">
              <button 
                onClick={() => setIsActive(!isActive)}
                className={`flex-1 h-20 rounded-[2.5rem] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl ${
                  isActive ? 'bg-slate-50 text-slate-600 border border-slate-100' : 'bg-slate-900 text-white shadow-slate-200'
                }`}
              >
                {isActive ? <Pause size={28} /> : <Play size={28} className="fill-current" />}
                <span className="text-sm font-black uppercase tracking-widest">{isActive ? 'Pause' : 'Start'}</span>
              </button>
              
              <button 
                onClick={() => setIsFinished(true)}
                className="w-20 h-20 rounded-[2.5rem] bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-sm border border-emerald-100 active:scale-95 transition-all"
                title="Finish Early"
              >
                <CheckCircle2 size={32} />
              </button>
            </div>

            <div className="flex items-center justify-center gap-3 p-5 bg-slate-50/50 rounded-[2rem] border border-slate-50">
              <Timer size={16} className="text-slate-300" />
              <p className="text-[10px] font-bold text-slate-400 leading-snug">
                This session stays calm. Focus on one step at a time.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Soft Exit Confirmation */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-[250] bg-slate-900/10 backdrop-blur-xl flex items-center justify-center p-8 animate-in fade-in duration-300">
          <div className="bg-white p-10 rounded-[4rem] border border-slate-50 shadow-2xl max-w-xs w-full text-center space-y-8 animate-in zoom-in duration-300">
            <div className="w-20 h-20 bg-amber-50 rounded-[2.5rem] flex items-center justify-center text-amber-500 mx-auto">
              <AlertCircle size={40} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Pause Session?</h3>
              <p className="text-xs font-bold text-slate-400 mt-2 leading-relaxed">
                Your progress is saved. You can come back and finish this focus session anytime.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button 
                onClick={onClose}
                className="w-full py-5 rounded-[2.2rem] bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all"
              >
                Yes, Exit Session
              </button>
              <button 
                onClick={() => setShowExitConfirm(false)}
                className="w-full py-5 rounded-[2.2rem] bg-slate-50 text-slate-400 font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all"
              >
                Stay in Focus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FocusMode;
