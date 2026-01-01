import React, { useState } from 'react';
import { Mail, Globe, ChevronRight, Sparkles, LogIn, LayoutGrid, Check } from 'lucide-react';
import { CurrencySettings } from '../types';
import { CURRENCY_OPTIONS } from '../constants';

interface AuthScreenProps {
  onComplete: (authData: { provider: 'google' | 'email'; email?: string; userId: string; currency: CurrencySettings }) => void;
}

const AuthScreen: React.FC<AuthScreenProps> = ({ onComplete }) => {
  const [provider, setProvider] = useState<'google' | 'email' | null>(null);
  const [email, setEmail] = useState('');
  
  // Strict requirement: Default to USD ($)
  const defaultCurrency = CURRENCY_OPTIONS.find(c => c.code === 'USD') || CURRENCY_OPTIONS[0];
  const [currency, setCurrency] = useState<CurrencySettings>(defaultCurrency);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleContinue = () => {
    if (!provider) return;
    if (provider === 'email' && (!email.includes('@') || email.length < 5)) return;
    
    setIsProcessing(true);
    // Simulate minor delay for authenticating
    setTimeout(() => {
      // Derive a stable userId
      const normalizedEmail = email.trim().toLowerCase();
      const userId = provider === 'email' 
        ? `user_email_${btoa(normalizedEmail).replace(/=/g, '')}` 
        : `user_google_${Math.random().toString(36).substr(2, 9)}`;

      onComplete({
        provider,
        email: provider === 'email' ? normalizedEmail : undefined,
        userId,
        currency
      });
      setIsProcessing(false);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 animate-in fade-in duration-700">
      <div className="bg-aura"></div>
      <div className="bg-aura-bottom"></div>
      
      <div className="max-w-md w-full bg-white rounded-[4rem] p-10 shadow-2xl border border-slate-50 relative overflow-hidden flex flex-col items-center gap-10">
        <div className="glossy-shine opacity-5" />
        
        <header className="text-center space-y-4">
          <div className="w-20 h-20 rounded-[2.5rem] bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto shadow-xl border border-emerald-100">
            <LogIn size={40} strokeWidth={1.5} />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-slate-900 tracking-tight">Sign in</h1>
            <p className="text-sm font-medium text-slate-400">Welcome to your academic command center.</p>
          </div>
        </header>

        <main className="w-full space-y-8">
          {/* Auth Methods */}
          <section className="space-y-3">
            <button 
              onClick={() => setProvider('google')}
              className={`w-full p-6 rounded-[2rem] border-2 transition-all flex items-center gap-4 group active:scale-[0.98] ${
                provider === 'google' ? 'border-slate-900 bg-slate-900 text-white shadow-xl' : 'border-slate-50 bg-slate-50/50 text-slate-600 hover:border-slate-200'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${provider === 'google' ? 'bg-white/10' : 'bg-white shadow-sm'}`}>
                <Globe size={22} className={provider === 'google' ? 'text-white' : 'text-slate-400'} />
              </div>
              <span className="text-sm font-black uppercase tracking-widest flex-1 text-left">Continue with Google</span>
              {provider === 'google' && <Check size={18} className="text-emerald-400" />}
            </button>

            <button 
              onClick={() => setProvider('email')}
              className={`w-full p-6 rounded-[2rem] border-2 transition-all flex items-center gap-4 group active:scale-[0.98] ${
                provider === 'email' ? 'border-slate-900 bg-slate-900 text-white shadow-xl' : 'border-slate-50 bg-slate-50/50 text-slate-600 hover:border-slate-200'
              }`}
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${provider === 'email' ? 'bg-white/10' : 'bg-white shadow-sm'}`}>
                <Mail size={22} className={provider === 'email' ? 'text-white' : 'text-slate-400'} />
              </div>
              <span className="text-sm font-black uppercase tracking-widest flex-1 text-left">Continue with Email</span>
              {provider === 'email' && <Check size={18} className="text-emerald-400" />}
            </button>

            {provider === 'email' && (
              <div className="pt-2 animate-in slide-in-from-top-2 duration-300">
                <input 
                  type="email" 
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-100 border-none outline-none focus:ring-2 focus:ring-emerald-400 font-bold text-slate-800 transition-all"
                />
              </div>
            )}
          </section>

          {/* Currency Setup */}
          <section className="space-y-4 pt-4 border-t border-slate-50">
            <div className="flex items-center gap-2 px-1">
              <Sparkles size={16} className="text-amber-400" />
              <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Regional Settings</h3>
            </div>
            
            <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 space-y-4">
              <div>
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-tighter mb-2 block ml-1">Preferred Currency</label>
                <select 
                  value={currency.code}
                  onChange={(e) => {
                    const selected = CURRENCY_OPTIONS.find(c => c.code === e.target.value);
                    if (selected) setCurrency(selected);
                  }}
                  className="w-full bg-white px-5 py-4 rounded-2xl text-sm font-black text-slate-800 outline-none border border-slate-200 shadow-sm appearance-none cursor-pointer"
                >
                  {CURRENCY_OPTIONS.map(opt => (
                    <option key={opt.code} value={opt.code}>
                      {opt.code} ({opt.symbol})
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-[9px] font-bold text-slate-400 leading-relaxed uppercase bg-white/50 p-3 rounded-xl border border-white/50">
                Display currency only. No exchange conversion logic is applied.
              </p>
            </div>
          </section>

          {/* Action */}
          <button 
            onClick={handleContinue}
            disabled={!provider || (provider === 'email' && email.length < 5) || isProcessing}
            className={`w-full py-6 rounded-[2.5rem] font-black text-xs uppercase tracking-[0.2em] shadow-2xl flex items-center justify-center gap-3 transition-all active:scale-95 ${
              isProcessing ? 'bg-slate-200 text-slate-400' : 'bg-slate-900 text-white shadow-emerald-200/20'
            } disabled:opacity-30 disabled:grayscale`}
          >
            {isProcessing ? 'Authenticating...' : (
              <>Continue <ChevronRight size={18} /></>
            )}
          </button>
        </main>

        <footer className="w-full flex items-center justify-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-widest">
          <LayoutGrid size={14} /> GlobalPath Academic Suite
        </footer>
      </div>
    </div>
  );
};

export default AuthScreen;