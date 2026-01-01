
import React, { useMemo, useState } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Clock, 
  Award,
  Zap,
  LayoutGrid,
  BookMarked,
  MessageSquare,
  CheckCircle2,
  Calendar,
  Save,
  Star,
  ExternalLink
} from 'lucide-react';
import { Skill, Task, Subject, SkillJournalEntry } from '../types';
import TaskCard from './TaskCard';

interface SkillDetailProps {
  skill: Skill;
  tasks: Task[];
  journalEntries: SkillJournalEntry[];
  subjects: Subject[];
  onBack: () => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onAddTask: (skillId: string) => void;
  onEditTask: (task: Task) => void;
  onAddJournalEntry: (entry: SkillJournalEntry) => void;
  onDeleteSkill: (id: string) => void;
}

const SkillDetail: React.FC<SkillDetailProps> = ({ 
  skill, 
  tasks, 
  journalEntries,
  subjects,
  onBack, 
  onUpdateTasks,
  onAddTask,
  onEditTask,
  onAddJournalEntry,
  onDeleteSkill
}) => {
  const [activeTab, setActiveTab] = useState<'plan' | 'tasks' | 'journal'>('plan');
  const [isAddingJournal, setIsAddingJournal] = useState(false);
  
  // Journal Form
  const [did, setDid] = useState('');
  const [learned, setLearned] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [confidence, setConfidence] = useState(3);

  const skillTasks = useMemo(() => tasks.filter(t => t.skillId === skill.id || (t.type === 'skill' && t.subjectId === skill.id)), [tasks, skill.id]);
  const skillJournal = useMemo(() => journalEntries.filter(e => e.skillId === skill.id).sort((a, b) => b.date - a.date), [journalEntries, skill.id]);

  const handleToggleTask = (taskId: string) => {
    onUpdateTasks(tasks.map(t => t.id === taskId ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' } : t));
  };

  const handleSaveJournal = () => {
    if (!did.trim() || !learned.trim()) return;
    const entry: SkillJournalEntry = {
      id: Math.random().toString(36).substr(2, 9),
      skillId: skill.id,
      date: Date.now(),
      did: did.trim(),
      learned: learned.trim(),
      nextStep: nextStep.trim(),
      confidence
    };
    onAddJournalEntry(entry);
    setDid('');
    setLearned('');
    setNextStep('');
    setConfidence(3);
    setIsAddingJournal(false);
  };

  // Create a virtual subject for TaskCards to use skill data (icon/color)
  const virtualSubject: Subject = {
    id: skill.id,
    name: skill.name,
    icon: skill.icon,
    color: skill.color,
    gradient: `from-${skill.color} to-${skill.color}`,
    isArchived: false,
    weeklyProgress: 0,
    totalHours: 0
  };

  const renderPlan = () => (
    <div className="space-y-10 animate-in fade-in duration-500">
      <section className="space-y-4">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Methods</label>
        <div className="flex flex-wrap gap-2">
          {skill.methodTags.map(m => (
            <div key={m} className="px-4 py-2 rounded-2xl bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest">
              {m}
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Learning Resources</label>
        {skill.resources.length > 0 ? (
          <div className="space-y-2">
            {skill.resources.map(r => (
              <div key={r.id} className="p-4 bg-white rounded-[1.5rem] border border-slate-50 flex items-center justify-between group">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400"><BookMarked size={14}/></div>
                   <span className="text-sm font-bold text-slate-700">{r.title}</span>
                </div>
                <ExternalLink size={14} className="text-slate-200 group-hover:text-emerald-500 transition-colors" />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs font-bold text-slate-300 italic px-1">No resources added yet.</p>
        )}
      </section>

      <section className="grid grid-cols-2 gap-4">
        <div className="p-6 rounded-[2.5rem] bg-slate-50 border border-slate-100 text-center">
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Frequency</p>
           <p className="text-xl font-black text-slate-800 capitalize">{skill.frequency}</p>
        </div>
        <div className="p-6 rounded-[2.5rem] bg-slate-50 border border-slate-100 text-center">
           <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Session</p>
           <p className="text-xl font-black text-slate-800">{skill.sessionMinutes}m</p>
        </div>
      </section>
    </div>
  );

  const renderTasks = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-black text-slate-900 tracking-tight">Skill Backlog</h3>
        <button onClick={() => onAddTask(skill.id)} className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1.5 rounded-xl flex items-center gap-2">
          <Plus size={12} /> New Action
        </button>
      </div>
      <div className="space-y-4">
        {skillTasks.length > 0 ? (
          skillTasks.map((task) => (
            <TaskCard 
              key={task.id}
              task={task}
              subject={virtualSubject}
              onToggle={handleToggleTask}
              onClick={onEditTask}
              onReschedule={() => {}}
            />
          ))
        ) : (
          <div className="py-12 text-center bg-white rounded-[2.5rem] border border-dashed border-slate-200">
            <p className="text-xs font-bold text-slate-400 italic px-8">No specific actions planned yet. Write down what you need to do to master this skill.</p>
          </div>
        )}
      </div>
    </div>
  );

  const renderJournal = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-black text-slate-900 tracking-tight">Learning Log</h3>
        {!isAddingJournal && (
          <button 
            onClick={() => setIsAddingJournal(true)}
            className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1.5 rounded-xl flex items-center gap-2"
          >
            <Plus size={12} /> Add Entry
          </button>
        )}
      </div>

      {isAddingJournal && (
        <div className="bg-white p-7 rounded-[3rem] border border-emerald-100 shadow-2xl shadow-emerald-50 space-y-6 animate-in zoom-in duration-300">
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">What I did today</label>
            <textarea 
              value={did}
              onChange={e => setDid(e.target.value)}
              className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold focus:border-emerald-400 outline-none resize-none h-20"
              placeholder="Summary of the session..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">What I learned</label>
            <textarea 
              value={learned}
              onChange={e => setLearned(e.target.value)}
              className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold focus:border-emerald-400 outline-none resize-none h-20"
              placeholder="The 'Aha!' moments..."
            />
          </div>
          <div className="space-y-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Confidence rating</label>
            <div className="flex gap-4 items-center">
              {[1, 2, 3, 4, 5].map(star => (
                <button 
                  key={star} 
                  onClick={() => setConfidence(star)}
                  className={`transition-all ${confidence >= star ? 'text-amber-400' : 'text-slate-100'}`}
                >
                  <Star size={24} fill={confidence >= star ? 'currentColor' : 'none'} strokeWidth={2.5}/>
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button 
              onClick={() => setIsAddingJournal(false)}
              className="flex-1 py-4 rounded-2xl bg-slate-50 text-slate-400 text-xs font-black uppercase tracking-widest"
            >
              Cancel
            </button>
            <button 
              onClick={handleSaveJournal}
              className="flex-1 py-4 rounded-2xl bg-slate-900 text-white text-xs font-black uppercase tracking-widest shadow-xl"
            >
              Save Entry
            </button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {skillJournal.length > 0 ? (
          skillJournal.map((entry) => (
            <div key={entry.id} className="relative p-7 bg-white rounded-[3rem] border border-slate-50 shadow-lg space-y-4">
               <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Calendar size={14} className="text-slate-300" />
                    <span className="text-[10px] font-black text-slate-400 uppercase">
                      {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(star => (
                      <Star key={star} size={10} className={entry.confidence && entry.confidence >= star ? 'text-amber-400 fill-current' : 'text-slate-100'} />
                    ))}
                  </div>
               </div>
               <div className="space-y-3">
                  <p className="text-xs font-bold text-slate-700 leading-relaxed"><span className="text-[10px] uppercase font-black text-emerald-500 mr-2">Did:</span>{entry.did}</p>
                  <p className="text-xs font-bold text-slate-500 leading-relaxed italic"><span className="text-[10px] uppercase font-black text-indigo-500 mr-2">Learned:</span>{entry.learned}</p>
               </div>
            </div>
          ))
        ) : (
          !isAddingJournal && (
            <div className="py-12 text-center opacity-30">
               <MessageSquare size={48} className="mx-auto mb-4" />
               <p className="text-xs font-black uppercase tracking-widest">Journal is empty.</p>
            </div>
          )
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-40 relative animate-in slide-in-from-right duration-500 bg-slate-50/30">
      <header className="relative pt-12 pb-20 px-6 bg-white border-b border-slate-100 overflow-hidden text-slate-900">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center active:scale-90 transition-all text-slate-500">
            <ChevronLeft size={24} />
          </button>
          <button onClick={() => onDeleteSkill(skill.id)} className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center active:scale-90 transition-all border border-rose-100">
            <Trash2 size={20} />
          </button>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-4">
             <div className="w-16 h-16 rounded-[2rem] flex items-center justify-center text-4xl shadow-xl border-2 border-white" style={{ backgroundColor: `${skill.color}15` }}>
                {skill.icon}
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em]" style={{ color: skill.color }}>Personal Mastery</p>
                <h1 className="text-3xl font-black tracking-tight">{skill.name}</h1>
             </div>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
         <div className="flex p-1.5 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
           <button 
             onClick={() => setActiveTab('plan')}
             className={`flex-1 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'plan' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}
           >
             <LayoutGrid size={14} /> Plan
           </button>
           <button 
             onClick={() => setActiveTab('tasks')}
             className={`flex-1 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'tasks' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}
           >
             <CheckCircle2 size={14} /> Tasks
           </button>
           <button 
             onClick={() => setActiveTab('journal')}
             className={`flex-1 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${activeTab === 'journal' ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400'}`}
           >
             <MessageSquare size={14} /> Journal
           </button>
         </div>

         {activeTab === 'plan' && renderPlan()}
         {activeTab === 'tasks' && renderTasks()}
         {activeTab === 'journal' && renderJournal()}
      </main>

      {activeTab === 'tasks' && (
        <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
          <button 
            onClick={() => onAddTask(skill.id)}
            className="flex items-center gap-3 px-10 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl pointer-events-auto active:scale-95 transition-all group"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Practice Step</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default SkillDetail;
