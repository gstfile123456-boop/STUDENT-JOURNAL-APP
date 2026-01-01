import React, { useState, useRef } from 'react';
import { 
  X, 
  Check, 
  Calendar, 
  ChevronRight, 
  BookOpen, 
  Tag, 
  Plus, 
  AlertCircle,
  ChevronDown,
  Trash2,
  Clock
} from 'lucide-react';
import { Exam, Subject, ExamSubjectOverride } from '../types';

interface ExamFormProps {
  subjects: Subject[];
  onSave: (exam: Exam) => void;
  onCancel: () => void;
}

const ExamForm: React.FC<ExamFormProps> = ({ subjects, onSave, onCancel }) => {
  const [title, setTitle] = useState('');
  const [mainDate, setMainDate] = useState('');
  const [selectedSubjectIds, setSelectedSubjectIds] = useState<string[]>([]);
  const [overrides, setOverrides] = useState<Record<string, ExamSubjectOverride>>({});
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(null);
  const [newTopic, setNewTopic] = useState('');

  const mainDateRef = useRef<HTMLInputElement>(null);

  const activeSubjects = subjects.filter(s => !s.isArchived);

  const toggleSubject = (id: string) => {
    if (selectedSubjectIds.includes(id)) {
      setSelectedSubjectIds(prev => prev.filter(sid => sid !== id));
      const newOverrides = { ...overrides };
      delete newOverrides[id];
      setOverrides(newOverrides);
      if (expandedSubjectId === id) setExpandedSubjectId(null);
    } else {
      setSelectedSubjectIds(prev => [...prev, id]);
      setOverrides(prev => ({
        ...prev,
        [id]: { subjectId: id, topics: [] }
      }));
      setExpandedSubjectId(id);
    }
  };

  const updateOverrideDate = (sid: string, dateStr: string) => {
    setOverrides(prev => ({
      ...prev,
      [sid]: { ...prev[sid], subjectExamDate: dateStr ? new Date(dateStr).getTime() : undefined }
    }));
  };

  const updateOverrideTime = (sid: string, time: string) => {
    setOverrides(prev => ({
      ...prev,
      [sid]: { ...prev[sid], subjectExamTime: time || undefined }
    }));
  };

  const addTopic = (sid: string) => {
    if (!newTopic.trim()) return;
    setOverrides(prev => ({
      ...prev,
      [sid]: { ...prev[sid], topics: [...(prev[sid].topics || []), newTopic.trim()] }
    }));
    setNewTopic('');
  };

  const removeTopic = (sid: string, topicIndex: number) => {
    setOverrides(prev => ({
      ...prev,
      [sid]: { ...prev[sid], topics: (prev[sid].topics || []).filter((_, i) => i !== topicIndex) }
    }));
  };

  const isSaveDisabled = !title.trim() || !mainDate;

  const handleSave = () => {
    if (isSaveDisabled) return;

    const exam: Exam = {
      id: Math.random().toString(36).substr(2, 9),
      title: title.trim(),
      examDate: new Date(mainDate).getTime(),
      subjectIds: selectedSubjectIds,
      overrides: Object.values(overrides),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    onSave(exam);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-white flex flex-col animate-in slide-in-from-right duration-500 overflow-hidden">
      <header className="sticky top-0 z-10 px-6 pt-12 pb-6 bg-white/80 backdrop-blur-xl flex items-center justify-between border-b border-slate-50">
        <button onClick={onCancel} className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400 active:scale-90 transition-transform">
          <X size={20} />
        </button>
        <h2 className="text-lg font-black text-slate-900 tracking-tight">New Schedule</h2>
        <button 
          onClick={handleSave}
          disabled={isSaveDisabled}
          className={`px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            isSaveDisabled ? 'bg-slate-100 text-slate-300' : 'bg-blue-600 text-white shadow-lg shadow-blue-100 active:scale-95'
          }`}
        >
          Confirm
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-8 space-y-10 no-scrollbar max-w-lg mx-auto w-full">
        <section className="space-y-2">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Assessment Title *</label>
          <input 
            autoFocus
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Finals Week 2025"
            className="w-full text-2xl font-black text-slate-900 placeholder:text-slate-100 outline-none border-b-2 border-slate-50 focus:border-blue-400 transition-all py-2 bg-white"
          />
        </section>

        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
            <Calendar size={14} /> Global Start Date *
          </label>
          <div 
            className="relative group cursor-pointer"
            onClick={() => mainDateRef.current?.showPicker()}
          >
            <div className="flex items-center justify-between p-5 rounded-[2rem] bg-slate-50 border border-slate-100 group-active:scale-[0.98] transition-all hover:bg-slate-100/50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-blue-500 shadow-sm">
                  <Calendar size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Main Launch</p>
                  <p className="text-sm font-black text-slate-700">
                    {mainDate ? new Date(mainDate).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : "Not selected"}
                  </p>
                </div>
              </div>
              <ChevronRight size={20} className="text-slate-300" />
            </div>
            <input 
              ref={mainDateRef}
              type="date"
              value={mainDate}
              onChange={(e) => setMainDate(e.target.value)}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10 pointer-events-none"
            />
          </div>
        </section>

        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
            <BookOpen size={14} /> Subject Inventory
          </label>
          <div className="flex flex-wrap gap-3">
            {activeSubjects.map(sub => (
              <button 
                key={sub.id}
                onClick={() => toggleSubject(sub.id)}
                className={`px-4 py-3 rounded-2xl border-2 flex items-center gap-2 transition-all active:scale-95 ${
                  selectedSubjectIds.includes(sub.id) 
                    ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm' 
                    : 'border-slate-50 bg-white text-slate-500 hover:border-slate-200'
                }`}
              >
                <span className="text-lg">{sub.icon}</span>
                <span className="text-[11px] font-black">{sub.name}</span>
                {selectedSubjectIds.includes(sub.id) && <Check size={12} strokeWidth={4} className="ml-1" />}
              </button>
            ))}
          </div>
        </section>

        {selectedSubjectIds.length > 0 && (
          <section className="space-y-6">
             <div className="flex items-center justify-between px-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Tag size={14} /> Detailed Provisions
                </label>
             </div>

             <div className="space-y-4">
                {selectedSubjectIds.map(sid => {
                  const sub = subjects.find(s => s.id === sid);
                  if (!sub) return null;
                  const isExpanded = expandedSubjectId === sid;

                  return (
                    <div key={sid} className="bg-white border border-slate-100 rounded-[2.5rem] shadow-sm overflow-hidden transition-all">
                      <button 
                        onClick={() => setExpandedSubjectId(isExpanded ? null : sid)}
                        className="w-full p-6 flex items-center justify-between hover:bg-slate-50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                           <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-2xl shadow-sm border border-slate-50" style={{ backgroundColor: `${sub.color}10` }}>
                              {sub.icon}
                           </div>
                           <h4 className="text-sm font-black text-slate-800">{sub.name}</h4>
                        </div>
                        {isExpanded ? <ChevronDown size={20} className="text-slate-300" /> : <ChevronRight size={20} className="text-slate-300" />}
                      </button>

                      {isExpanded && (
                        <div className="px-6 pb-8 space-y-8 animate-in slide-in-from-top-2 duration-300">
                           <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Calendar size={10}/> Override Date</label>
                                <input 
                                  type="date"
                                  value={overrides[sid]?.subjectExamDate ? new Date(overrides[sid].subjectExamDate!).toISOString().split('T')[0] : ''}
                                  onChange={(e) => updateOverrideDate(sid, e.target.value)}
                                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] font-bold text-slate-700 outline-none focus:border-blue-400"
                                />
                              </div>
                              <div className="space-y-2">
                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1 flex items-center gap-1"><Clock size={10}/> Start Time</label>
                                <input 
                                  type="time"
                                  value={overrides[sid]?.subjectExamTime || ''}
                                  onChange={(e) => updateOverrideTime(sid, e.target.value)}
                                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-[11px] font-bold text-slate-700 outline-none focus:border-blue-400"
                                />
                              </div>
                           </div>

                           <div className="space-y-4">
                              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Syllabus / Focus Points</label>
                              <div className="flex gap-2">
                                <input 
                                  type="text"
                                  placeholder="e.g. Unit 4: Thermodynamics"
                                  value={newTopic}
                                  onChange={(e) => setNewTopic(e.target.value)}
                                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addTopic(sid))}
                                  className="flex-1 px-4 py-3 rounded-xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 outline-none focus:border-blue-400"
                                />
                                <button 
                                  onClick={() => addTopic(sid)}
                                  className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center active:scale-90 transition-all"
                                >
                                  <Plus size={20} />
                                </button>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {overrides[sid]?.topics?.map((topic, index) => (
                                  <div key={index} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 shadow-sm">
                                    <span className="text-[9px] font-black uppercase tracking-tight">{topic}</span>
                                    <button onClick={() => removeTopic(sid, index)} className="p-0.5 hover:bg-blue-200 rounded-md transition-colors">
                                      <X size={10} />
                                    </button>
                                  </div>
                                ))}
                              </div>
                           </div>
                        </div>
                      )}
                    </div>
                  );
                })}
             </div>
          </section>
        )}

        <section className="bg-blue-50/50 p-6 rounded-[2.5rem] border border-blue-100 flex items-start gap-4 mb-10">
          <AlertCircle size={18} className="text-blue-500 shrink-0 mt-0.5" />
          <p className="text-[10px] font-bold text-blue-700 leading-relaxed">
            Exam schedules are separate from your daily study tasks. You can link specific revision actions to these schedules later.
          </p>
        </section>

        <div className="pb-20" />
      </main>
    </div>
  );
};

export default ExamForm;