import React from 'react';
import { Plus } from 'lucide-react';

interface EmptyStateProps {
  icon: React.ReactNode;
  headline: string;
  subtext: string;
  ctaText: string;
  onAction: () => void;
  colorClass?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ 
  icon, 
  headline, 
  subtext, 
  ctaText, 
  onAction,
  colorClass = "text-slate-300"
}) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-8 text-center animate-in fade-in zoom-in duration-500">
      <div className={`w-24 h-24 rounded-[3rem] bg-white shadow-xl shadow-slate-200/50 flex items-center justify-center mb-8 border border-slate-50 ${colorClass}`}>
        {/* FIX: Cast to ReactElement<any> to allow dynamic props like 'size' and 'strokeWidth' */}
        {React.cloneElement(icon as React.ReactElement<any>, { size: 40, strokeWidth: 1.5 })}
      </div>
      
      <h3 className="text-xl font-black text-slate-900 tracking-tight mb-2">
        {headline}
      </h3>
      
      <p className="text-sm font-medium text-slate-400 mb-10 leading-relaxed max-w-[240px]">
        {subtext}
      </p>
      
      <button 
        onClick={onAction}
        className="flex items-center gap-3 px-8 py-4 rounded-[2rem] bg-slate-900 text-white shadow-2xl shadow-slate-300 active:scale-95 transition-all group"
      >
        <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
        <span className="text-[11px] font-black uppercase tracking-[0.15em]">{ctaText}</span>
      </button>
    </div>
  );
};

export default EmptyState;