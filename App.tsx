import React, { useState, useMemo, useEffect } from 'react';
import { 
  Settings, 
  Search, 
  Home, 
  Calendar,
  CheckCircle2, 
  BookMarked, 
  User, 
  Zap,
  Star,
  ArrowUpRight,
  Target,
  Clock,
  Briefcase,
  Flame,
  Award,
  Sun,
  Rocket,
  Layout,
  Wallet,
  BookOpen,
  ClipboardList,
  Sparkles,
  Receipt,
  Film
} from 'lucide-react';
import { CATEGORIES, MOCK_ANALYTICS, INITIAL_SUBJECTS, MOCK_TASKS, MOCK_EXAMS, MOCK_SKILLS, MOCK_SIDE_HUSTLES, DEFAULT_REMINDERS, DEFAULT_EXPENSE_CATEGORIES } from '@/constants';
import StudyHub from '@/components/StudyHub';
import ExamPrepHub from '@/components/ExamPrepHub';
import ExamDetail from '@/components/ExamDetail';
import SkillsHub from '@/components/SkillsHub';
import SkillDetail from '@/components/SkillDetail';
import ExpensesHub from '@/components/ExpensesHub';
import LeisureHub from '@/components/LeisureHub';
import SideHustlesHub from '@/components/SideHustlesHub';
import SideHustleDetail from '@/components/SideHustleDetail';
import SideHustleForm from '@/components/SideHustleForm';
import TaskForm from '@/components/TaskForm';
import TaskCard from '@/components/TaskCard';
import EmptyState from '@/components/EmptyState';
import SubjectManager from '@/components/SubjectManager';
import ProgressTracker from '@/components/ProgressTracker';
import SubjectGate from '@/components/SubjectGate';
import SettingsScreen from '@/components/SettingsScreen';
import NotificationSettings from '@/components/NotificationSettings';
import WeeklyPlanner from '@/components/WeeklyPlanner';
import PrivacyView from '@/components/PrivacyView';
import AuthScreen from '@/components/AuthScreen';
import { Subject, Task, Exam, Skill, SideHustle, TaskType, ReminderSettings, SkillJournalEntry, Expense, ExpenseCategory, LeisureEntry, SideHustleJournalEntry, SideHustleTransaction, AppState, StudyProgressEntry, CashBookEntry, CurrencySettings, AuthState } from '@/types';
import { sortTasks } from '@/utils/taskHelpers';
import { loadAppState, saveAppState } from '@/utils/storage';

type ViewState = 
  | 'home' 
  | 'study-hub' 
  | 'exam-prep' 
  | 'exam-detail' 
  | 'skills-hub' 
  | 'skill-detail' 
  | 'expenses-hub' 
  | 'leisure-hub' 
  | 'side-hustle-hub' 
  | 'hustle-detail' 
  | 'hustle-form' 
  | 'task-form' 
  | 'subject-manager' 
  | 'progress-tracker' 
  | 'subject-gate' 
  | 'settings' 
  | 'notifications-view' 
  | 'weekly-planner'
  | 'privacy';

const App: React.FC = () => {
  // Load initial data from storage or fallback to defaults
  const savedState = loadAppState();

  const [activeTab, setActiveTab] = useState('home');
  const [view, setView] = useState<ViewState>('home');
  const [intendedView, setIntendedView] = useState<ViewState | null>(null);
  const [subjectGateInitialMode, setSubjectGateInitialMode] = useState<'add' | 'none'>('none');
  
  // Persistent State
  const [subjects, setSubjects] = useState<Subject[]>(savedState?.subjects ?? INITIAL_SUBJECTS);
  const [tasks, setTasks] = useState<Task[]>(savedState?.tasks ?? MOCK_TASKS);
  const [exams, setExams] = useState<Exam[]>(savedState?.exams ?? MOCK_EXAMS);
  const [skills, setSkills] = useState<Skill[]>(savedState?.skills ?? MOCK_SKILLS);
  const [skillJournal, setSkillJournal] = useState<SkillJournalEntry[]>(savedState?.skillJournal ?? []);
  const [expenses, setExpenses] = useState<Expense[]>(savedState?.expenses ?? []);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>(savedState?.expenseCategories ?? DEFAULT_EXPENSE_CATEGORIES);
  const [leisureEntries, setLeisureEntries] = useState<LeisureEntry[]>(savedState?.leisureEntries ?? []);
  const [sideHustles, setSideHustles] = useState<SideHustle[]>(savedState?.sideHustles ?? MOCK_SIDE_HUSTLES);
  const [sideHustleJournals, setSideHustleJournals] = useState<SideHustleJournalEntry[]>(savedState?.sideHustleJournals ?? []);
  const [sideHustleTx, setSideHustleTx] = useState<SideHustleTransaction[]>(savedState?.sideHustleTx ?? []);
  const [reminders, setReminders] = useState<ReminderSettings>(savedState?.reminders ?? DEFAULT_REMINDERS);
  const [studyProgressEntries, setStudyProgressEntries] = useState<StudyProgressEntry[]>(savedState?.studyProgressEntries ?? []);
  const [cashBookEntries, setCashBookEntries] = useState<CashBookEntry[]>(savedState?.cashBookEntries ?? []);
  
  // Requirement: Per-user currency storage mapping
  const [currencyByUserId, setCurrencyByUserId] = useState<Record<string, CurrencySettings>>(savedState?.currencyByUserId ?? {});
  const [auth, setAuth] = useState<AuthState>(savedState?.auth ?? { isLoggedIn: false });
  const [onboarding, setOnboarding] = useState(savedState?.onboarding ?? { hasCompleted: false });

  // Derived Active Currency for formatting - Centralized Source of Truth
  const activeCurrency = useMemo(() => {
    const userId = auth.userId;
    // 1. Check user-specific storage
    if (userId && currencyByUserId[userId]) {
      return currencyByUserId[userId];
    }
    // 2. Fallback to legacy global setting if migrating
    if (savedState?.currency) {
      return savedState.currency;
    }
    // 3. Absolute fallback
    return { code: 'USD', symbol: '$' };
  }, [auth.userId, currencyByUserId, savedState?.currency]);

  // Centralized Auto-Sync Hook
  useEffect(() => {
    const currentState: AppState = {
      subjects,
      tasks,
      exams,
      skills,
      skillJournal,
      expenses,
      expenseCategories,
      leisureEntries,
      sideHustles,
      sideHustleJournals,
      sideHustleTx,
      reminders,
      studyProgressEntries,
      cashBookEntries,
      currencyByUserId,
      auth,
      onboarding,
      // Maintain legacy field for one last hop during transition
      currency: activeCurrency 
    };
    saveAppState(currentState);
  }, [
    subjects, tasks, exams, skills, skillJournal, expenses, 
    expenseCategories, leisureEntries, sideHustles, 
    sideHustleJournals, sideHustleTx, reminders, studyProgressEntries, 
    cashBookEntries, currencyByUserId, auth, onboarding, activeCurrency
  ]);

  const [selectedExamId, setSelectedExamId] = useState<string | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<string | null>(null);
  const [selectedHustleId, setSelectedHustleId] = useState<string | null>(null);

  // Task form state
  const [taskFormMode, setTaskFormMode] = useState<'add' | 'edit'>('add');
  const [editingTask, setEditingTask] = useState<Task | undefined>(undefined);
  const [fixedTaskType, setFixedTaskType] = useState<TaskType | undefined>(undefined);
  const [currentLinkedExamId, setCurrentLinkedExamId] = useState<string | undefined>(undefined);
  const [currentLinkedSkillId, setCurrentLinkedSkillId] = useState<string | undefined>(undefined);
  const [preSelectedSubjectId, setPreSelectedSubjectId] = useState<string | undefined>(undefined);
  const [previousView, setPreviousView] = useState<ViewState>('home');
  const [returnToTaskForm, setReturnToTaskForm] = useState(false);

  const handleAuthComplete = (data: { provider: 'google' | 'email'; email?: string; userId: string; currency: CurrencySettings }) => {
    setAuth({
      isLoggedIn: true,
      provider: data.provider,
      email: data.email,
      userId: data.userId
    });
    // Set initial currency for this new/returning user
    setCurrencyByUserId(prev => ({
      ...prev,
      [data.userId]: data.currency
    }));
    setOnboarding({ hasCompleted: true });
  };

  const handleUpdateCurrency = (newCurrency: CurrencySettings) => {
    if (auth.userId) {
      setCurrencyByUserId(prev => ({
        ...prev,
        [auth.userId!]: newCurrency
      }));
    }
  };

  const handleUpdateSubjects = (newSubjects: Subject[]) => {
    const wasEmpty = subjects.length === 0;
    setSubjects(newSubjects);
    if (wasEmpty && newSubjects.length > 0) {
      setSubjectGateInitialMode('none');
      if (intendedView) {
        const target = intendedView;
        setIntendedView(null);
        setView(target);
      } else if (returnToTaskForm) {
        setReturnToTaskForm(false);
        setView('task-form');
      }
    }
  };

  const navigateWithGate = (target: ViewState) => {
    if ((target === 'study-hub' || target === 'exam-prep' || target === 'weekly-planner') && subjects.length === 0) {
      setIntendedView(target);
      setView('subject-gate');
    } else {
      setView(target);
    }
  };

  const handleUpdateTasks = (newTasks: Task[]) => setTasks(newTasks);
  const handleUpdateExams = (newExams: Exam[]) => setExams(newExams);
  const handleUpdateReminders = (newReminders: ReminderSettings) => setReminders(newReminders);

  const handleToggleTask = (taskId: string) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        const isCompleting = t.status === 'pending';
        return { 
          ...t, 
          status: isCompleting ? 'completed' : 'pending',
          completedAt: isCompleting ? Date.now() : undefined
        };
      }
      return t;
    }));
  };

  const handleRescheduleTask = (taskId: string) => {
    setTasks(tasks.map(t => {
      if (t.id === taskId) {
        const d = new Date(t.date);
        d.setDate(d.getDate() + 1);
        return { ...t, date: d.getTime() };
      }
      return t;
    }));
  };

  const handleOpenAddTask = (type?: TaskType, linkedExamId?: string, linkedSkillId?: string, subjectId?: string) => {
    setPreviousView(view);
    setFixedTaskType(type);
    setCurrentLinkedExamId(linkedExamId);
    setCurrentLinkedSkillId(linkedSkillId);
    setPreSelectedSubjectId(subjectId);
    
    if (type !== 'skill' && type !== 'leisure' && type !== 'hustle' && subjects.length === 0) {
      setReturnToTaskForm(true);
      setView('subject-gate');
      return;
    }

    setTaskFormMode('add');
    setEditingTask(undefined);
    setView('task-form');
  };

  const handleOpenEditTask = (task: Task, isLockedFromHub?: boolean) => {
    setPreviousView(view);
    setFixedTaskType(isLockedFromHub ? task.type : undefined);
    setTaskFormMode('edit');
    setEditingTask(task);
    setView('task-form');
  };

  const handleSaveTask = (taskData: Omit<Task, 'id' | 'status'> | Task) => {
    if ('id' in taskData) {
      setTasks(tasks.map(t => t.id === taskData.id ? { ...t, ...taskData } : t));
    } else {
      const newTask: Task = {
        ...taskData,
        id: Math.random().toString(36).substr(2, 9),
        status: 'pending',
        linkedExamId: currentLinkedExamId,
        skillId: currentLinkedSkillId
      };
      setTasks([newTask, ...tasks]);
    }
    setView(previousView);
    setCurrentLinkedExamId(undefined);
    setCurrentLinkedSkillId(undefined);
    setPreSelectedSubjectId(undefined);
    setFixedTaskType(undefined);
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
    setView(previousView);
  };

  const handleAddSkill = (newSkill: Skill, firstTaskTitle?: string) => {
    setSkills([...skills, newSkill]);
    if (firstTaskTitle) {
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9), title: firstTaskTitle, subjectId: newSkill.id, 
        plannedMinutes: newSkill.sessionMinutes || 30, date: Date.now(), priority: 'medium', status: 'pending', type: 'skill', skillId: newSkill.id
      };
      setTasks([newTask, ...tasks]);
    }
  };

  const handleAddSkillJournalEntry = (entry: SkillJournalEntry) => {
    setSkillJournal([entry, ...skillJournal]);
  };

  const handleAddExpense = (expense: Expense) => {
    setExpenses([expense, ...expenses]);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(expenses.filter(e => e.id !== id));
  };

  const handleAddLeisure = (entry: LeisureEntry) => {
    setLeisureEntries([entry, ...leisureEntries]);
  };

  const handleUpdateLeisure = (entry: LeisureEntry) => {
    setLeisureEntries(leisureEntries.map(e => e.id === entry.id ? entry : e));
  };

  const handleDeleteLeisure = (id: string) => {
    setLeisureEntries(leisureEntries.filter(e => e.id !== id));
  };

  const selectedExam = useMemo(() => exams.find(e => e.id === selectedExamId), [exams, selectedExamId]);
  const selectedSkill = useMemo(() => skills.find(s => s.id === selectedSkillId), [skills, selectedSkillId]);
  const selectedHustle = useMemo(() => sideHustles.find(h => h.id === selectedHustleId), [sideHustles, selectedHustleId]);

  const sortedTodayTasks = useMemo(() => {
    const todayStr = new Date().toDateString();
    const today = tasks.filter(t => new Date(t.date).toDateString() === todayStr);
    return sortTasks(today);
  }, [tasks]);

  const todayMetrics = useMemo(() => {
    const total = sortedTodayTasks.length;
    const completed = sortedTodayTasks.filter(t => t.status === 'completed').length;
    const plannedMinutes = sortedTodayTasks.reduce((acc, t) => acc + t.plannedMinutes, 0);
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    return { total, completed, plannedMinutes, percentage };
  }, [sortedTodayTasks]);

  // Initial Setup / Login Screen
  if (!auth.isLoggedIn || !onboarding.hasCompleted) {
    return <AuthScreen onComplete={handleAuthComplete} />;
  }

  if (view === 'subject-gate') {
    return <SubjectGate onAdd={() => { setSubjectGateInitialMode('add'); setView('subject-manager'); }} onCancel={() => { setIntendedView(null); setView('home'); }} />;
  }

  if (view === 'task-form') {
    return (
      <TaskForm 
        mode={taskFormMode} task={editingTask} subjects={subjects} skills={skills} fixedType={fixedTaskType} initialSubjectId={preSelectedSubjectId}
        onSave={handleSaveTask} onDelete={handleDeleteTask} onCancel={() => setView(previousView)}
      />
    );
  }

  if (view === 'hustle-form') {
    return <SideHustleForm onSave={(h) => { setSideHustles([...sideHustles, h]); setView('side-hustle-hub'); }} onCancel={() => setView('side-hustle-hub')} />;
  }

  if (view === 'subject-manager') {
    return <SubjectManager subjects={subjects} tasks={tasks} initialMode={subjectGateInitialMode} onUpdateSubjects={handleUpdateSubjects} onUpdateTasks={handleUpdateTasks} onBack={() => { setSubjectGateInitialMode('none'); setView(intendedView ? 'home' : (activeTab === 'settings' ? 'settings' : previousView)); }} />;
  }

  if (view === 'notifications-view') {
    return <NotificationSettings settings={reminders} onUpdate={handleUpdateReminders} onBack={() => setView('settings')} />;
  }

  if (view === 'study-hub') {
    return (
      <StudyHub 
        subjects={subjects} 
        tasks={tasks} 
        studyProgressEntries={studyProgressEntries}
        reminders={reminders} 
        onUpdateSubjects={handleUpdateSubjects} 
        onUpdateTasks={handleUpdateTasks} 
        onUpdateReminders={handleUpdateReminders} 
        onUpdateProgress={(entries) => setStudyProgressEntries(entries)}
        onBack={() => setView('home')} 
        onGoToSettings={() => setView('settings')}
      />
    );
  }

  if (view === 'weekly-planner') {
    return <WeeklyPlanner tasks={tasks} subjects={subjects} onBack={() => setView('home')} onUpdateTasks={handleUpdateTasks} onAddTask={handleOpenAddTask} onEditTask={handleOpenEditTask} />;
  }

  if (view === 'exam-prep') {
    return <ExamPrepHub subjects={subjects} tasks={tasks} exams={exams} onBack={() => setView('home')} onUpdateExams={handleUpdateExams} onUpdateTasks={handleUpdateTasks} onOpenExamDetail={(exam) => { setSelectedExamId(exam.id); setView('exam-detail'); }} onAddTask={() => handleOpenAddTask('exam')} onEditTask={(task) => handleOpenEditTask(task, true)} />;
  }

  if (view === 'exam-detail' && selectedExam) {
    return <ExamDetail exam={selectedExam} subjects={subjects} tasks={tasks} onBack={() => setView('exam-prep')} onUpdateTasks={handleUpdateTasks} onAddTask={(linkedExamId, subjectId) => handleOpenAddTask('exam', linkedExamId, undefined, subjectId)} onEditTask={(task) => handleOpenEditTask(task, true)} onDeleteExam={(id) => { handleUpdateExams(exams.filter(e => e.id !== id)); setView('exam-prep'); }} />;
  }

  if (view === 'skills-hub') {
    return <SkillsHub skills={skills} tasks={tasks} onBack={() => setView('home')} onOpenSkillDetail={(skill) => { setSelectedSkillId(skill.id); setView('skill-detail'); }} onAddSkill={handleAddSkill} onAddTask={() => handleOpenAddTask('skill')} />;
  }

  if (view === 'skill-detail' && selectedSkill) {
    return <SkillDetail skill={selectedSkill} tasks={tasks} journalEntries={skillJournal} subjects={subjects} onBack={() => setView('skills-hub')} onUpdateTasks={handleUpdateTasks} onAddTask={(skillId) => handleOpenAddTask('skill', undefined, skillId)} onEditTask={(task) => handleOpenEditTask(task, true)} onAddJournalEntry={handleAddSkillJournalEntry} onDeleteSkill={(id) => { setSkills(skills.filter(s => s.id !== id)); setView('skills-hub'); }} />;
  }

  if (view === 'expenses-hub') {
    return (
      <ExpensesHub 
        expenses={expenses} 
        categories={expenseCategories} 
        cashBookEntries={cashBookEntries}
        currency={activeCurrency}
        onAddExpense={handleAddExpense} 
        onDeleteExpense={handleDeleteExpense} 
        onUpdateCashBook={setCashBookEntries}
        onBack={() => setView('home')} 
      />
    );
  }

  if (view === 'leisure-hub') {
    return <LeisureHub entries={leisureEntries} onBack={() => setView('home')} onAddLeisure={handleAddLeisure} onUpdateLeisure={handleUpdateLeisure} onDeleteLeisure={handleDeleteLeisure} />;
  }

  if (view === 'side-hustle-hub') {
    return (
      <SideHustlesHub 
        hustles={sideHustles} tasks={tasks} onBack={() => setView('home')} 
        onOpenHustleDetail={(hustle) => { setSelectedHustleId(hustle.id); setView('hustle-detail'); }} 
        onAddHustle={() => setView('hustle-form')} onAddTask={() => handleOpenAddTask('hustle')} 
      />
    );
  }

  if (view === 'hustle-detail' && selectedHustle) {
    return (
      <SideHustleDetail 
        hustle={selectedHustle} tasks={tasks} journalEntries={sideHustleJournals} transactions={sideHustleTx} subjects={subjects}
        currency={activeCurrency}
        onBack={() => setView('side-hustle-hub')} onUpdateTasks={handleUpdateTasks} onAddTask={() => handleOpenAddTask('hustle', undefined, selectedHustle.id)} onEditTask={(task) => handleOpenEditTask(task, true)}
        onDeleteHustle={(id) => { setSideHustles(sideHustles.filter(h => h.id !== id)); setView('side-hustle-hub'); }}
        onAddJournal={(e) => setSideHustleJournals([e, ...sideHustleJournals])} onDeleteJournal={(id) => setSideHustleJournals(sideHustleJournals.filter(j => j.id !== id))}
        onAddTransaction={(tx) => setSideHustleTx([tx, ...sideHustleTx])} onDeleteTransaction={(id) => setSideHustleTx(sideHustleTx.filter(t => t.id !== id))}
        onUpdateStatus={(id, s) => setSideHustles(sideHustles.map(h => h.id === id ? { ...h, status: s } : h))}
      />
    );
  }

  if (view === 'progress-tracker') {
    return <ProgressTracker tasks={tasks} subjects={subjects} sideHustles={sideHustles} onBack={() => setView('home')} />;
  }

  if (view === 'settings') {
    return (
      <SettingsScreen 
        currency={activeCurrency}
        onUpdateCurrency={handleUpdateCurrency}
        onBack={() => setView('home')} 
        onOpenSubjects={() => setView('subject-manager')} 
        onOpenNotifications={() => setView('notifications-view')} 
        onOpenPrivacy={() => setView('privacy')} 
      />
    );
  }

  if (view === 'privacy') {
    return <PrivacyView onBack={() => setView('settings')} />;
  }

  const quickAccessModules = [
    { label: 'Study Hub', sub: 'Course Mastery', icon: BookOpen, gradient: 'from-indigo-500 to-violet-500', action: () => navigateWithGate('study-hub') },
    { label: 'Exam Prep', sub: 'Revision Strategy', icon: ClipboardList, gradient: 'from-rose-500 to-orange-500', action: () => navigateWithGate('exam-prep') },
    { label: 'Skills Lab', sub: 'Personal Growth', icon: Sparkles, gradient: 'from-emerald-500 to-teal-500', action: () => setView('skills-hub') },
    { label: 'Expenses', sub: 'Financial Tracker', icon: Receipt, gradient: 'from-sky-500 to-blue-600', action: () => setView('expenses-hub') },
    { label: 'Leisure', sub: 'Rest & Play', icon: Film, gradient: 'from-fuchsia-500 to-pink-500', action: () => setView('leisure-hub') },
    { label: 'Side Hustle', sub: 'Build & Build', icon: Rocket, gradient: 'from-amber-500 to-yellow-500', action: () => setView('side-hustle-hub') },
  ];

  return (
    <div className="min-h-screen pb-32 animate-in fade-in duration-700 bg-slate-50/50 overflow-x-hidden">
      <header className="sticky top-0 z-50 px-6 pt-12 pb-5 bg-white/70 backdrop-blur-3xl flex items-center justify-between border-b border-white/40">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.25em]">GlobalPath Student</span>
          </div>
          <h2 className="text-xl font-black text-slate-900 leading-tight tracking-tight">
            {auth.email ? `Hi, ${auth.email.split('@')[0]}!` : 'Morning!'}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <button className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 hover:text-emerald-500 hover:border-emerald-200 transition-all shadow-sm active:scale-90">
            <Search size={22} />
          </button>
          <button onClick={() => { setActiveTab('settings'); setView('settings'); }} className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm active:scale-90">
            <Settings size={22} />
          </button>
        </div>
      </header>

      <main className="px-6 mt-8 space-y-10 max-w-lg mx-auto">
        <section 
          onClick={() => setView('progress-tracker')}
          className="space-y-4 cursor-pointer active:scale-[0.99] transition-all group"
        >
          <div className="bg-white p-7 rounded-[3rem] shadow-xl border border-white flex items-center justify-between relative overflow-hidden">
            <div className="glossy-shine opacity-5" />
            <div className="space-y-1 relative z-10">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Daily Progress</p>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight group-hover:text-emerald-600 transition-colors">
                {todayMetrics.completed} of {todayMetrics.total} tasks completed
              </h3>
              <div className="flex items-center gap-2 mt-2">
                <Clock size={12} className="text-slate-300" />
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                  {todayMetrics.plannedMinutes} min planned today
                </p>
              </div>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
               <CheckCircle2 size={32} />
            </div>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-white shadow-inner">
             <div 
               className="h-full bg-emerald-500 shadow-[0_0_12px_#10b981] transition-all duration-1000 ease-out" 
               style={{ width: `${todayMetrics.percentage}%` }} 
             />
          </div>
        </section>

        {/* Quick Access Grid */}
        <section className="space-y-5">
          <h2 className="text-xl font-black text-slate-900 tracking-tight ml-2">Quick Access</h2>
          <div className="grid grid-cols-2 gap-4">
            {quickAccessModules.map((mod, idx) => (
              <button 
                key={idx}
                onClick={mod.action}
                className={`relative overflow-hidden p-6 h-48 rounded-[2.5rem] bg-gradient-to-br ${mod.gradient} shadow-lg shadow-slate-200/50 flex flex-col justify-between items-start text-left active:scale-95 hover:scale-[1.02] transition-all duration-300 group`}
              >
                <div className="glossy-shine opacity-20" />
                <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/20 transition-transform group-hover:rotate-6">
                  <mod.icon size={28} strokeWidth={2.5} />
                </div>
                <div className="relative z-10">
                  <h3 className="text-lg font-black text-white leading-tight tracking-tight">{mod.label}</h3>
                  <p className="text-[10px] font-bold text-white/70 uppercase tracking-widest mt-1">{mod.sub}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="glass-card p-8 rounded-[4rem] border border-white relative overflow-hidden shadow-2xl shadow-emerald-100/20 group cursor-pointer" onClick={() => setView('progress-tracker')}>
          <div className="flex items-center justify-between mb-10 relative z-10">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Life Equilibrium</h2>
              <p className="text-xs font-bold text-slate-400">Holistic productivity score</p>
            </div>
            <div className="px-5 py-2.5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center gap-2 shadow-sm transition-transform group-hover:scale-105">
              <span className="text-xs font-black text-slate-400">
                {tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0}%
              </span>
              <ArrowUpRight size={16} className="text-slate-300" strokeWidth={4} />
            </div>
          </div>
          <div className="flex flex-col items-center gap-12 relative z-10">
            <div className="relative w-52 h-52">
              <div className="absolute inset-0 flex items-center justify-center text-center">
                <div>
                  <p className="text-[11px] font-black text-slate-300 uppercase tracking-[0.2em] mb-1">Efficiency</p>
                  <p className="text-5xl font-black text-slate-900 tracking-tighter drop-shadow-sm">
                    {tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'completed').length / tasks.length) * 100) : 0}
                  </p>
                </div>
              </div>
              <svg width="208" height="208" viewBox="0 0 160 160" className="transform -rotate-90">
                <circle cx="80" cy="80" r="70" fill="transparent" stroke="rgba(0,0,0,0.05)" strokeWidth="15" />
                <circle 
                  cx="80" cy="80" r="70" fill="transparent" 
                  stroke="#10b981" strokeWidth="15" 
                  strokeDasharray={440} 
                  strokeDashoffset={440 * (1 - (tasks.length > 0 ? tasks.filter(t => t.status === 'completed').length / tasks.length : 0))}
                  strokeLinecap="round"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
            </div>
          </div>
        </section>

        {sortedTodayTasks.length === 0 ? (
          <EmptyState 
            icon={<Layout />}
            headline="Your day is clear."
            subtext="Add a task or enjoy the free time you planned."
            ctaText="Add Task Today"
            onAction={() => handleOpenAddTask()}
            colorClass="text-emerald-400"
          />
        ) : (
          <section className="space-y-6">
            <div className="flex items-center justify-between mb-2 px-2">
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Today's Focus</h2>
              <button onClick={() => navigateWithGate('study-hub')} className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-xl">View Hub</button>
            </div>
            <div className="space-y-4">
              {sortedTodayTasks.map((task) => {
                let contextSubject = subjects.find(s => s.id === task.subjectId);
                if (!contextSubject && task.type === 'skill') {
                  const skill = skills.find(s => s.id === task.subjectId || s.id === task.skillId);
                  if (skill) {
                    contextSubject = {
                      id: skill.id, name: skill.name, icon: skill.icon, color: skill.color, gradient: `from-${skill.color} to-${skill.color}`, isArchived: false, weeklyProgress: 0, totalHours: 0
                    };
                  }
                } else if (!contextSubject && task.type === 'hustle') {
                  const hustle = sideHustles.find(h => h.id === task.subjectId);
                  if (hustle) {
                    contextSubject = {
                      id: hustle.id, name: hustle.name, icon: hustle.icon, color: hustle.color, gradient: `from-${hustle.color} to-${hustle.color}`, isArchived: false, weeklyProgress: 0, totalHours: 0
                    };
                  }
                }
                const subject = contextSubject || subjects[0];
                return (
                  <TaskCard 
                    key={task.id}
                    task={task}
                    subject={subject}
                    allTasks={tasks}
                    onToggle={handleToggleTask}
                    onClick={(t) => handleOpenEditTask(t)}
                    onReschedule={handleRescheduleTask}
                  />
                );
              })}
            </div>
          </section>
        )}
      </main>

      <nav className="fixed bottom-10 left-1/2 -translate-x-1/2 w-[90%] max-w-md h-22 bg-white/80 backdrop-blur-3xl rounded-[3rem] p-4 z-50 flex items-center justify-between border border-white shadow-[0_25px_60px_-15px_rgba(16,185,129,0.3)]">
        {[
          { id: 'home', icon: Home, label: 'Today' },
          { id: 'plans', icon: Calendar, label: 'Planner' },
          { id: 'progress', icon: CheckCircle2, label: 'Progress' },
          { id: 'settings', icon: Settings, label: 'Settings' }
        ].map((tab) => (
          <button 
            key={tab.id} 
            onClick={() => {
              setActiveTab(tab.id);
              if (tab.id === 'progress') setView('progress-tracker');
              else if (tab.id === 'home') setView('home');
              else if (tab.id === 'plans') navigateWithGate('weekly-planner');
              else if (tab.id === 'settings') setView('settings');
            }} 
            className={`flex flex-col items-center justify-center gap-2 flex-1 transition-all duration-300 ${activeTab === tab.id ? 'text-emerald-600 scale-105' : 'text-slate-300'}`}
          >
            <div className={`p-3 rounded-2xl transition-all duration-300 ${activeTab === tab.id ? 'bg-emerald-50' : 'hover:bg-slate-50'}`}>
              <tab.icon size={26} strokeWidth={activeTab === tab.id ? 3 : 2} />
            </div>
            <span className={`text-[9px] font-black uppercase tracking-[0.2em] transition-all duration-300 ${activeTab === tab.id ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>
              {tab.label}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;