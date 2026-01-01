
import React from 'react';
import { Category } from '../types';

interface CategoryCardProps {
  category: Category;
  onClick: () => void;
}

const CategoryCard: React.FC<CategoryCardProps> = ({ category, onClick }) => {
  return (
    <button 
      onClick={onClick}
      className={`relative group w-full p-5 rounded-[2rem] bg-gradient-to-br ${category.gradient} overflow-hidden shadow-xl shadow-slate-200/50 transform active:scale-95 transition-all duration-300 text-left border border-white/40 hover:-translate-y-1`}
    >
      <div className="glossy-shine" />
      
      {/* Badge */}
      {category.badge && (
        <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-white/40 backdrop-blur-md border border-white/60 text-[9px] font-black uppercase tracking-tighter text-slate-800">
          {category.badge}
        </div>
      )}

      {/* Icon Circle */}
      <div className="mb-4 w-11 h-11 rounded-2xl bg-white/30 backdrop-blur-lg flex items-center justify-center text-white border border-white/50 shadow-lg group-hover:scale-110 transition-transform duration-500">
        {category.icon}
      </div>

      {/* Title */}
      <h3 className="text-sm font-extrabold text-white mb-5 tracking-tight drop-shadow-sm">
        {category.name}
      </h3>

      {/* Micro Data Bars */}
      <div className="space-y-2 bg-black/5 p-2 rounded-xl backdrop-blur-sm">
        <div className="space-y-1">
          <div className="flex justify-between items-center text-[7px] font-black text-white/90 uppercase">
            <span>Progress</span>
            <span>{category.stats.progress}%</span>
          </div>
          <div className="h-1 w-full bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white rounded-full shadow-[0_0_8px_white] transition-all duration-1000 ease-out" 
              style={{ width: `${category.stats.progress}%` }} 
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <div className="flex-1 space-y-0.5">
             <div className="flex justify-between items-center text-[6px] font-black text-white/80 uppercase">
               <span>Usage</span>
             </div>
             <div className="h-0.5 w-full bg-white/20 rounded-full">
                <div className="h-full bg-white rounded-full" style={{ width: `${category.stats.usage}%` }} />
             </div>
          </div>
          <div className="flex-1 space-y-0.5">
             <div className="flex justify-between items-center text-[6px] font-black text-white/80 uppercase">
               <span>Streak</span>
             </div>
             <div className="h-0.5 w-full bg-white/20 rounded-full">
                <div className="h-full bg-white rounded-full" style={{ width: `${category.stats.streak}%` }} />
             </div>
          </div>
        </div>
      </div>
    </button>
  );
};

export default CategoryCard;
