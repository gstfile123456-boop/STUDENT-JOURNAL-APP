import React, { useState, useRef } from 'react';
import { 
  X, 
  Check, 
  Calendar, 
  ChevronRight, 
  Tag, 
  Plus, 
  DollarSign,
  CreditCard,
  Banknote,
  Navigation,
  Receipt
} from 'lucide-react';
import { Expense, ExpenseCategory, PaymentMethod, CurrencySettings } from '../types';

interface ExpenseFormProps {
  categories: ExpenseCategory[];
  currency: CurrencySettings;
  onSave: (expense: Expense) => void;
  onCancel: () => void;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({ categories, currency, onSave, onCancel }) => {
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState(categories[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [note, setNote] = useState('');

  const dateInputRef = useRef<HTMLInputElement>(null);

  const isSaveDisabled = !amount || !categoryId || isNaN(Number(amount));

  const handleSave = () => {
    if (isSaveDisabled) return;

    const expense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      amount: parseFloat(amount),
      currencyCode: currency.code,
      categoryId,
      date: new Date(date).getTime(),
      paymentMethod,
      note: note.trim(),
      createdAt: Date.now(),
      updatedAt: Date.now()
    };

    onSave(expense);
  };

  return (
    <div className="fixed inset-0 z-[150] bg-white flex flex-col animate-in slide-in-from-right duration-500">
      <header className="sticky top-0 z-10 px-6 pt-8 pb-4 bg-white/80 backdrop-blur-xl flex items-center justify-between border-b border-slate-50">
        <button onClick={onCancel} className="w-10 h-10 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
          <X size={20} />
        </button>
        <h2 className="text-lg font-black text-slate-900 tracking-tight">Add Expense</h2>
        <button 
          onClick={handleSave}
          disabled={isSaveDisabled}
          className={`px-6 py-2.5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
            isSaveDisabled ? 'bg-slate-100 text-slate-300' : 'bg-rose-500 text-white shadow-lg shadow-rose-100'
          }`}
        >
          Save
        </button>
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-10 space-y-10 no-scrollbar max-w-lg mx-auto w-full">
        {/* AMOUNT */}
        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Spend Amount *</label>
          <div className="relative">
            <span className="absolute left-0 top-1/2 -translate-y-1/2 text-4xl font-black text-slate-300">{currency.symbol}</span>
            <input 
              autoFocus
              type="number"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full pl-8 text-6xl font-black text-slate-900 placeholder:text-slate-100 outline-none border-none py-2 bg-white"
            />
          </div>
        </section>

        {/* CATEGORY PICKER */}
        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
            <Tag size={14} /> Category *
          </label>
          <div className="grid grid-cols-3 gap-3">
            {categories.filter(c => !c.isArchived).map(cat => (
              <button 
                key={cat.id}
                onClick={() => setCategoryId(cat.id)}
                className={`flex flex-col items-center gap-2 p-4 rounded-3xl border-2 transition-all active:scale-95 ${
                  categoryId === cat.id 
                    ? 'border-rose-500 bg-rose-50 text-rose-600 shadow-sm' 
                    : 'border-slate-50 bg-white text-slate-400'
                }`}
              >
                <span className="text-2xl">{cat.icon}</span>
                <span className="text-[9px] font-black uppercase tracking-tighter">{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* PAYMENT METHOD */}
        <section className="space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
            <CreditCard size={14} /> Payment Method
          </label>
          <div className="flex p-1.5 bg-slate-50 rounded-3xl border border-slate-100">
            {(['card', 'cash', 'bank', 'other'] as const).map(m => (
              <button 
                key={m}
                onClick={() => setPaymentMethod(m)}
                className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  paymentMethod === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </section>

        {/* DATE & NOTES */}
        <div className="grid grid-cols-1 gap-8">
           <section className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                <Calendar size={14} /> Date
              </label>
              <div 
                className="relative p-5 rounded-[2rem] bg-slate-50 border border-slate-100 flex items-center justify-between"
                onClick={() => dateInputRef.current?.showPicker()}
              >
                <div className="flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-rose-500">
                      <Calendar size={20} />
                   </div>
                   <p className="text-sm font-black text-slate-700">{new Date(date).toLocaleDateString()}</p>
                </div>
                <ChevronRight size={20} className="text-slate-300" />
                <input ref={dateInputRef} type="date" value={date} onChange={e => setDate(e.target.value)} className="absolute inset-0 opacity-0 pointer-events-none" />
              </div>
           </section>

           <section className="space-y-4">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                <Receipt size={14} /> Note / Merchant (Optional)
              </label>
              <input 
                type="text" 
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="e.g. Starbucks Coffee"
                className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-slate-100 text-sm font-bold text-slate-700 outline-none focus:border-rose-400 transition-all"
              />
           </section>
        </div>

        <div className="pb-20" />
      </main>
    </div>
  );
};

export default ExpenseForm;