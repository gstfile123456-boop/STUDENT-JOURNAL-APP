import React, { useState, useMemo } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Wallet, 
  Receipt, 
  TrendingUp, 
  TrendingDown,
  BarChart2,
  ArrowDownLeft,
  ArrowUpRight,
  Clock,
  Trash2,
  Info,
  Check,
  Calendar,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { CashBookEntry, CurrencySettings } from '../types';
import { DonutChart } from './Charts';
import { formatMoney } from '../utils/money';

interface ExpensesHubProps {
  expenses: any[]; // Legacy prop
  categories: any[]; // Legacy prop
  cashBookEntries: CashBookEntry[];
  currency: CurrencySettings;
  onAddExpense: (expense: any) => void;
  onDeleteExpense: (id: string) => void;
  onUpdateCashBook: (entries: CashBookEntry[]) => void;
  onBack: () => void;
}

type ZoomMode = 'receipt' | 'payment' | null;
type Period = 'today' | 'week' | 'month' | 'all';

const PAYMENT_CATEGORIES = [
  'food', 'travel', 'stationery', 'tuition', 'subscription', 'rent', 
  'phone', 'internet', 'shopping', 'entertainment', 'other'
];

const RECEIPT_SUGGESTIONS = [
  'dad', 'mom', 'babysitting', 'youtube', 'freelance', 'gift', 'scholarship'
];

