import React, { useState, useMemo, useEffect } from 'react';
import { 
  Plus, X, Pencil, Trash2, Archive, Check, ChevronLeft, 
  RotateCcw, ArrowRightLeft, Search, AlertTriangle, 
  Target, Zap, History, LayoutGrid, Sparkles
} from 'lucide-react';
import { Subject, Task } from '../types';

interface SubjectManagerProps {
  subjects: Subject[];
  tasks: Task[];
  initialMode?: 'add' | 'none';
  onUpdateSubjects: (newSubjects: Subject[]) => void;
  onUpdateTasks: (newTasks: Task[]) => void;
  onBack: () => void;
}

const SubjectManager: React.FC<SubjectManagerProps> = ({ 
  subjects, 
  tasks, 
  initialMode = 'none',
  onUpdateSubjects, 
  onUpdateTasks, 
  onBack 
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [modalMode, setModalMode] = useState<'add' | 'edit' | 'merge' | 'archive' | 'none'>(initialMode);
  const [selectedSub, setSelectedSub] = useState<Subject | null>(null);
  const [mergeTargetId, setMergeTargetId] = useState<string>('');
  const [isArchivedView, setIsArchivedView] = useState(false);

  const [form, setForm] = useState({
    name: '',
    icon: '📚',
    color: '#10b981',
    gradient: 'from-emerald-400 to-emerald-600'
  });

  // Effect to handle external mode triggers
  useEffect(() => {
    if (initialMode === 'add') {
      handleOpenAdd();
    }
  }, [initialMode]);

  const icons = ['📚', '📐', '⚛️', '📈', '💻', '🎨', '🧪', '🌍', '⚖️', '📖', '🧬', '♟️', '🎬', '🎹', '🏃'];
  const colorPalette = [
    { bg: '#10b981', grad: 'from-emerald-400 to-emerald-600' },
    { bg: '#06b6d4', grad: 'from-cyan-400 to-cyan-600' },
    { bg: '#f59e0b', grad: 'from-amber-400 to-amber-600' },
    { bg: '#6366f1', grad: 'from-indigo-400 to-indigo-600' },
    { bg: '#ec4899', grad: 'from-pink-400 to-pink-600' },
    { bg: '#84cc16', grad: 'from-lime-400 to-lime-600' },
    { bg: '#f43f5e', grad: 'from-rose-400 to-rose-600' },
    { bg: '#a855f7', grad: 'from-purple-400 to-purple-600' },
    { bg: '#fb923c', grad: 'from-orange-400 to-orange-600' },
    { bg: '#14b8a6', grad: 'from-teal-400 to-teal-600' }
  ];

  const filteredSubjects = useMemo(() => {
    return subjects.filter(s => 
      s.isArchived === isArchivedView && 
      s.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [subjects, isArchivedView, searchQuery]);

  const handleOpenAdd = () => {
    setForm({ name: '', icon: '📚', color: '#10b981', gradient: 'from-emerald-400 to-emerald-600' });
    setModalMode('add');
  };

  const handleOpenEdit = (sub: Subject) => {
    setSelectedSub(sub);
    setForm({ name: sub.name, icon: sub.icon, color: sub.color, gradient: sub.gradient });
    setModalMode('edit');
  };

  const handleSave = () => {
    if (!form.name.trim()) return;
    if (modalMode === 'edit' && selectedSub) {
      onUpdateSubjects(subjects.map(s => s.id === selectedSub.id ? { ...s, ...form } : s));
    } else {
      const newSub: Subject = {
        ...form,
        id: Math.random().toString(36).substr(2, 9),
        isArchived: false,
        weeklyProgress: 0,
        totalHours: 0,
        progress: 0,
        topics: []
      };
      onUpdateSubjects([...subjects, newSub]);
    }
    setModalMode('none');
  };

  const handleToggleArchive = (sub: Subject) => {
    onUpdateSubjects(subjects.map(s => s.id === sub.id ? { ...s, isArchived: !s.isArchived } : s));
    setModalMode('none');
  };

  const handleMerge = () => {
    if (!selectedSub || !mergeTargetId) return;
    
    // 1. Move all tasks from selectedSub to mergeTarget
    const updatedTasks = tasks.map(t => t.subjectId === selectedSub.id ? { ...t, subjectId: mergeTargetId } : t);
    onUpdateTasks(updatedTasks);

    // 2. Remove source subject (or archive it)
    onUpdateSubjects(subjects.filter(s => s.id !== selectedSub.id));
    
    setModalMode('none');
    setMergeTargetId('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col animate-in fade-in duration-500">
      {/* Premium Sticky Header */}
      <header className="sticky top-0 z-50 px-6 pt-12 pb-6 bg-white/70 backdrop-blur-3xl border-b border-slate-100 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="text-center">
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-1">Global Academy</p>
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Subject Manager</h1>
          </div>
          <button onClick={() => setIsArchivedView(!isArchivedView)} className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-sm active:scale-90 transition-all ${isArchivedView ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' : 'bg-white text-slate-400 border border-slate-100'}`}>
            <Archive size={20} />
          </button>
        </div>

        <div className="relative group">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-emerald-500 transition-colors">
            <Search size={18} />
          </div>
          <input 
            type="text" 
            placeholder={`Search ${isArchivedView ? 'archived' : 'active'} subjects...`}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-6 py-4 rounded-[1.8rem] bg-white border border-slate-100 text-sm font-bold text-slate-700 outline-none focus:border-emerald-300 focus:shadow-xl focus:shadow-emerald-100/20 transition-all"
          />
        </div>
      </header>

      {/* Main List Content */}
      <main className="flex-1 overflow-y-auto px-6 py-8 space-y-8 no-scrollbar max-w-lg mx-auto w-full">
        {filteredSubjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 pb-40">
            {filteredSubjects.map(sub => {
              const taskCount = tasks.filter(t => t.subjectId === sub.id).length;
              return (
                <div key={sub.id} className="relative group p-6 rounded-[3.5rem] bg-white border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden transition-all hover:shadow-2xl hover:shadow-emerald-100/30 hover:-translate-y-1">
                  <div className="absolute top-0 left-0 w-2 h-full" style={{ backgroundColor: sub.color }} />
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-[2.2rem] flex items-center justify-center text-3xl shadow-sm border border-slate-50 transition-transform group-hover:scale-110" style={{ backgroundColor: `${sub.color}15` }}>
                        {sub.icon}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-lg font-black text-slate-900 tracking-tight truncate">{sub.name}</h3>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{taskCount} Tasks</span>
                          <div className="w-1 h-1 rounded-full bg-slate-200" />
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{sub.totalHours} Hours</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleOpenEdit(sub)} className="p-3 rounded-2xl bg-slate-50 text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-all">
                        <Pencil size={18} />
                      </button>
                      <button onClick={() => { setSelectedSub(sub); setModalMode('archive'); }} className={`p-3 rounded-2xl bg-slate-50 text-slate-400 hover:bg-amber-50 hover:text-amber-600 transition-all`}>
                        {isArchivedView ? <RotateCcw size={18} /> : <Archive size={18} />}
                      </button>
                      <button onClick={() => { setSelectedSub(sub); setModalMode('merge'); }} className="p-3 rounded-2xl bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                        <ArrowRightLeft size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-6">
            <div className="w-24 h-24 rounded-[3rem] bg-slate-100 flex items-center justify-center text-slate-300">
              <LayoutGrid size={48} />
            </div>
            <div>
              <h4 className="text-lg font-black text-slate-800">No Subjects Found</h4>
              <p className="text-xs font-bold text-slate-400 px-12 leading-relaxed">
                {isArchivedView 
                  ? "You don't have any archived subjects yet." 
                  : "Start by adding subjects to your academy to begin planning your journey."}
              </p>
            </div>
            {!isArchivedView && (
              <button onClick={handleOpenAdd} className="px-8 py-4 rounded-2xl bg-emerald-500 text-white font-black text-xs uppercase tracking-widest shadow-xl shadow-emerald-100 active:scale-95 transition-all">
                Add Your First Subject
              </button>
            )}
          </div>
        )}
      </main>

      {/* Floating Add Button */}
      {!isArchivedView && (
        <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-40 pointer-events-none">
          <button 
            onClick={handleOpenAdd}
            className="px-10 py-5 rounded-[3rem] bg-slate-900 text-white font-black text-sm uppercase tracking-[0.2em] shadow-2xl flex items-center gap-4 pointer-events-auto active:scale-95 transition-all border-4 border-white group"
          >
            <Plus size={22} className="group-hover:rotate-90 transition-transform" />
            New Subject
          </button>
        </div>
      )}

      {/* MODALS */}
      {modalMode !== 'none' && (
        <div className="fixed inset-0 z-[100] bg-slate-900/40 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-sm bg-white rounded-[4rem] p-10 space-y-10 shadow-2xl relative overflow-hidden">
            <div className="glossy-shine opacity-5" />
            
            {/* ADD / EDIT FORM */}
            {(modalMode === 'add' || modalMode === 'edit') && (
              <>
                <header className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-black text-slate-900">{modalMode === 'add' ? 'Create Subject' : 'Subject Info'}</h2>
                    <p className="text-xs font-bold text-slate-400">Define the visual identity</p>
                  </div>
                  <button onClick={() => setModalMode('none')} className="w-10 h-10 rounded-2xl bg-slate-50 text-slate-300 flex items-center justify-center"><X size={20}/></button>
                </header>

                <div className="space-y-8">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                    <input 
                      type="text" 
                      value={form.name}
                      onChange={e => setForm({...form, name: e.target.value})}
                      placeholder="e.g. Theoretical Physics"
                      className="w-full px-6 py-4 rounded-[1.8rem] bg-slate-50 border-2 border-slate-100 font-bold text-slate-800 focus:border-emerald-500 outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Icon Badge</label>
                    <div className="grid grid-cols-5 gap-3">
                      {icons.map(icon => (
                        <button 
                          key={icon} 
                          onClick={() => setForm({...form, icon})}
                          className={`h-12 rounded-2xl flex items-center justify-center text-2xl transition-all ${form.icon === icon ? 'bg-slate-900 text-white shadow-xl scale-110' : 'bg-slate-50 hover:bg-slate-100'}`}
                        >
                          {icon}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Energy Profile</label>
                    <div className="grid grid-cols-5 gap-3">
                      {colorPalette.map(c => (
                        <button 
                          key={c.bg} 
                          onClick={() => setForm({...form, color: c.bg, gradient: c.grad})}
                          className={`h-10 rounded-2xl border-4 transition-all ${form.color === c.bg ? 'border-slate-900 scale-110 shadow-lg' : 'border-transparent opacity-80'}`}
                          style={{ backgroundColor: c.bg }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <button onClick={handleSave} className="w-full py-5 rounded-[2.5rem] bg-slate-900 text-white font-black text-sm uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 group active:scale-95 transition-all">
                  <Check size={20} /> {modalMode === 'add' ? 'Launch Project' : 'Apply Changes'}
                </button>
              </>
            )}

            {/* ARCHIVE CONFIRMATION */}
            {modalMode === 'archive' && selectedSub && (
              <div className="text-center space-y-10">
                <div className="w-24 h-24 bg-amber-50 rounded-[3rem] flex items-center justify-center text-amber-500 mx-auto border-2 border-amber-100 animate-bounce">
                  {isArchivedView ? <RotateCcw size={40} /> : <Archive size={40} />}
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    {isArchivedView ? 'Restore Subject?' : 'Archive Subject?'}
                  </h3>
                  <p className="text-sm font-bold text-slate-400 mt-2 leading-relaxed">
                    {isArchivedView 
                      ? `Restore ${selectedSub.name} to your active planners.`
                      : `Archive ${selectedSub.name}. It will be hidden from new tasks but history is preserved.`}
                  </p>
                </div>
                <div className="flex gap-4">
                  <button onClick={() => setModalMode('none')} className="flex-1 py-5 rounded-[2.5rem] bg-slate-50 text-slate-400 font-black text-xs uppercase tracking-widest active:scale-95">Cancel</button>
                  <button 
                    onClick={() => handleToggleArchive(selectedSub)}
                    className="flex-1 py-5 rounded-[2.5rem] bg-slate-900 text-white font-black text-xs uppercase tracking-widest shadow-xl active:scale-95"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}

            {/* MERGE MODAL */}
            {modalMode === 'merge' && selectedSub && (
              <div className="space-y-10">
                <header className="text-center">
                  <div className="w-20 h-20 bg-indigo-50 rounded-[2.5rem] flex items-center justify-center text-indigo-500 mx-auto border-2 border-indigo-100 mb-6">
                    <ArrowRightLeft size={36} />
                  </div>
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Merge Subjects</h2>
                  <p className="text-xs font-bold text-slate-400 px-6 mt-2 leading-relaxed">Consolidate tasks from <b>{selectedSub.name}</b> into another subject.</p>
                </header>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Target Subject</label>
                  <div className="grid grid-cols-1 gap-3 max-h-40 overflow-y-auto no-scrollbar pr-2">
                    {subjects.filter(s => s.id !== selectedSub.id && !s.isArchived).map(s => (
                      <button 
                        key={s.id}
                        onClick={() => setMergeTargetId(s.id)}
                        className={`p-4 rounded-2xl border-2 flex items-center gap-4 transition-all ${
                          mergeTargetId === s.id ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-slate-50 border-white text-slate-600'
                        }`}
                      >
                        <span className="text-xl">{s.icon}</span>
                        <span className="text-xs font-black">{s.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-rose-50 p-5 rounded-[2rem] border border-rose-100 flex items-start gap-3">
                  <AlertTriangle size={20} className="text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-[10px] font-bold text-rose-700 leading-normal">
                    Warning: This moves all task history and removes "{selectedSub.name}". This action cannot be easily undone.
                  </p>
                </div>

                <div className="flex gap-4">
                  <button onClick={() => setModalMode('none')} className="flex-1 py-5 rounded-2xl bg-slate-50 text-slate-400 font-black text-[10px] uppercase tracking-widest active:scale-95">Cancel</button>
                  <button 
                    disabled={!mergeTargetId}
                    onClick={handleMerge}
                    className="flex-1 py-5 rounded-2xl bg-indigo-600 text-white font-black text-[10px] uppercase tracking-widest shadow-xl shadow-indigo-100 disabled:opacity-20 active:scale-95 transition-all"
                  >
                    Merge Now
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SubjectManager;