import React from 'react';
import { 
  User, 
  ChevronRight, 
  LayoutGrid, 
  Bell, 
  ShieldCheck, 
  Info, 
  ChevronLeft,
  Award,
  Coins
} from 'lucide-react';
import { CurrencySettings } from '../types';
import { CURRENCY_OPTIONS } from '../constants';

interface SettingsScreenProps {
  currency: CurrencySettings;
  onUpdateCurrency: (currency: CurrencySettings) => void;
  onBack: () => void;
  onOpenSubjects: () => void;
  onOpenNotifications: () => void;
  onOpenPrivacy: () => void;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ 
  currency,
  onUpdateCurrency,
  onBack, 
  onOpenSubjects, 
  onOpenNotifications,
  onOpenPrivacy
}) => {
  const menuItems = [
    {
      id: 'subjects',
      label: 'Academy Setup',
      sub: 'Manage subjects and curriculum',
      icon: <LayoutGrid size={22} />,
      color: 'bg-emerald-50 text-emerald-600',
      action: onOpenSubjects
    },
    {
      id: 'notifications',
      label: 'Preferences',
      sub: 'Customize reminders and focus mode',
      icon: <Bell size={22} />,
      color: 'bg-indigo-50 text-indigo-600',
      action: onOpenNotifications
    },
    {
      id: 'privacy',
      label: 'Data & Privacy',
      sub: 'Export local data or clear cache',
      icon: <ShieldCheck size={22} />,
      color: 'bg-slate-50 text-slate-400',
      action: onOpenPrivacy
    }
  ];

  return (
    <div className="min-h-screen pb-40 animate-in fade-in duration-500 bg-slate-50/50">
      <header className="sticky top-0 z-50 px-6 pt-12 pb-6 bg-white/80 backdrop-blur-xl flex items-center justify-between border-b border-slate-100">
        <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm active:scale-90 transition-all">
          <ChevronLeft size={24} />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-1">Command Center</p>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Settings</h1>
        </div>
        <div className="w-11" />
      </header>

      <main className="px-6 py-10 space-y-10 max-w-lg mx-auto w-full">
        {/* Profile Card */}
        <section className="bg-white p-8 rounded-[3.5rem] shadow-xl border border-white flex flex-col items-center text-center space-y-6 relative overflow-hidden">
          <div className="glossy-shine opacity-5" />
          <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-tr from-emerald-400 to-teal-400 shadow-2xl relative">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-slate-200">
               <User size={48} strokeWidth={1.5} />
            </div>
            <div className="absolute -bottom-1 -right-1 w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center border-4 border-white shadow-lg">
               <Award size={20} />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">GlobalPath Student</h2>
            <div className="flex items-center justify-center gap-3 mt-2">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-lg">Level 1</span>
              <div className="w-1 h-1 rounded-full bg-slate-200" />
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mastery Explorer</span>
            </div>
          </div>
        </section>

        {/* Currency Section */}
        <section className="space-y-6">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Regional Settings</h3>
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-sm border border-slate-50">
                <Coins size={22} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-black text-slate-800">Display Currency</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Set preferred display symbol</p>
              </div>
              <select 
                value={currency.code}
                onChange={(e) => {
                  const selected = CURRENCY_OPTIONS.find(c => c.code === e.target.value);
                  if (selected) onUpdateCurrency(selected);
                }}
                className="bg-slate-50 px-4 py-2 rounded-xl text-sm font-black text-slate-800 outline-none border border-slate-100 cursor-pointer"
              >
                {CURRENCY_OPTIONS.map(opt => (
                  <option key={opt.code} value={opt.code}>
                    {opt.code} ({opt.symbol})
                  </option>
                ))}
              </select>
            </div>
            <p className="text-[9px] font-bold text-slate-400 leading-relaxed uppercase bg-slate-50 p-3 rounded-xl border border-slate-100/50">
              <Info size={12} className="inline mr-2 -mt-0.5 text-slate-300" />
              Used for viewing expenses and side hustle finances. Does not convert values.
            </p>
          </div>
        </section>

        {/* Menu Groups */}
        <section className="space-y-6">
          <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Workspace Configuration</h3>
          <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm divide-y divide-slate-50 overflow-hidden">
            {menuItems.map((item) => (
              <button 
                key={item.id}
                onClick={item.action}
                className="w-full p-6 flex items-center justify-between group active:bg-slate-50 transition-colors"
              >
                <div className="flex items-center gap-5">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm border border-slate-50 transition-transform group-hover:scale-110 ${item.color}`}>
                    {item.icon}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-black text-slate-800">{item.label}</p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">{item.sub}</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-slate-200 group-hover:text-slate-400 transition-colors" />
              </button>
            ))}
          </div>
        </section>

        {/* App Info */}
        <section className="space-y-4">
          <div className="text-center pt-4">
            <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">GlobalPath v1.0.6 Extended</p>
          </div>
        </section>
      </main>
    </div>
  );
};

export default SettingsScreen;