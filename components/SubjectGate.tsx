import React from 'react';
import { BookOpen, Plus, LayoutGrid, X, ArrowRight } from 'lucide-react';

interface SubjectGateProps {
  onAdd: () => void;
  onCancel: () => void;
}

const SubjectGate: React.FC<SubjectGateProps> = ({ onAdd, onCancel }) => {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 animate-in fade-in duration-500">
      <div className="bg-aura"></div>
      <div className="bg-aura-bottom"></div>
      
      <div className="max-w-sm w-full bg-white rounded-[4rem] p-10 shadow-2xl border border-slate-50 relative overflow-hidden text-center flex flex-col items-center gap-10">
        <div className="glossy-shine opacity-5" />
        
        <div className="relative">
          <div className="w-24 h-24 rounded-[3rem] bg-emerald-50 text-emerald-500 flex items-center justify-center shadow-xl shadow-emerald-100 border border-emerald-100 animate-pulse">
            <LayoutGrid size={48} strokeWidth={1.5} />
          </div>
          <div className="absolute -bottom-2 -right-2 w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center shadow-lg border-2 border-white">
            <Plus size={20} />
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">
            Add subjects to start
          </h2>
          <p className="text-sm font-medium text-slate-400 leading-relaxed px-4">
            Create your subjects first, then you can plan study and exams.
          </p>
        </div>

        <div className="w-full space-y-4">
          <button 
            onClick={onAdd}
            className="w-full py-5 rounded-[2.5rem] bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all group"
          >
            Add Subject
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
          
          <button 
            onClick={onCancel}
            className="w-full py-5 rounded-[2.5rem] bg-slate-50 text-slate-400 font-black text-xs uppercase tracking-[0.2em] active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <X size={16} /> Not now
          </button>
        </div>

        <div className="pt-4 border-t border-slate-50 w-full flex items-center justify-center gap-2">
          <BookOpen size={14} className="text-slate-200" />
          <span className="text-[10px] font-black text-slate-200 uppercase tracking-widest">Academy Setup</span>
        </div>
      </div>
    </div>
  );
};

export default SubjectGate;