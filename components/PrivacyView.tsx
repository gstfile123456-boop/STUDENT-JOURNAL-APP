import React, { useState } from 'react';
import { 
  ChevronLeft, 
  Download, 
  Trash2, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2,
  Database
} from 'lucide-react';

interface PrivacyViewProps {
  onBack: () => void;
}

const PrivacyView: React.FC<PrivacyViewProps> = ({ onBack }) => {
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  const STORAGE_KEY = 'globalpath_app_state_v1';

  const handleExport = () => {
    const rawData = localStorage.getItem(STORAGE_KEY);
    if (!rawData) {
      alert("No data found to export.");
      return;
    }

    try {
      const data = JSON.parse(rawData);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `globalpath-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      
      setSuccessMsg("Backup downloaded successfully.");
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (e) {
      console.error("Export failed", e);
      alert("Export failed: Data is corrupted.");
    }
  };

  const handleClearData = () => {
    localStorage.removeItem(STORAGE_KEY);
    window.location.reload();
  };

  const hasData = !!localStorage.getItem(STORAGE_KEY);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col animate-in slide-in-from-right duration-500">
      <header className="sticky top-0 z-50 px-6 pt-12 pb-6 bg-white/70 backdrop-blur-3xl border-b border-slate-100 flex items-center justify-between">
        <button onClick={onBack} className="w-11 h-11 rounded-2xl bg-white border border-slate-100 flex items-center justify-center text-slate-500 shadow-sm active:scale-90 transition-all">
          <ChevronLeft size={24} />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.2em] mb-1">Security</p>
          <h1 className="text-xl font-black text-slate-900 tracking-tight">Data & Privacy</h1>
        </div>
        <div className="w-11" />
      </header>

      <main className="flex-1 overflow-y-auto px-6 py-10 space-y-10 no-scrollbar max-w-lg mx-auto w-full">
        {successMsg && (
          <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-3xl flex items-center gap-3 text-emerald-600 text-xs font-black animate-in zoom-in duration-300">
            <CheckCircle2 size={18} /> {successMsg}
          </div>
        )}

        <section className="space-y-6">
          <div className="p-8 rounded-[3rem] bg-white border border-slate-100 shadow-xl space-y-6 relative overflow-hidden">
            <div className="glossy-shine opacity-5" />
            <div className="w-16 h-16 rounded-[2rem] bg-indigo-50 text-indigo-500 flex items-center justify-center">
              <ShieldCheck size={32} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Your Data, Your Ownership</h3>
              <p className="text-sm font-medium text-slate-400 mt-2 leading-relaxed">
                GlobalPath stores all information locally in your browser. We do not use external databases or cloud sync by default to ensure your academic journey stays private.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <h4 className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-2">Export Operations</h4>
          <button 
            onClick={handleExport}
            disabled={!hasData}
            className={`w-full p-6 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all ${!hasData ? 'opacity-50 grayscale cursor-not-allowed' : ''}`}
          >
            <div className="flex items-center gap-4 text-left">
              <div className="w-11 h-11 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center group-hover:bg-indigo-50 group-hover:text-indigo-500 transition-colors">
                <Download size={20} />
              </div>
              <div>
                <p className="text-sm font-black text-slate-800">Download Backup</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Create a JSON snapshot of your data</p>
              </div>
            </div>
          </button>
        </section>

        <section className="space-y-6">
          <h4 className="text-[11px] font-black text-rose-400 uppercase tracking-widest ml-2">Danger Zone</h4>
          <button 
            onClick={() => setShowConfirmClear(true)}
            className="w-full p-6 bg-white rounded-[2.5rem] border border-rose-100 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-4 text-left">
              <div className="w-11 h-11 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center group-hover:bg-rose-500 group-hover:text-white transition-all">
                <Trash2 size={20} />
              </div>
              <div>
                <p className="text-sm font-black text-rose-600">Clear All App Data</p>
                <p className="text-[10px] font-bold text-rose-400 uppercase tracking-tight">Wipe local storage and reset app</p>
              </div>
            </div>
          </button>
        </section>

        {!hasData && (
          <div className="p-8 rounded-[2.5rem] bg-slate-50 border border-dashed border-slate-200 text-center">
            <div className="w-12 h-12 rounded-2xl bg-white mx-auto flex items-center justify-center text-slate-300 mb-4 shadow-sm">
              <Database size={20} />
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">No active storage found</p>
          </div>
        )}
      </main>

      {showConfirmClear && (
        <div className="fixed inset-0 z-[100] bg-slate-900/20 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
          <div className="w-full max-w-sm bg-white rounded-[4rem] p-10 space-y-8 shadow-2xl text-center relative overflow-hidden">
            <div className="glossy-shine opacity-5" />
            <div className="w-20 h-20 bg-rose-50 rounded-[2.5rem] flex items-center justify-center text-rose-500 mx-auto border-2 border-rose-100">
              <AlertCircle size={36} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Wipe everything?</h3>
              <p className="text-sm font-medium text-slate-400 mt-2 leading-relaxed">
                This will delete all subjects, tasks, and settings permanently. Ensure you have a backup if you need this data.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <button 
                onClick={handleClearData}
                className="w-full py-5 rounded-[2.2rem] bg-rose-600 text-white font-black text-xs uppercase tracking-widest shadow-xl active:scale-95 transition-all"
              >
                Delete All Data
              </button>
              <button 
                onClick={() => setShowConfirmClear(false)}
                className="w-full py-5 rounded-[2.2rem] bg-slate-50 text-slate-400 font-black text-xs uppercase tracking-widest active:scale-95 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrivacyView;