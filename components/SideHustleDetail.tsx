import React, { useMemo, useState } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Sparkles, 
  Trash2, 
  CheckCircle2, 
  Rocket, 
  Clock, 
  TrendingUp,
  Award, 
  Zap,
  Target,
  LayoutGrid,
  ListTodo,
  MessageSquare,
  Coins,
  Calendar,
  AlertCircle,
  TrendingDown,
  Info
} from 'lucide-react';
import { SideHustle, Task, Subject, SideHustleJournalEntry, SideHustleTransaction, TransactionType, CurrencySettings } from '../types';
import TaskCard from './TaskCard';
import EmptyState from './EmptyState';
import { formatMoney } from '../utils/money';

interface SideHustleDetailProps {
  hustle: SideHustle;
  tasks: Task[];
  journalEntries: SideHustleJournalEntry[];
  transactions: SideHustleTransaction[];
  subjects: Subject[];
  currency: CurrencySettings;
  onBack: () => void;
  onUpdateTasks: (tasks: Task[]) => void;
  onAddTask: () => void;
  onEditTask: (task: Task) => void;
  onDeleteHustle: (id: string) => void;
  onAddJournal: (entry: SideHustleJournalEntry) => void;
  onDeleteJournal: (id: string) => void;
  onAddTransaction: (tx: SideHustleTransaction) => void;
  onDeleteTransaction: (id: string) => void;
  onUpdateStatus: (id: string, status: 'active' | 'paused') => void;
}

