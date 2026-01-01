import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Sparkles,
  Target,
  CheckCircle2,
  Calendar,
  ArrowRight,
  BookOpen,
  LayoutGrid,
  Clock,
  Save,
  Play,
  Pause,
  RotateCcw,
  AlertCircle,
  TrendingUp,
  ChevronDown,
  History
} from 'lucide-react';
import { Subject, Task, ReminderSettings, StudyProgressEntry } from '@/types';
import TaskCard from '@/components/TaskCard';

interface StudyHubProps {
  subjects: Subject[];
  tasks: Task[];
  studyProgressEntries: StudyProgressEntry[];
  reminders: ReminderSettings;
  onUpdateSubjects: (newSubjects: Subject[]) => void;
  onUpdateTasks: (newTasks: Task[]) => void;
  onUpdateReminders: (newReminders: ReminderSettings) => void;
  onUpdateProgress: (entries: StudyProgressEntry[]) => void;
  onBack: () => void;
  onGoToSettings: () => void;
}

const DURATION_OPTIONS = [30, 60, 90, 120, 150, 180, 210, 240];

const StudyHub: React.FC<StudyHubProps> = ({ 
  subjects, 
  tasks, 
  studyProgressEntries,
  reminders,
  onUpdateSubjects, 
  onUpdateTasks, 
  onUpdateReminders,
  onUpdateProgress,
  onBack,
  onGoToSettings
}) => {
  const [viewMode, setViewMode] = useState<'main' | 'add-task'>('main');
  const [listFilter, setListFilter] = useState<'today' | 'all'>('today');
  const [recordingForTaskId, setRecordingForTaskId] = useState<string | null>(null);
  
  // Timer State
  const [timerActive, setTimerActive] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [selectedTimerTaskId, setSelectedTimerTaskId] = useState<string>('');
  const [sessionNotes, setSessionNotes] = useState('');
  const [isSavingSession, setIsSavingSession] = useState(false);
  const timerRef = useRef<number | null>(null);

  // Form State
  const [newTitle, setNewTitle] = useState('');
  const [newSubjectId, setNewSubjectId] = useState(subjects[0]?.id || '');
  const [newStartTime, setNewStartTime] = useState(() => {
    const now = new Date();
    return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  });
  const [newDuration, setNewDuration] = useState(60);
  const [newFocusNotes, setNewFocusNotes] = useState('');

  const hasSubjects = subjects.length > 0;
  const studyTasks = useMemo(() => tasks.filter(t => t.type === 'study'), [tasks]);
  const hasTasks = studyTasks.length > 0;

  // Timer Tick
  useEffect(() => {
    if (timerActive) {
      timerRef.current = window.setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerActive]);

  const formatTimerTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Logic for filtered lists
  const filteredTasks = useMemo(() => {
    const todayStr = new Date().toDateString();
    if (listFilter === 'today') {
      return studyTasks.filter(t => {
        const isToday = new Date(t.date).toDateString() === todayStr;
        const isOverdue = t.status === 'pending' && t.date < new Date().setHours(0,0,0,0);
        return isToday || isOverdue;
      }).sort((a, b) => (a.plannedStartTime || '').localeCompare(b.plannedStartTime || ''));
    }
    return studyTasks;
  }, [studyTasks, listFilter]);

  // Weekly Summary Stats
  const weeklySummary = useMemo(() => {
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recentEntries = studyProgressEntries.filter(e => e.date >= weekAgo);
    const recentTasks = studyTasks.filter(t => t.date >= weekAgo && t.status === 'completed');
    
    const actualMinutes = recentEntries.reduce((acc, e) => acc + (e.actualMinutes || 0), 0);
    const plannedMinutes = recentTasks.reduce((acc, t) => acc + (t.plannedMinutes || 0), 0);
    
    return {
      completedCount: recentTasks.length,
      actualMinutes,
      plannedMinutes,
      hasData: recentEntries.length > 0 || recentTasks.length > 0
    };
  }, [studyProgressEntries, studyTasks]);

  const handleToggleTask = (taskId: string) => {
    const updatedTasks = tasks.map(t => {
      if (t.id === taskId) {
        const isCompleting = t.status === 'pending';
        if (isCompleting) setRecordingForTaskId(taskId);
        // FIX: Cast string literals to 'pending' | 'completed' to prevent TS inference widening to 'string'
        return { 
          ...t, 
          status: (isCompleting ? 'completed' : 'pending') as 'pending' | 'completed',
          completedAt: isCompleting ? Date.now() : undefined
        };
      }
      return t;
    });
    onUpdateTasks(updatedTasks);
  };

  const handleSaveTimerSession = () => {
    if (!selectedTimerTaskId || elapsedSeconds === 0) return;
    setIsSavingSession(true);
  };

  const confirmSaveSession = () => {
    const newEntry: StudyProgressEntry = {
      id: Math.random().toString(36).substr(2, 9),
      taskId: selectedTimerTaskId,
      date: Date.now(),
      actualMinutes: Math.round(elapsedSeconds / 60),
      notes: sessionNotes.trim() || undefined
    };
    onUpdateProgress([newEntry, ...studyProgressEntries]);
    setElapsedSeconds(0);
    setTimerActive(false);
    setIsSavingSession(false);
    setSessionNotes('');
  };

  const handleAddStudyTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newSubjectId) return;

    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: newTitle.trim(),
      subjectId: newSubjectId,
      plannedMinutes: newDuration,
      date: new Date().setHours(0,0,0,0),
      plannedStartTime: newStartTime,
      focusNotes: newFocusNotes.trim() || undefined,
      priority: 'medium',
      status: 'pending',
      type: 'study'
    };

    onUpdateTasks([newTask, ...tasks]);
    setNewTitle('');
    setNewFocusNotes('');
    setViewMode('main');
  };

  // Step 1: No Subjects Gate
  if (!hasSubjects) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-8 animate-in fade-in duration-500">
        <div className="max-w-sm w-full bg-white rounded-[4rem] p-10 shadow-2xl text-center flex flex-col items-center gap-10">
          <div className="w-24 h-24 rounded-[3rem] bg-emerald-50 text-emerald-500 flex items-center justify-center border border-emerald-100 animate-pulse">
            <LayoutGrid size={48} strokeWidth={1.5} />
          </div>
          <div className="space-y-3">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-tight">Add subjects first</h2>
            <p className="text-sm font-medium text-slate-400 leading-relaxed px-4">To use Study Hub, define your academy curriculum in Settings.</p>
          </div>
          <button onClick={onGoToSettings} className="w-full py-5 rounded-[2.5rem] bg-slate-900 text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all">
            Go to Settings <ArrowRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  // Step 2: Prompt for First Task
  if (!hasTasks && viewMode === 'main') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col p-6 animate-in slide-in-from-right duration-500">
        <header className="mb-10 pt-12">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm mb-6"><ChevronLeft size={24} /></button>
          <h1 className="text-4xl font-black tracking-tighter text-slate-900">Study Hub</h1>
          <p className="text-sm font-bold text-slate-400">Add your first session to start</p>
        </header>

        <div className="flex-1 flex items-center justify-center pb-20">
          <form onSubmit={handleAddStudyTask} className="w-full max-w-sm bg-white p-10 rounded-[4rem] shadow-xl border border-slate-100 space-y-8 relative overflow-hidden">
            <div className="text-center space-y-2">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Create Study Task</h3>
              <p className="text-xs font-medium text-slate-400">Launch your tracking journey</p>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Title</label>
                <input autoFocus type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="e.g. Thermodynamics Practice" className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-400" />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Subject</label>
                <select value={newSubjectId} onChange={e => setNewSubjectId(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold text-slate-800 outline-none appearance-none">
                  {subjects.map(sub => <option key={sub.id} value={sub.id}>{sub.icon} {sub.name}</option>)}
                </select>
              </div>
            </div>

            <button type="submit" disabled={!newTitle.trim()} className="w-full py-5 rounded-[2.5rem] bg-emerald-500 text-white font-black text-xs uppercase tracking-[0.2em] shadow-xl active:scale-95 disabled:opacity-50">
              Create First Task
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Step 3 & 4: Study Hub Dashboard
  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-500 bg-slate-50/30 overflow-x-hidden">
      <header className="relative pt-12 pb-16 px-6 bg-gradient-to-br from-emerald-500 to-teal-700 text-white overflow-hidden">
        <div className="glossy-shine" />
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all"><ChevronLeft size={24} /></button>
          <div className="flex p-1 bg-white/20 backdrop-blur-md rounded-2xl border border-white/30">
            <button onClick={() => setListFilter('today')} className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${listFilter === 'today' ? 'bg-white text-emerald-700' : 'text-white'}`}>Today</button>
            <button onClick={() => setListFilter('all')} className={`px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${listFilter === 'all' ? 'bg-white text-emerald-700' : 'text-white'}`}>All Tasks</button>
          </div>
          <button onClick={() => setViewMode('add-task')} className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center active:scale-90 transition-all"><Plus size={20} /></button>
        </div>
        <div className="relative z-10">
          <h1 className="text-4xl font-black tracking-tight mb-2">Study Hub</h1>
          <p className="text-sm font-medium text-white/80">{filteredTasks.length} {listFilter === 'today' ? "tasks for today" : "total study items"}</p>
        </div>
      </header>

      <main className="px-6 -mt-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
        
        {/* WEEKLY SUMMARY CARD */}
        <section className="bg-white p-7 rounded-[3.5rem] shadow-xl border border-slate-100 flex items-center justify-between relative overflow-hidden group">
           <div className="space-y-1 relative z-10">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">This Week</p>
              {weeklySummary.hasData ? (
                <div className="space-y-4 pt-2">
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight leading-none">{weeklySummary.completedCount} Tasks <span className="text-slate-300 font-medium tracking-normal text-lg">Completed</span></h3>
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">Effort</span>
                      <span className="text-sm font-black text-slate-700">{weeklySummary.actualMinutes}m logged</span>
                    </div>
                    <div className="w-px h-6 bg-slate-100" />
                    <div className="flex flex-col">
                      <span className="text-[9px] font-black text-indigo-500 uppercase tracking-widest">Planned</span>
                      <span className="text-sm font-black text-slate-700">{weeklySummary.plannedMinutes}m set</span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm font-bold text-slate-300 italic pt-2">No sessions logged this week yet.</p>
              )}
           </div>
           <div className="w-14 h-14 rounded-3xl bg-indigo-50 flex items-center justify-center text-indigo-500">
              <TrendingUp size={28} />
           </div>
        </section>

        {/* SESSION TIMER PANEL */}
        <section className="bg-slate-900 p-8 rounded-[4rem] text-white shadow-2xl relative overflow-hidden">
           <div className="glossy-shine opacity-10" />
           <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                 <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center text-emerald-400 border border-white/10"><Clock size={20}/></div>
                 <div>
                    <h3 className="text-lg font-black tracking-tight">Session Timer</h3>
                    <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">Manual Tracking Mode</p>
                 </div>
              </div>
              <div className="text-4xl font-black tracking-tighter tabular-nums text-emerald-400">{formatTimerTime(elapsedSeconds)}</div>
           </div>

           <div className="space-y-6">
              <div className="space-y-2">
                 <label className="text-[9px] font-black text-white/40 uppercase tracking-widest ml-1">Current Focus Task</label>
                 <select 
                   value={selectedTimerTaskId} 
                   onChange={e => setSelectedTimerTaskId(e.target.value)} 
                   className="w-full px-5 py-4 rounded-2xl bg-white/5 border border-white/10 font-bold text-sm text-white outline-none appearance-none"
                 >
                    <option value="" className="text-slate-900">-- Select Task to Time --</option>
                    {studyTasks.filter(t => t.status === 'pending').map(t => <option key={t.id} value={t.id} className="text-slate-900">{t.title}</option>)}
                 </select>
              </div>

              <div className="flex gap-3">
                 <button 
                  onClick={() => setTimerActive(!timerActive)}
                  className={`flex-1 h-16 rounded-[1.8rem] font-black text-xs uppercase tracking-widest flex items-center justify-center gap-3 transition-all ${timerActive ? 'bg-white/10 text-white' : 'bg-emerald-500 text-white'}`}
                 >
                    {timerActive ? <><Pause size={18}/> Pause</> : <><Play size={18} className="fill-current"/> Start</>}
                 </button>
                 <button 
                  onClick={() => { setElapsedSeconds(0); setTimerActive(false); }}
                  className="w-16 h-16 rounded-[1.8rem] bg-white/5 text-white/40 flex items-center justify-center active:scale-95 transition-all"
                 >
                    <RotateCcw size={20}/>
                 </button>
                 <button 
                   disabled={!selectedTimerTaskId || elapsedSeconds === 0}
                   onClick={handleSaveTimerSession}
                   className="flex-1 h-16 rounded-[1.8rem] bg-slate-800 border border-white/10 text-white font-black text-xs uppercase tracking-widest disabled:opacity-30 flex items-center justify-center gap-2"
                 >
                    <Save size={18}/> Save session
                 </button>
              </div>
              
              <div className="pt-2 flex items-start gap-3">
                 <AlertCircle size={14} className="text-white/20 shrink-0 mt-0.5" />
                 <p className="text-[9px] font-medium text-white/30 leading-relaxed uppercase tracking-widest">You must choose a task to save. Timer will not auto-log effort.</p>
              </div>
           </div>
        </section>

        {/* TASK LIST */}
        <section className="space-y-6">
           <div className="flex items-center justify-between px-2">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">{listFilter === 'today' ? "Today's Backlog" : "All Academic Tasks"}</h3>
              <button onClick={() => setViewMode('add-task')} className="p-2 rounded-xl bg-emerald-50 text-emerald-500 active:scale-90"><Plus size={20}/></button>
           </div>
           
           <div className="space-y-4 pb-20">
              {filteredTasks.length > 0 ? filteredTasks.map(task => {
                const sub = subjects.find(s => s.id === task.subjectId) || subjects[0];
                return (
                  <TaskCard 
                    key={task.id} 
                    task={task} 
                    subject={sub} 
                    onToggle={handleToggleTask} 
                    onClick={() => {}} 
                    onReschedule={() => {}} 
                  />
                );
              }) : (
                <div className="py-16 text-center opacity-30 flex flex-col items-center">
                   <CheckCircle2 size={48} className="mb-4" />
                   <p className="text-xs font-black uppercase tracking-widest">Backlog is clear for this view</p>
                </div>
              )}
           </div>
        </section>
      </main>

      {/* ENHANCED TASK ADD MODAL */}
      {viewMode === 'add-task' && (
        <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="w-full max-w-sm bg-white rounded-[4rem] p-10 space-y-8 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]">
              <div className="glossy-shine opacity-5" />
              <header className="flex justify-between items-center shrink-0">
                 <h2 className="text-2xl font-black text-slate-900">New Study Task</h2>
                 <button onClick={() => setViewMode('main')} className="w-10 h-10 rounded-2xl bg-slate-50 text-slate-300 flex items-center justify-center active:scale-90"><Plus size={20} className="rotate-45"/></button>
              </header>
              
              <form onSubmit={handleAddStudyTask} className="space-y-6 overflow-y-auto no-scrollbar pr-1">
                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Session Goal *</label>
                   <input autoFocus type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="Topic name..." className="w-full px-6 py-4 rounded-2xl bg-slate-50 border-none font-bold outline-none focus:ring-2 focus:ring-emerald-400 transition-all" />
                 </div>

                 <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Subject *</label>
                   <div className="grid grid-cols-2 gap-2">
                      {subjects.map(sub => (
                        <button key={sub.id} type="button" onClick={() => setNewSubjectId(sub.id)} className={`p-3 rounded-xl border-2 text-[10px] font-black transition-all ${newSubjectId === sub.id ? 'bg-slate-900 border-slate-900 text-white shadow-lg' : 'bg-white border-slate-50 text-slate-400'}`}>
                          {sub.icon} {sub.name}
                        </button>
                      ))}
                   </div>
                 </div>

                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Start Time</label>
                       <input type="time" value={newStartTime} onChange={e => setNewStartTime(e.target.value)} className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none font-bold text-sm outline-none focus:ring-2 focus:ring-emerald-400" />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Duration</label>
                       <select value={newDuration} onChange={e => setNewDuration(Number(e.target.value))} className="w-full px-4 py-3 rounded-xl bg-slate-50 border-none font-bold text-sm outline-none appearance-none focus:ring-2 focus:ring-emerald-400">
                          {DURATION_OPTIONS.map(min => <option key={min} value={min}>{min} min</option>)}
                       </select>
                    </div>
                 </div>

                 {newDuration === 240 && (
                   <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 flex items-start gap-3 animate-in zoom-in">
                      <AlertCircle size={16} className="text-amber-500 shrink-0 mt-0.5" />
                      <p className="text-[10px] font-bold text-amber-700 leading-relaxed uppercase tracking-tight">Long study sessions are not advisable. If you need more than 4 hours, add another task now or later.</p>
                   </div>
                 )}

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Focus notes (optional)</label>
                    <textarea value={newFocusNotes} onChange={e => setNewFocusNotes(e.target.value)} placeholder="What do you want to focus on in this chapter/topic?" className="w-full h-24 p-5 rounded-2xl bg-slate-50 border-none font-bold text-sm outline-none focus:ring-2 focus:ring-emerald-400 transition-all resize-none" />
                 </div>

                 <button type="submit" disabled={!newTitle.trim()} className="w-full py-5 rounded-[2.5rem] bg-emerald-500 text-white font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 disabled:opacity-50">Create Task</button>
              </form>
           </div>
        </div>
      )}

      {/* SESSION SAVING OVERLAY (Modal) */}
      {isSavingSession && (
        <div className="fixed inset-0 z-[250] bg-slate-900/40 backdrop-blur-xl flex items-center justify-center p-6 animate-in zoom-in duration-300">
           <div className="w-full max-w-sm bg-white rounded-[4rem] p-10 space-y-8 shadow-2xl relative overflow-hidden">
              <div className="glossy-shine opacity-5" />
              <div className="text-center space-y-2">
                 <h3 className="text-2xl font-black text-slate-900">Finalize Log</h3>
                 <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Logging {Math.round(elapsedSeconds / 60)} minutes effort</p>
              </div>
              <div className="space-y-2">
                 <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Session Takeaways</label>
                 <textarea autoFocus value={sessionNotes} onChange={e => setSessionNotes(e.target.value)} placeholder="What did you achieve?" className="w-full h-32 p-5 rounded-3xl bg-slate-50 border-none font-bold text-sm outline-none focus:ring-2 focus:ring-emerald-400 transition-all resize-none" />
              </div>
              <div className="flex gap-4">
                 <button onClick={() => setIsSavingSession(false)} className="flex-1 py-5 rounded-[2rem] bg-slate-50 text-slate-400 font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all">Discard</button>
                 <button onClick={confirmSaveSession} className="flex-1 py-5 rounded-[2rem] bg-slate-900 text-white font-black text-[10px] uppercase tracking-widest shadow-xl active:scale-95 transition-all">Log Session</button>
              </div>
           </div>
        </div>
      )}

      {/* POST-COMPLETION PROGRESS PANEL */}
      {recordingForTaskId && (
        <div className="fixed inset-0 z-[250] bg-slate-900/20 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
           <div className="w-full max-w-sm bg-white rounded-[4rem] p-10 space-y-8 shadow-2xl border-2 border-emerald-400 relative overflow-hidden text-center">
              <div className="w-20 h-20 bg-emerald-50 rounded-[2.5rem] flex items-center justify-center text-emerald-500 mx-auto border-2 border-emerald-100"><CheckCircle2 size={40}/></div>
              <div>
                 <h3 className="text-2xl font-black text-slate-900 tracking-tight">Record Progress?</h3>
                 <p className="text-sm font-medium text-slate-400 mt-1 leading-relaxed">Task complete. Log your actual study time for accurate weekly stats.</p>
              </div>
              <div className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Time Spent (Optional)</label>
                    <input type="number" placeholder="Minutes..." className="w-full p-4 rounded-xl bg-slate-50 border-none text-center font-black text-xl" />
                 </div>
              </div>
              <div className="flex flex-col gap-3">
                 <button onClick={() => setRecordingForTaskId(null)} className="w-full py-5 rounded-[2.2rem] bg-slate-900 text-white font-black text-xs uppercase tracking-widest shadow-xl active:scale-95">Save Entry</button>
                 <button onClick={() => setRecordingForTaskId(null)} className="w-full py-5 rounded-[2.2rem] bg-slate-50 text-slate-400 font-black text-xs uppercase tracking-widest active:scale-95">Skip</button>
              </div>
           </div>
        </div>
      )}

      {/* FLOATING ACTION BAR */}
      <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
        <div className="glass-card p-2 rounded-[3.5rem] shadow-2xl border-white flex items-center gap-2 pointer-events-auto backdrop-blur-3xl">
           <button onClick={() => setViewMode('add-task')} className="flex items-center gap-3 px-8 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl active:scale-95 transition-all group">
              <Plus size={20} className="group-hover:rotate-90 transition-transform" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em]">Add Study Task</span>
           </button>
        </div>
      </div>
    </div>
  );
};

export default StudyHub;