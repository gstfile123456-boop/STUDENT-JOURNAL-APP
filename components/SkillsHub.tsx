
import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Zap, 
  Award, 
  Sparkles
} from 'lucide-react';
import { Skill, Task } from '../types';
import EmptyState from './EmptyState';
import SkillForm from './SkillForm';

interface SkillsHubProps {
  skills: Skill[];
  tasks: Task[];
  onBack: () => void;
  onOpenSkillDetail: (skill: Skill) => void;
  onAddSkill: (skill: Skill, firstTaskTitle?: string) => void;
  onAddTask: () => void;
}

const SkillsHub: React.FC<SkillsHubProps> = ({ 
  skills, 
  tasks, 
  onBack, 
  onOpenSkillDetail,
  onAddSkill,
  onAddTask
}) => {
  const [isAddingSkill, setIsAddingSkill] = useState(false);

  const activeSkillsCount = skills.filter(s => s.status === 'active').length;
  const skillTasks = tasks.filter(t => t.type === 'skill');
  const pendingTasksCount = skillTasks.filter(t => t.status === 'pending').length;
  
  const currentStreak = useMemo(() => {
    // Basic streak mock for now
    return skills.length > 0 ? 8 : 0;
  }, [skills]);

  if (isAddingSkill) {
    return (
      <SkillForm 
        onSave={(skill, firstTaskTitle) => {
          onAddSkill(skill, firstTaskTitle);
          setIsAddingSkill(false);
        }}
        onCancel={() => setIsAddingSkill(false)}
      />
    );
  }

  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-500 bg-slate-50/30 overflow-x-hidden">
      {/* HEADER */}
      <header className="relative pt-12 pb-16 px-6 bg-gradient-to-br from-indigo-500 to-cyan-500 text-white overflow-hidden">
        <div className="glossy-shine" />
        <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <Award size={12} className="text-yellow-300" />
            Skill Lab
          </div>
          <button onClick={() => setIsAddingSkill(true)} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <Plus size={20} />
          </button>
        </div>

        <div className="relative z-10">
          <h1 className="text-4xl font-black tracking-tight mb-2">Mastery</h1>
          <p className="text-sm font-medium text-white/80">Every skill starts with one focused hour</p>
        </div>
      </header>

      <main className="px-6 -mt-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
        
        {/* OVERVIEW CARDS */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Active</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{activeSkillsCount}</h3>
          </div>
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-teal-500 uppercase tracking-widest">Backlog</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{pendingTasksCount}</h3>
          </div>
          <div className="bg-white p-5 rounded-[2.2rem] shadow-xl border border-white flex flex-col items-center text-center gap-1 transition-transform hover:scale-105">
            <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest">Streak</p>
            <h3 className="text-2xl font-black text-slate-800 tracking-tighter">{currentStreak}d</h3>
          </div>
        </div>

        {/* SKILLS LIST */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Focus Domains</h3>
            <button onClick={() => setIsAddingSkill(true)} className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-3 py-1.5 rounded-xl flex items-center gap-2 active:scale-95 transition-all">
              <Plus size={12} /> Add Skill
            </button>
          </div>

          <div className="space-y-4">
            {skills.length > 0 ? (
              skills.map((skill) => {
                const pending = tasks.filter(t => t.skillId === skill.id && t.status === 'pending').length;
                return (
                  <button 
                    key={skill.id} 
                    onClick={() => onOpenSkillDetail(skill)}
                    className="w-full relative p-6 rounded-[2.5rem] bg-white border border-slate-100 shadow-lg flex items-center justify-between group active:scale-[0.98] transition-all text-left"
                  >
                    <div className="absolute left-0 top-6 bottom-6 w-1.5 rounded-r-full transition-all group-hover:w-2" style={{ backgroundColor: skill.color }} />
                    <div className="flex items-center gap-4 flex-1 min-w-0 pl-3">
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-sm border border-slate-50 transition-transform group-hover:scale-110" style={{ backgroundColor: `${skill.color}10` }}>
                        {skill.icon}
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-lg font-black text-slate-900 tracking-tight truncate">{skill.name}</h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{skill.frequency}</span>
                          <div className="w-1 h-1 rounded-full bg-slate-200" />
                          <span className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">{pending} items pending</span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right ml-2 shrink-0">
                      <div className={`px-3 py-1 rounded-xl text-[9px] font-black uppercase tracking-widest bg-emerald-50 text-emerald-600`}>
                        {skill.status}
                      </div>
                    </div>
                  </button>
                );
              })
            ) : (
              <EmptyState 
                icon={<Zap />}
                headline="Master a new domain."
                subtext="Add a skill to start tracking your learning progress."
                ctaText="Start Learning"
                onAction={() => setIsAddingSkill(true)}
                colorClass="text-cyan-400"
              />
            )}
          </div>
        </section>

        {/* Motivation Section */}
        <section className="bg-indigo-50/50 p-7 rounded-[3rem] border border-indigo-100 flex items-start gap-5">
          <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <Sparkles size={24} />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-black text-indigo-900 uppercase tracking-tight">Growth Mindset</h4>
            <p className="text-[10px] font-bold text-indigo-700 leading-relaxed">
              Long-term success is a byproduct of daily habits. Your skills hub is designed to turn practice into muscle memory.
            </p>
          </div>
        </section>

      </main>

      {/* Floating Action Bar */}
      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <div className="glass-card p-2 rounded-[3.5rem] shadow-2xl border-white flex items-center gap-2 pointer-events-auto backdrop-blur-3xl">
           <button 
            onClick={onAddTask}
            className="flex items-center gap-3 px-8 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl active:scale-95 transition-all group"
           >
              <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Add Action</span>
           </button>
           <button 
            onClick={() => setIsAddingSkill(true)}
            className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center active:scale-95 transition-all border border-emerald-100 shadow-sm"
           >
              <Zap size={24} />
           </button>
        </div>
      </div>
    </div>
  );
};

export default SkillsHub;