const SideHustleDetail: React.FC<SideHustleDetailProps> = ({ 
  hustle, 
  tasks, 
  journalEntries,
  transactions,
  subjects,
  currency,
  onBack, 
  onUpdateTasks,
  onAddTask,
  onEditTask,
  onDeleteHustle,
  onAddJournal,
  onDeleteJournal,
  onAddTransaction,
  onDeleteTransaction,
  onUpdateStatus
}) => {
  // Fix: Corrected malformed useState hook syntax and provided initial state value
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'journal' | 'pl'>('overview');
  const [isAddingJournal, setIsAddingJournal] = useState(false);
  const [isAddingTransaction, setIsAddingTransaction] = useState(false);

  // Journal Form State
  const [workedOn, setWorkedOn] = useState('');
  const [learned, setLearned] = useState('');
  const [problems, setProblems] = useState('');
  const [nextStep, setNextStep] = useState('');

  // Transaction Form State
  const [txType, setTxType] = useState<TransactionType>('expense');
  const [txAmount, setTxAmount] = useState('');
  const [txNote, setTxNote] = useState('');

  const hustleTasks = useMemo(() => tasks.filter(t => t.subjectId === hustle.id), [tasks, hustle.id]);
  const hustleJournal = useMemo(() => journalEntries.filter(j => j.sideHustleId === hustle.id).sort((a,b) => b.date - a.date), [journalEntries, hustle.id]);
  const hustleTx = useMemo(() => transactions.filter(t => t.sideHustleId === hustle.id).sort((a,b) => b.date - a.date), [transactions, hustle.id]);

  const plStats = useMemo(() => {
    const income = hustleTx.filter(t => t.type === 'income').reduce((acc, t) => acc + t.amount, 0);
    const expense = hustleTx.filter(t => t.type === 'expense').reduce((acc, t) => acc + t.amount, 0);
    const net = income - expense;
    return { income, expense, net };
  }, [hustleTx]);

  const handleToggleTask = (taskId: string) => {
    onUpdateTasks(tasks.map(t => t.id === taskId ? { ...t, status: (t.status === 'completed' ? 'pending' : 'completed') as 'pending' | 'completed' } : t));
  };

  const handleAddJournal = () => {
    if (!workedOn.trim()) return;
    const entry: SideHustleJournalEntry = {
      id: Math.random().toString(36).substr(2, 9),
      sideHustleId: hustle.id,
      date: Date.now(),
      workedOn: workedOn.trim(),
      learned: learned.trim(),
      problems: problems.trim(),
      nextStep: nextStep.trim()
    };
    onAddJournal(entry);
    setWorkedOn(''); setLearned(''); setProblems(''); setNextStep('');
    setIsAddingJournal(false);
  };

  const handleAddTx = () => {
    if (!txAmount || isNaN(Number(txAmount))) return;
    const tx: SideHustleTransaction = {
      id: Math.random().toString(36).substr(2, 9),
      sideHustleId: hustle.id,
      type: txType,
      amount: parseFloat(txAmount),
      date: Date.now(),
      note: txNote.trim()
    };
    onAddTransaction(tx);
    setTxAmount(''); setTxNote('');
    setIsAddingTransaction(false);
  };

  const hustleSubject: Subject = {
    id: hustle.id, name: hustle.name, color: hustle.color, icon: hustle.icon,
    gradient: `from-${hustle.color} to-${hustle.color}`, isArchived: false, weeklyProgress: 0, totalHours: 0
  };

  const renderOverview = () => (
    <div className="space-y-10 animate-in fade-in duration-500">
      <section className="bg-white p-7 rounded-[3rem] border border-slate-100 shadow-xl space-y-6">
        <div className="flex items-center justify-between">
           <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-xl">{hustle.icon}</div>
              <div>
                <h3 className="text-sm font-black text-slate-800 uppercase tracking-widest">{hustle.type}</h3>
                <p className="text-[10px] font-bold text-slate-400">Created {new Date(hustle.createdAt).toLocaleDateString()}</p>
              </div>
           </div>
           <button 
             onClick={() => onUpdateStatus(hustle.id, hustle.status === 'active' ? 'paused' : 'active')}
             className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
               hustle.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'
             }`}
           >
             {hustle.status}
           </button>
        </div>
        <p className="text-sm font-bold text-slate-600 leading-relaxed">
          {hustle.description || "No description provided for this project."}
        </p>
      </section>

      <section className="grid grid-cols-2 gap-4">
        <div className="p-6 rounded-[2.5rem] bg-indigo-50 border border-indigo-100 text-indigo-600">
           <ListTodo size={20} className="mb-4" />
           <p className="text-2xl font-black">{hustleTasks.length}</p>
           <p className="text-[9px] font-black uppercase tracking-widest">Total Tasks</p>
        </div>
        <div className="p-6 rounded-[2.5rem] bg-emerald-50 border border-emerald-100 text-emerald-600">
           <MessageSquare size={20} className="mb-4" />
           <p className="text-2xl font-black">{hustleJournal.length}</p>
           <p className="text-[9px] font-black uppercase tracking-widest">Log Entries</p>
        </div>
      </section>

      <div className="bg-slate-900 p-8 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
        <div className="glossy-shine opacity-10" />
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[10px] font-black uppercase tracking-widest text-white/50">Performance Summary</h3>
            <Sparkles size={16} className="text-amber-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <h2 className="text-4xl font-black tracking-tighter">
               {formatMoney(plStats.net, currency)}
            </h2>
            <p className={`text-[10px] font-black uppercase ${plStats.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              {plStats.net >= 0 ? 'Net Profit' : 'Net Loss'}
            </p>
          </div>
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
             <div className="h-full bg-emerald-400" style={{ width: hustleTx.length > 0 ? '60%' : '0%' }} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderTasks = () => (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-black text-slate-900 tracking-tight">Build Backlog</h3>
        <button onClick={onAddTask} className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1.5 rounded-xl flex items-center gap-2">
          <Plus size={12} /> Add Item
        </button>
      </div>
      <div className="space-y-4">
        {hustleTasks.length > 0 ? (
          hustleTasks.map(t => (
            <TaskCard key={t.id} task={t} subject={hustleSubject} onToggle={handleToggleTask} onClick={onEditTask} onReschedule={() => {}} />
          ))
        ) : (
          <EmptyState icon={<Rocket />} headline="Ready to build?" subtext="Add your first milestone task to get started." ctaText="Add Hustle Task" onAction={onAddTask} />
        )}
      </div>
    </div>
  );

  const renderJournal = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-black text-slate-900 tracking-tight">Project Logs</h3>
        {!isAddingJournal && (
          <button onClick={() => setIsAddingJournal(true)} className="text-[10px] font-black text-indigo-600 uppercase bg-indigo-50 px-3 py-1.5 rounded-xl flex items-center gap-2">
            <Plus size={12} /> Log Effort
          </button>
        )}
      </div>

      {isAddingJournal && (
        <div className="bg-white p-7 rounded-[3rem] border border-indigo-100 shadow-2xl shadow-indigo-50 space-y-6 animate-in zoom-in duration-300">
          <div className="space-y-4">
            <div>
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">What I worked on</label>
              <textarea value={workedOn} onChange={e => setWorkedOn(e.target.value)} className="w-full mt-2 p-4 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-indigo-100" placeholder="Summary of today's work..." />
            </div>
            <div>
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">What I learned</label>
              <textarea value={learned} onChange={e => setLearned(e.target.value)} className="w-full mt-2 p-4 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-indigo-100" placeholder="Any new insights?" />
            </div>
            <div>
              <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Next Step</label>
              <input value={nextStep} onChange={e => setNextStep(e.target.value)} className="w-full mt-2 p-4 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-indigo-100" placeholder="What's for tomorrow?" />
            </div>
          </div>
          <div className="flex gap-3">
             <button onClick={() => setIsAddingJournal(false)} className="flex-1 py-4 rounded-2xl bg-slate-50 text-slate-400 text-[10px] font-black uppercase">Cancel</button>
             <button onClick={handleAddJournal} className="flex-1 py-4 rounded-2xl bg-slate-900 text-white text-[10px] font-black uppercase shadow-xl">Save Log</button>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {hustleJournal.map(entry => (
          <div key={entry.id} className="relative p-7 bg-white rounded-[3rem] border border-slate-50 shadow-lg space-y-5">
             <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                  <Calendar size={12} /> {new Date(entry.date).toLocaleDateString()}
                </div>
                <button onClick={() => onDeleteJournal(entry.id)} className="text-slate-200 hover:text-rose-500"><Trash2 size={16} /></button>
             </div>
             <div className="space-y-4">
                <div>
                   <h5 className="text-[8px] font-black text-indigo-500 uppercase tracking-widest mb-1">Progress</h5>
                   <p className="text-xs font-bold text-slate-700 leading-relaxed">{entry.workedOn}</p>
                </div>
                {entry.learned && (
                  <div>
                    <h5 className="text-[8px] font-black text-emerald-500 uppercase tracking-widest mb-1">Insight</h5>
                    <p className="text-xs font-bold text-slate-500 italic leading-relaxed">{entry.learned}</p>
                  </div>
                )}
                {entry.nextStep && (
                  <div className="pt-3 border-t border-slate-50 flex items-center gap-3">
                     <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center shrink-0"><Clock size={10} /></div>
                     <p className="text-[10px] font-black text-slate-400 uppercase tracking-tight truncate">{entry.nextStep}</p>
                  </div>
                )}
             </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPL = () => (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between px-2">
        <h3 className="text-xl font-black text-slate-900 tracking-tight">Finances (Optional)</h3>
        {!isAddingTransaction && (
          <button onClick={() => setIsAddingTransaction(true)} className="text-[10px] font-black text-emerald-600 uppercase bg-emerald-50 px-3 py-1.5 rounded-xl flex items-center gap-2">
            <Plus size={12} /> Add Entry
          </button>
        )}
      </div>

      <div className="p-8 rounded-[3.5rem] bg-white border border-slate-100 shadow-xl text-center space-y-6">
         <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Net Financial Result</p>
            <h2 className={`text-5xl font-black tracking-tighter ${plStats.net >= 0 ? 'text-emerald-600' : 'text-rose-500'}`}>
              {formatMoney(plStats.net, currency)}
            </h2>
            <p className="text-[10px] font-bold text-slate-400 mt-2 uppercase tracking-widest">
              {plStats.net >= 0 ? 'Profit realized' : 'Capital investment'}
            </p>
         </div>
         <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-50">
            <div>
               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Income</p>
               <p className="text-xl font-black text-emerald-500">{formatMoney(plStats.income, currency)}</p>
            </div>
            <div className="border-l border-slate-100">
               <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Total Expenses</p>
               <p className="text-xl font-black text-rose-500">{formatMoney(plStats.expense, currency)}</p>
            </div>
         </div>
      </div>

      {isAddingTransaction && (
        <div className="bg-white p-7 rounded-[3rem] border border-emerald-100 shadow-2xl shadow-emerald-50 space-y-6 animate-in zoom-in duration-300">
          <div className="flex p-1 bg-slate-100 rounded-2xl">
             <button onClick={() => setTxType('expense')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${txType === 'expense' ? 'bg-white text-rose-500 shadow-sm' : 'text-slate-400'}`}>Expense</button>
             <button onClick={() => setTxType('income')} className={`flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all ${txType === 'income' ? 'bg-white text-emerald-500 shadow-sm' : 'text-slate-400'}`}>Income</button>
          </div>
          <div className="space-y-4">
             <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-black text-slate-300">{currency.symbol}</span>
                <input type="number" value={txAmount} onChange={e => setTxAmount(e.target.value)} className="w-full pl-10 pr-6 py-4 rounded-xl bg-slate-50 border-none text-lg font-black focus:ring-2 focus:ring-emerald-100" placeholder="0.00" />
             </div>
             <input value={txNote} onChange={e => setTxNote(e.target.value)} className="w-full p-4 rounded-xl bg-slate-50 border-none text-sm font-bold focus:ring-2 focus:ring-emerald-100" placeholder="Note (e.g. domain purchase, client pay)" />
          </div>
          <div className="flex gap-3">
             <button onClick={() => setIsAddingTransaction(false)} className="flex-1 py-4 rounded-2xl bg-slate-50 text-slate-400 text-[10px] font-black uppercase">Cancel</button>
             <button onClick={handleAddTx} className="flex-1 py-4 rounded-2xl bg-slate-900 text-white text-[10px] font-black uppercase shadow-xl">Confirm</button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {hustleTx.map(tx => (
          <div key={tx.id} className="bg-white p-5 rounded-[2rem] border border-slate-50 flex items-center justify-between group transition-all hover:border-emerald-100">
             <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${tx.type === 'income' ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'}`}>
                  {tx.type === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                </div>
                <div>
                   <h4 className="text-sm font-black text-slate-800 truncate max-w-[120px]">{tx.note || 'Project Transaction'}</h4>
                   <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">{new Date(tx.date).toLocaleDateString()}</p>
                </div>
             </div>
             <div className="flex items-center gap-4">
                <p className={`text-base font-black ${tx.type === 'income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                   {tx.type === 'income' ? '+' : '-'}{formatMoney(tx.amount, currency)}
                </p>
                <button onClick={() => onDeleteTransaction(tx.id)} className="text-slate-200 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>
             </div>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-3xl bg-slate-50 border border-slate-100 flex gap-4">
        <Info size={18} className="text-slate-400 shrink-0 mt-0.5" />
        <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
          Financial data is strictly manual and stored locally. No automated tracking occurs. This is for your personal project planning only.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pb-40 relative animate-in slide-in-from-right duration-500 bg-slate-50/20 overflow-x-hidden">
      <header className="relative pt-12 pb-24 px-6 bg-white border-b border-slate-100 overflow-hidden text-slate-900">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 blur-3xl rounded-full translate-x-32 -translate-y-32" />
        
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center active:scale-90 transition-all text-slate-500">
            <ChevronLeft size={24} />
          </button>
          <div className="px-5 py-2 rounded-full bg-slate-50 text-[10px] font-black uppercase tracking-widest text-slate-400 border border-slate-100 flex items-center gap-2">
            <Rocket size={12} />
            Hustle Builder
          </div>
          <button onClick={() => onDeleteHustle(hustle.id)} className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center active:scale-90 transition-all border border-rose-100">
            <Trash2 size={20} />
          </button>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
           <div className="w-24 h-24 rounded-[3.5rem] flex items-center justify-center text-5xl shadow-2xl border-4 border-white" style={{ backgroundColor: `${hustle.color}20` }}>
              {hustle.icon}
           </div>
           <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: hustle.color }}>{hustle.type} Project</p>
              <h1 className="text-3xl font-black tracking-tight">{hustle.name}</h1>
           </div>
        </div>
      </header>

      <main className="px-6 py-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
         <div className="flex p-1.5 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-x-auto no-scrollbar">
           {(['overview', 'tasks', 'journal', 'pl'] as const).map(tab => (
             <button 
               key={tab}
               onClick={() => setActiveTab(tab)}
               className={`flex-1 min-w-[90px] py-4 rounded-[2rem] text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2 ${
                 activeTab === tab ? 'bg-slate-900 text-white shadow-xl' : 'text-slate-400'
               }`}
             >
               {tab === 'overview' && <LayoutGrid size={14} />}
               {tab === 'tasks' && <ListTodo size={14} />}
               {tab === 'journal' && <MessageSquare size={14} />}
               {tab === 'pl' && <Coins size={14} />}
               <span className="truncate">{tab}</span>
             </button>
           ))}
         </div>

         {activeTab === 'overview' && renderOverview()}
         {activeTab === 'tasks' && renderTasks()}
         {activeTab === 'journal' && renderJournal()}
         {activeTab === 'pl' && renderPL()}
      </main>

      {activeTab === 'tasks' && (
        <div className="fixed bottom-10 left-0 w-full flex justify-center px-6 z-50 pointer-events-none">
          <button 
            onClick={onAddTask}
            className="flex items-center gap-3 px-10 py-5 rounded-[2.5rem] bg-slate-900 text-white shadow-xl pointer-events-auto active:scale-95 transition-all group"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Build Step</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default SideHustleDetail;