const ExpensesHub: React.FC<ExpensesHubProps> = ({ 
  cashBookEntries = [], 
  currency,
  onUpdateCashBook,
  onBack 
}) => {
  const [zoom, setZoom] = useState<ZoomMode>(null);
  const [summaryPeriod, setSummaryPeriod] = useState<Period>('month');

  // FORM STATES
  const [formTitle, setFormTitle] = useState('');
  const [formAmount, setFormAmount] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().split('T')[0]);

  // DATE HELPERS
  const todayStr = new Date().toISOString().split('T')[0];
  
  const getStartOfWeekStr = () => {
    const d = new Date();
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
    d.setDate(diff);
    return d.toISOString().split('T')[0];
  };

  const getStartOfMonthStr = () => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1).toISOString().split('T')[0];
  };

  const isToday = (d: string) => d === todayStr;
  const isThisWeek = (d: string) => d >= getStartOfWeekStr();
  const isThisMonth = (d: string) => d >= getStartOfMonthStr();

  const filterByPeriod = (entries: CashBookEntry[], p: Period) => {
    if (p === 'all') return entries;
    if (p === 'today') return entries.filter(e => isToday(e.date));
    if (p === 'week') return entries.filter(e => isThisWeek(e.date));
    if (p === 'month') return entries.filter(e => isThisMonth(e.date));
    return entries;
  };

  // CALCULATIONS
  const currentSummaryEntries = useMemo(() => filterByPeriod(cashBookEntries, summaryPeriod), [cashBookEntries, summaryPeriod]);
  
  const summaryTotals = useMemo(() => {
    const receipts = currentSummaryEntries.filter(e => e.type === 'receipt').reduce((acc, e) => acc + e.amount, 0);
    const payments = currentSummaryEntries.filter(e => e.type === 'payment').reduce((acc, e) => acc + e.amount, 0);
    return { receipts, payments, net: receipts - payments };
  }, [currentSummaryEntries]);

  const quickStats = useMemo(() => {
    const allPayments = cashBookEntries.filter(e => e.type === 'payment');
    const today = allPayments.filter(e => isToday(e.date)).reduce((acc, e) => acc + e.amount, 0);
    const week = allPayments.filter(e => isThisWeek(e.date)).reduce((acc, e) => acc + e.amount, 0);
    const month = allPayments.filter(e => isThisMonth(e.date)).reduce((acc, e) => acc + e.amount, 0);
    return { today, week, month };
  }, [cashBookEntries]);

  const recentPayments = useMemo(() => {
    return [...cashBookEntries]
      .filter(e => e.type === 'payment')
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 5);
  }, [cashBookEntries]);

  const donutData = useMemo(() => {
    const monthPayments = cashBookEntries.filter(e => e.type === 'payment' && isThisMonth(e.date));
    const groups: Record<string, number> = {};
    monthPayments.forEach(p => {
      groups[p.title] = (groups[p.title] || 0) + p.amount;
    });
    return Object.entries(groups)
      .map(([name, val]) => ({ name, val }))
      .sort((a, b) => b.val - a.val);
  }, [cashBookEntries]);

  const handleSaveEntry = () => {
    if (!formTitle || !formAmount || isNaN(parseFloat(formAmount)) || !zoom) return;
    
    const newEntry: CashBookEntry = {
      id: Math.random().toString(36).substr(2, 9),
      type: zoom,
      title: formTitle,
      description: formDescription.trim() || undefined,
      amount: parseFloat(formAmount),
      date: formDate,
      createdAt: new Date().toISOString()
    };

    onUpdateCashBook([newEntry, ...cashBookEntries]);
    setZoom(null);
    setFormTitle('');
    setFormAmount('');
    setFormDescription('');
  };

  const handleDelete = (id: string) => {
    onUpdateCashBook(cashBookEntries.filter(e => e.id !== id));
  };

  // RENDER ENTRY VIEW (ZOOMED)
  if (zoom) {
    const isReceipt = zoom === 'receipt';
    return (
      <div className="min-h-screen bg-white flex flex-col animate-in slide-in-from-bottom duration-500 overflow-hidden">
        <header className={`px-6 pt-12 pb-10 text-white bg-gradient-to-br ${isReceipt ? 'from-emerald-500 to-teal-600' : 'from-rose-500 to-pink-600'}`}>
          <div className="flex items-center justify-between mb-10">
             <button onClick={() => setZoom(null)} className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 text-[10px] font-black uppercase tracking-widest active:scale-90 transition-all">
                <ArrowLeft size={16} /> Back
             </button>
             <h2 className="text-xl font-black uppercase tracking-widest">{isReceipt ? 'Add Receipt' : 'Add Payment'}</h2>
             <div className="w-16" />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">{isReceipt ? 'Received Amount' : 'Payment Amount'}</span>
            <div className="flex items-center gap-3">
               <span className="text-4xl font-black opacity-40">{currency.symbol}</span>
               <input 
                 autoFocus
                 type="number"
                 placeholder="0.00"
                 value={formAmount}
                 onChange={e => setFormAmount(e.target.value)}
                 className="bg-transparent text-6xl font-black text-center outline-none w-48 placeholder:text-white/20"
               />
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8 space-y-10 no-scrollbar max-w-lg mx-auto w-full">
           <section className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{isReceipt ? 'Source / Heading *' : 'Expense Category *'}</label>
              {isReceipt ? (
                <div className="space-y-4">
                   <input 
                    type="text" 
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    placeholder="e.g. YouTube Revenue"
                    className="w-full px-6 py-5 rounded-[2rem] bg-slate-50 border-none font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-200 transition-all"
                   />
                   <div className="flex flex-wrap gap-2">
                      {RECEIPT_SUGGESTIONS.map(s => (
                        <button key={s} onClick={() => setFormTitle(s)} className="px-3 py-1.5 rounded-xl bg-slate-50 text-[10px] font-black uppercase text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors">
                          {s}
                        </button>
                      ))}
                   </div>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                   {PAYMENT_CATEGORIES.map(cat => (
                     <button 
                       key={cat} 
                       onClick={() => setFormTitle(cat)}
                       className={`px-2 py-3 rounded-2xl text-[10px] font-black uppercase tracking-tighter border-2 transition-all ${formTitle === cat ? 'bg-rose-500 border-rose-500 text-white shadow-lg' : 'bg-white border-slate-50 text-slate-400'}`}
                     >
                       {cat}
                     </button>
                   ))}
                </div>
              )}
           </section>

           <section className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Date *</label>
              <div className="relative">
                <input 
                  type="date" 
                  value={formDate}
                  onChange={e => setFormDate(e.target.value)}
                  className="w-full px-6 py-5 rounded-[2rem] bg-slate-50 border-none font-bold text-slate-800 outline-none appearance-none"
                />
                <Calendar size={20} className="absolute right-6 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
              </div>
           </section>

           <section className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Notes (Optional)</label>
              <textarea 
                value={formDescription}
                onChange={e => setFormDescription(e.target.value)}
                placeholder="Transaction details..."
                className="w-full h-32 px-6 py-6 rounded-[2.5rem] bg-slate-50 border-none font-bold text-slate-600 outline-none focus:ring-2 focus:ring-slate-200 transition-all resize-none"
              />
           </section>

           <div className="pt-4">
             <button 
               onClick={handleSaveEntry}
               disabled={!formTitle || !formAmount || parseFloat(formAmount) <= 0}
               className={`w-full py-6 rounded-[2.5rem] text-white font-black text-xs uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 ${
                 isReceipt ? 'bg-emerald-500 shadow-emerald-200' : 'bg-rose-500 shadow-rose-200'
               } disabled:opacity-30`}
             >
                <Check size={20} strokeWidth={3} /> {isReceipt ? 'Save Receipt' : 'Save Payment'}
             </button>
           </div>
        </main>
      </div>
    );
  }

  // MAIN DASHBOARD VIEW
  return (
    <div className="min-h-screen pb-40 relative animate-in fade-in duration-500 bg-slate-50/40 overflow-x-hidden">
      <header className="relative pt-12 pb-20 px-6 bg-slate-900 text-white overflow-hidden">
        <div className="glossy-shine opacity-10" />
        <div className="flex items-center justify-between mb-8 relative z-10">
          <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center active:scale-90 transition-all">
            <ChevronLeft size={24} />
          </button>
          <div className="px-5 py-2 rounded-full bg-white/10 border border-white/20 text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
            <Wallet size={12} className="text-emerald-400" />
            Cash Book
          </div>
          <div className="flex p-1 bg-white/10 rounded-2xl">
             {(['today', 'week', 'month', 'all'] as Period[]).map(p => (
               <button 
                key={p} onClick={() => setSummaryPeriod(p)}
                className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-tighter transition-all ${summaryPeriod === p ? 'bg-white text-slate-900 shadow-md' : 'text-white/40'}`}
               >
                 {p}
               </button>
             ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/30 mb-2">Net Cashflow</p>
          <h1 className={`text-6xl font-black tracking-tighter mb-10 drop-shadow-lg ${summaryTotals.net >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
            {formatMoney(summaryTotals.net, currency)}
          </h1>
          
          <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
             <div className="bg-white/5 rounded-3xl p-5 border border-white/10 text-left relative overflow-hidden group">
                <div className="glossy-shine opacity-0 group-hover:opacity-5 transition-opacity" />
                <p className="text-[9px] font-black uppercase text-white/30 tracking-widest mb-1">Receipts</p>
                <div className="flex items-center gap-2">
                   <ArrowDownLeft size={16} className="text-emerald-400" />
                   <span className="text-xl font-black text-emerald-400">{formatMoney(summaryTotals.receipts, currency)}</span>
                </div>
             </div>
             <div className="bg-white/5 rounded-3xl p-5 border border-white/10 text-left relative overflow-hidden group">
                <div className="glossy-shine opacity-0 group-hover:opacity-5 transition-opacity" />
                <p className="text-[9px] font-black uppercase text-white/30 tracking-widest mb-1">Payments</p>
                <div className="flex items-center gap-2">
                   <ArrowUpRight size={16} className="text-rose-400" />
                   <span className="text-xl font-black text-rose-400">{formatMoney(summaryTotals.payments, currency)}</span>
                </div>
             </div>
          </div>
        </div>
      </header>

      <main className="px-6 -mt-8 relative z-20 space-y-10 max-w-lg mx-auto w-full">
        
        {/* EXPENSES QUICK STATS */}
        <section className="bg-white p-7 rounded-[3.5rem] shadow-xl border border-slate-100 flex justify-between items-center">
           <div className="text-center space-y-1">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Today</p>
              <h4 className="text-sm font-black text-slate-800">{formatMoney(quickStats.today, currency)}</h4>
           </div>
           <div className="w-px h-8 bg-slate-100" />
           <div className="text-center space-y-1">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">This Week</p>
              <h4 className="text-sm font-black text-slate-800">{formatMoney(quickStats.week, currency)}</h4>
           </div>
           <div className="w-px h-8 bg-slate-100" />
           <div className="text-center space-y-1 font-black text-rose-500">
              <p className="text-[9px] uppercase tracking-widest">This Month</p>
              <h4 className="text-sm">{formatMoney(quickStats.month, currency)}</h4>
           </div>
        </section>

        {/* INTERACTIVE ZOOM PANELS */}
        <section className="grid grid-cols-2 gap-5 h-56">
           <button 
            onClick={() => setZoom('receipt')}
            className="rounded-[4rem] bg-emerald-500 text-white p-8 flex flex-col justify-between items-start text-left shadow-2xl shadow-emerald-100/50 hover:scale-[1.02] active:scale-95 transition-all group overflow-hidden relative"
           >
              <div className="glossy-shine opacity-10" />
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center border border-white/20 transition-transform group-hover:rotate-6">
                <Receipt size={28} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Add Incoming</p>
                <h3 className="text-2xl font-black">Receipt</h3>
              </div>
           </button>
           <button 
            onClick={() => setZoom('payment')}
            className="rounded-[4rem] bg-rose-500 text-white p-8 flex flex-col justify-between items-start text-left shadow-2xl shadow-rose-100/50 hover:scale-[1.02] active:scale-95 transition-all group overflow-hidden relative"
           >
              <div className="glossy-shine opacity-10" />
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center border border-white/20 transition-transform group-hover:rotate-6">
                <TrendingUp size={28} className="rotate-90" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Add Outgoing</p>
                <h3 className="text-2xl font-black">Payment</h3>
              </div>
           </button>
        </section>

        {/* ANALYTICS DONUT */}
        {donutData.length > 0 && (
          <section className="bg-white p-10 rounded-[4.5rem] border border-slate-100 shadow-xl space-y-8">
             <div className="flex items-center justify-between">
                <div>
                   <h3 className="text-lg font-black text-slate-900 tracking-tight">Monthly Breakdown</h3>
                   <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Payments Flow</p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-500"><BarChart2 size={24} /></div>
             </div>
             <div className="flex items-center gap-12">
                <div className="shrink-0">
                  <DonutChart 
                    percentage={100} 
                    size={150} 
                    strokeWidth={14} 
                    color="#f43f5e" 
                    glow={false}
                    label={formatMoney(quickStats.month, currency)}
                  />
                </div>
                <div className="flex-1 space-y-4">
                   {donutData.slice(0, 4).map((cat, i) => (
                     <div key={i} className="flex justify-between items-center group">
                        <div className="flex items-center gap-3">
                           <div className="w-2 h-2 rounded-full" style={{ backgroundColor: i === 0 ? '#f43f5e' : i === 1 ? '#fb7185' : '#fda4af' }} />
                           <span className="text-xs font-black text-slate-700 capitalize">{cat.name}</span>
                        </div>
                        <span className="text-xs font-black text-slate-400">{formatMoney(cat.val, currency)}</span>
                     </div>
                   ))}
                </div>
             </div>
          </section>
        )}

        {/* RECENT PAYMENTS */}
        <section className="space-y-6">
           <div className="flex items-center justify-between px-2">
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Recent Payments</h3>
              <Sparkles size={16} className="text-slate-300" />
           </div>
           <div className="space-y-3">
              {recentPayments.length > 0 ? recentPayments.map(entry => (
                <div key={entry.id} className="bg-white p-5 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between group transition-all hover:border-rose-100">
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                     <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 border border-rose-100">
                        <ArrowUpRight size={20} />
                     </div>
                     <div className="min-w-0">
                        <h4 className="text-sm font-black text-slate-800 truncate capitalize">{entry.title}</h4>
                        <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">
                           {isToday(entry.date) ? 'Today' : entry.date}
                        </p>
                     </div>
                  </div>
                  <div className="flex items-center gap-4">
                     <p className="text-base font-black text-slate-900">-{formatMoney(entry.amount, currency)}</p>
                     <button onClick={() => handleDelete(entry.id)} className="p-2 text-slate-200 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100"><Trash2 size={16} /></button>
                  </div>
                </div>
              )) : (
                <div className="py-16 text-center bg-white rounded-[3rem] border border-dashed border-slate-200 opacity-40 flex flex-col items-center">
                   <Clock size={40} className="mb-4" />
                   <p className="text-xs font-black uppercase tracking-widest">No transactions logged</p>
                </div>
              )}
           </div>
        </section>

        {/* Privacy Note */}
        <section className="bg-emerald-50/50 p-7 rounded-[3rem] border border-emerald-100 flex items-start gap-5 mb-20">
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <Info size={24} />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-black text-emerald-900 uppercase tracking-tight">Safe & Private</h4>
            <p className="text-[10px] font-bold text-emerald-700 leading-relaxed uppercase">
              Your financial data is stored 100% locally. We never sync your money information to external servers.
            </p>
          </div>
        </section>

      </main>
    </div>
  );
};

export default ExpensesHub;