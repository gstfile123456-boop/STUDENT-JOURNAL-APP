
import React from 'react';
import { 
  Bell, 
  ChevronLeft, 
  Clock, 
  Moon, 
  Calendar, 
  Target, 
  Info,
  Check,
  AlertCircle
} from 'lucide-react';
import { ReminderSettings } from '../types';

interface NotificationSettingsProps {
  settings: ReminderSettings;
  onUpdate: (settings: ReminderSettings) => void;
  onBack: () => void;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({ settings, onUpdate, onBack }) => {
  const toggle = (key: keyof ReminderSettings | string) => {
    const newSettings = { ...settings };
    if (key === 'focusMode') {
      newSettings.focusMode = !newSettings.focusMode;
    } else {
      const parts = key.split('.');
      if (parts.length === 2) {
        const category = parts[0] as keyof ReminderSettings;
        const subKey = parts[1];
        // @ts-ignore
        newSettings[category].enabled = !newSettings[category].enabled;
      }
    }
    onUpdate(newSettings);
  };

  const updateTime = (category: keyof ReminderSettings, time: string) => {
    const newSettings = { ...settings };
    // @ts-ignore
    newSettings[category].time = time;
    onUpdate(newSettings);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col animate-in slide-in-from-right duration-500">
      <header className="sticky top-0 z-50 px-6 pt-12 pb-6 bg-white/70 backdrop-blur-3xl border-b border-slate-100 flex items-center justify-between">
        <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm active:scale-90 transition-all">
          <ChevronLeft size={24} />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-1">Preferences</p>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Reminders</h1>
        </div>
        <div className="w-11" />
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-8 space-y-10 no-scrollbar max-w-lg mx-auto w-full">
        {/* Focus Mode Card */}
        <section className="bg-slate-900 p-8 rounded-[3.5rem] text-white shadow-2xl relative overflow-hidden group">
          <div className="glossy-shine opacity-10" />
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-white border border-white/20">
                <Moon size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">Focus Mode</h3>
                <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Pause All Alerts</p>
              </div>
            </div>
            <button 
              onClick={() => toggle('focusMode')}
              className={`w-14 h-8 rounded-full relative transition-colors duration-300 ${settings.focusMode ? 'bg-emerald-500' : 'bg-white/10'}`}
            >
              <div className={`absolute top-1 w-6 h-6 rounded-full bg-white shadow-md transition-all duration-300 ${settings.focusMode ? 'left-7' : 'left-1'}`} />
            </button>
          </div>
        </section>

        {/* Reminder Categories */}
        <div className="space-y-6">
          <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Routine Planning</h4>
          
          {/* Daily Start */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                  <Bell size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-800">Daily Start</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Nudge when tasks are ready</p>
                </div>
              </div>
              <button 
                onClick={() => toggle('dailyStart.enabled')}
                className={`w-12 h-7 rounded-full relative transition-colors duration-300 ${settings.dailyStart.enabled ? 'bg-emerald-500' : 'bg-slate-100'}`}
              >
                <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-all duration-300 ${settings.dailyStart.enabled ? 'left-5.5' : 'left-0.5'}`} />
              </button>
            </div>
            {settings.dailyStart.enabled && (
              <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Clock size={14} /> Morning Nudge
                </span>
                <input 
                  type="time" 
                  value={settings.dailyStart.time}
                  onChange={(e) => updateTime('dailyStart', e.target.value)}
                  className="bg-slate-50 px-4 py-2 rounded-xl text-sm font-black text-slate-800 outline-none border border-slate-100"
                />
              </div>
            )}
          </div>

          {/* Missed Tasks */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center">
                  <AlertCircle size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-800">Missed Tasks</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Gentle end-of-day recovery</p>
                </div>
              </div>
              <button 
                onClick={() => toggle('missedTasks.enabled')}
                className={`w-12 h-7 rounded-full relative transition-colors duration-300 ${settings.missedTasks.enabled ? 'bg-emerald-500' : 'bg-slate-100'}`}
              >
                <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-all duration-300 ${settings.missedTasks.enabled ? 'left-5.5' : 'left-0.5'}`} />
              </button>
            </div>
          </div>

          <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2 pt-4">Strategic Habit</h4>

          {/* Weekly Planning */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center">
                  <Calendar size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-800">Weekly Review</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Habit loop for Sunday nights</p>
                </div>
              </div>
              <button 
                onClick={() => toggle('weeklyPlanning.enabled')}
                className={`w-12 h-7 rounded-full relative transition-colors duration-300 ${settings.weeklyPlanning.enabled ? 'bg-emerald-500' : 'bg-slate-100'}`}
              >
                <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-all duration-300 ${settings.weeklyPlanning.enabled ? 'left-5.5' : 'left-0.5'}`} />
              </button>
            </div>
          </div>

          {/* Exam Reminders */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                  <Target size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-black text-slate-800">Exam Deadlines</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Multi-day early alerts</p>
                </div>
              </div>
              <button 
                onClick={() => toggle('examReminders.enabled')}
                className={`w-12 h-7 rounded-full relative transition-colors duration-300 ${settings.examReminders.enabled ? 'bg-emerald-500' : 'bg-slate-100'}`}
              >
                <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-sm transition-all duration-300 ${settings.examReminders.enabled ? 'left-5.5' : 'left-0.5'}`} />
              </button>
            </div>
          </div>
        </div>

        {/* Guidance Note */}
        <section className="bg-emerald-50/50 p-6 rounded-[2.5rem] border border-emerald-100 flex items-start gap-4">
          <Info size={18} className="text-emerald-500 shrink-0 mt-0.5" />
          <p className="text-[10px] font-bold text-emerald-700 leading-relaxed">
            Planning-first philosophy: We only send routine nudges to help you stay consistent. Your study data is always local and private.
          </p>
        </section>

        <div className="pb-12">
          <button 
            onClick={onBack}
            className="w-full py-5 rounded-[2rem] bg-slate-900 text-white font-black text-sm uppercase tracking-widest shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all"
          >
            <Check size={20} /> Save Preferences
          </button>
        </div>
      </main>
    </div>
  );
};

export default NotificationSettings;
