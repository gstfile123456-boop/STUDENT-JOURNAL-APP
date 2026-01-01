import React from 'react';
import { 
  ChevronLeft, 
  Target, 
  Clock, 
  TrendingUp, 
  CheckCircle2, 
  Circle, 
  AlertCircle,
  ClipboardList,
  Sparkles,
  Calendar
} from 'lucide-react';
import { Subject, Assignment } from '../types';
import { DonutChart, MiniBarChart } from './Charts';
import { MOCK_ASSIGNMENTS } from '../constants';

interface SubjectDetailProps {
  subject: Subject;
  onBack: () => void;
}

const SubjectDetail: React.FC<SubjectDetailProps> = ({ subject, onBack }) => {
  // Filter assignments for this specific subject
  const subjectAssignments = MOCK_ASSIGNMENTS.filter(a => a.subjectId === subject.id);
  const coveredTopics = subject.topics?.filter(t => t.status === 'done').length || 0;
  const totalTopics = subject.topics?.length || 0;

  return (
    <div className="min-h-screen bg-white pb-32 animate-in slide-in-from-right duration-500">
      {/* Immersive Header */}
      <header className={`relative pt-12 pb-20 px-6 bg-gradient-to-br ${subject.gradient} text-white overflow-hidden`}>
        <div className="glossy-shine" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 blur-3xl rounded-full translate-x-20 -translate-y-20" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black uppercase tracking-widest">
            Subject Intelligence
          </div>
          <div className="w-11" />
        </div>

        <div className="relative z-10 flex items-center gap-6">
          <div className="w-24 h-24 rounded-[2.5rem] bg-white/20 backdrop-blur-xl border border-white/40 flex items-center justify-center text-5xl shadow-2xl">
            {subject.icon}
          </div>
          <div>
            <h1 className="text-3xl font-black tracking-tight mb-1">{subject.name}</h1>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-white/70 uppercase tracking-widest">{subject.totalHours} Hours Logged</span>
              <div className="w-1 h-1 rounded-full bg-white/40" />
              <span className="text-[10px] font-black text-white/70 uppercase tracking-widest">{subject.weeklyProgress}% Target Hit</span>
            </div>
          </div>
        </div>
      </header>

      {/* Analytics Summary */}
      <main className="px-6 -mt-10 relative z-20 space-y-8 max-w-lg mx-auto">
        <div className="glass-card p-8 rounded-[3rem] border-white shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Academic Coverage</p>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                {coveredTopics} of {totalTopics} topics mastered
              </h3>
            </div>
            <div className="flex flex-col items-center">
              <DonutChart percentage={subject.progress || 0} size={54} strokeWidth={6} color={subject.color} glow={false} label={`${subject.progress}%`} />
            </div>
          </div>
          <div className="h-1.5 w-full bg-slate-50 rounded-full overflow-hidden">
            <div className="h-full transition-all duration-1000" style={{ width: `${subject.progress}%`, backgroundColor: subject.color }} />
          </div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Total focus effort: {subject.totalHours} hours this term
          </p>
        </div>

        {/* Topics Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Target size={14} />
              Curriculum Topics
            </h3>
            <span className="text-[10px] font-bold text-slate-300">{subject.topics?.length || 0} Total</span>
          </div>
          
          <div className="space-y-3">
            {subject.topics?.map(topic => (
              <div key={topic.id} className="bg-white p-5 rounded-[2.2rem] border border-slate-100 shadow-sm flex items-center justify-between group hover:border-emerald-200 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-colors ${topic.status === 'done' ? 'bg-emerald-50 text-emerald-500' : 'bg-slate-50 text-slate-300'}`}>
                    {topic.status === 'done' ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                  </div>
                  <div>
                    <h4 className={`text-sm font-black ${topic.status === 'done' ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                      {topic.name}
                    </h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-[8px] font-black uppercase px-1.5 py-0.5 rounded ${
                        topic.difficulty === 'hard' ? 'bg-rose-50 text-rose-500' :
                        topic.difficulty === 'medium' ? 'bg-amber-50 text-amber-500' : 'bg-emerald-50 text-emerald-600'
                      }`}>
                        {topic.difficulty}
                      </span>
                      <span className="text-[8px] font-bold text-slate-300 uppercase tracking-tighter">
                        {topic.revisionCount} Revisions
                      </span>
                    </div>
                  </div>
                </div>
                {topic.difficulty === 'hard' && topic.status !== 'done' && (
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-500">
                    <AlertCircle size={16} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Assignments Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <ClipboardList size={14} />
              Deadlines & Drafts
            </h3>
          </div>

          {subjectAssignments.length > 0 ? (
            <div className="space-y-3">
              {subjectAssignments.map(assignment => (
                <div key={assignment.id} className="bg-slate-900 p-6 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
                  <div className="glossy-shine opacity-20" />
                  <div className="flex justify-between items-start mb-4">
                    <div className="max-w-[70%]">
                      <h4 className="text-sm font-black truncate">{assignment.title}</h4>
                      <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest mt-1">Due in {Math.ceil((assignment.dueDate - Date.now()) / (1000 * 60 * 60 * 24))} Days</p>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                      <Calendar size={18} />
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <div className="h-1.5 flex-1 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 shadow-[0_0_10px_#10b981]" style={{ width: `${assignment.progress}%` }} />
                    </div>
                    <span className="text-[10px] font-black">{assignment.progress}%</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-10 rounded-[2.5rem] bg-slate-50 border border-dashed border-slate-200 text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No active assignments</p>
            </div>
          )}
        </section>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4">
          <button className="p-5 rounded-[2rem] bg-emerald-50 text-emerald-600 font-black text-[10px] uppercase tracking-widest border border-emerald-100 flex items-center justify-center gap-2 active:scale-95 transition-all">
            <Sparkles size={14} />
            Quick Study
          </button>
          <button className="p-5 rounded-[2rem] bg-slate-50 text-slate-600 font-black text-[10px] uppercase tracking-widest border border-slate-100 flex items-center justify-center gap-2 active:scale-95 transition-all">
            <Clock size={14} />
            Log Hours
          </button>
        </div>
      </main>
    </div>
  );
};

export default SubjectDetail;