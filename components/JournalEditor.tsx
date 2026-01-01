import React, { useState } from 'react';
import { X, Plus, Check, Trash2, Star, Clock, AlertCircle, Sparkles, Wand2, Save, ChevronRight, Loader2, LayoutGrid, AlertTriangle } from 'lucide-react';
import { Journal, JournalEntry, PlannerSection } from '../types';
import { GoogleGenAI, Type } from "@google/genai";

interface JournalEditorProps {
  journal: Journal;
  onClose: () => void;
  onUpdate: (journalId: string, entries: JournalEntry[]) => void;
}

const JournalEditor: React.FC<JournalEditorProps> = ({ journal, onClose, onUpdate }) => {
  const [entries, setEntries] = useState<JournalEntry[]>(journal.entries || []);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newRating, setNewRating] = useState(5);
  const [newDuration, setNewDuration] = useState(30);
  
  const [activeDetailedEntry, setActiveDetailedEntry] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleAddEntry = () => {
    if (journal.dataType === 'tasks' && !newTitle.trim()) return;
    if (journal.dataType === 'notes' && !newContent.trim()) return;

    const entry: JournalEntry = {
      id: Date.now().toString(),
      title: newTitle || journal.name + ' Entry',
      content: newContent,
      completed: false,
      timestamp: Date.now(),
      rating: newRating,
      duration: newDuration,
    };

    const updated = [entry, ...entries];
    setEntries(updated);
    setNewTitle('');
    setNewContent('');
    onUpdate(journal.id, updated);
  };

  const generatePlannerFormat = async (entryId: string) => {
    const entry = entries.find(e => e.id === entryId);
    if (!entry || isGenerating) return;

    if (!process.env.API_KEY) {
      alert("AI feature unavailable: API Key not found in environment variables.");
      return;
    }

    setIsGenerating(true);
    try {
      // Create a new GoogleGenAI instance right before making an API call to ensure it uses the most up-to-date API key
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate a structured study planner format for the task: "${entry.title}" in the context of a "${journal.name}". Return a list of sections.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sections: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    type: { type: Type.STRING, description: "One of: text, checklist, time, rating" },
                    placeholder: { type: Type.STRING },
                    items: { 
                      type: Type.ARRAY, 
                      items: { type: Type.STRING },
                      description: "Only for checklist type"
                    }
                  },
                  required: ["label", "type"]
                }
              }
            }
          }
        }
      });

      const data = JSON.parse(response.text || '{"sections":[]}');
      const formattedSections: PlannerSection[] = data.sections.map((s: any, idx: number) => ({
        id: `section-${idx}`,
        label: s.label,
        type: s.type,
        placeholder: s.placeholder,
        value: s.type === 'rating' ? 0 : '',
        items: s.items?.map((item: string, i: number) => ({ id: `item-${idx}-${i}`, label: item, completed: false }))
      }));

      const updatedEntries = entries.map(e => e.id === entryId ? { ...e, detailedTemplate: formattedSections } : e);
      setEntries(updatedEntries);
      onUpdate(journal.id, updatedEntries);
      setActiveDetailedEntry(entryId);
    } catch (error) {
      console.error("AI Generation failed:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const updateSectionValue = (entryId: string, sectionId: string, value: any) => {
    const updatedEntries = entries.map(e => {
      if (e.id === entryId && e.detailedTemplate) {
        return {
          ...e,
          detailedTemplate: e.detailedTemplate.map(s => s.id === sectionId ? { ...s, value } : s)
        };
      }
      return e;
    });
    setEntries(updatedEntries);
    onUpdate(journal.id, updatedEntries);
  };

  const toggleChecklistItem = (entryId: string, sectionId: string, itemId: string) => {
    const updatedEntries = entries.map(e => {
      if (e.id === entryId && e.detailedTemplate) {
        return {
          ...e,
          detailedTemplate: e.detailedTemplate.map(s => {
            if (s.id === sectionId && s.items) {
              return {
                ...s,
                items: s.items.map(item => item.id === itemId ? { ...item, completed: !item.completed } : item)
              };
            }
            return s;
          })
        };
      }
      return e;
    });
    setEntries(updatedEntries);
    onUpdate(journal.id, updatedEntries);
  };

  const toggleTask = (id: string) => {
    const updated = entries.map(e => e.id === id ? { ...e, completed: !e.completed } : e);
    setEntries(updated);
    onUpdate(journal.id, updated);
  };

  const removeEntry = (id: string) => {
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    onUpdate(journal.id, updated);
  };

  const activeEntry = entries.find(e => e.id === activeDetailedEntry);

  return (
    <div className="fixed inset-0 z-[110] bg-white/95 backdrop-blur-2xl flex items-center justify-center animate-in fade-in duration-300">
      <div className="w-full h-full max-w-lg flex flex-col p-6 overflow-hidden">
        
        {/* Detail View / Planner Format View */}
        {activeDetailedEntry && activeEntry ? (
          <div className="flex-1 flex flex-col animate-in slide-in-from-right duration-300">
            <header className="flex items-center gap-4 mb-6">
              <button onClick={() => setActiveDetailedEntry(null)} className="p-2 rounded-xl bg-slate-50 text-slate-400">
                <ChevronRight className="rotate-180" size={20} />
              </button>
              <h2 className="text-xl font-black text-slate-900 truncate flex-1">{activeEntry.title}</h2>
            </header>

            <div className="flex-1 overflow-y-auto no-scrollbar space-y-8 pb-10">
              {activeEntry.detailedTemplate?.map((section) => (
                <div key={section.id} className="space-y-3">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">{section.label}</label>
                  
                  {section.type === 'text' && (
                    <textarea 
                      className="w-full px-5 py-4 rounded-[1.5rem] bg-slate-50 border border-slate-100 font-bold text-slate-700 focus:border-emerald-400 outline-none resize-none"
                      placeholder={section.placeholder || "Enter details..."}
                      value={section.value as string}
                      onChange={(e) => updateSectionValue(activeEntry.id, section.id, e.target.value)}
                    />
                  )}

                  {section.type === 'checklist' && (
                    <div className="space-y-2">
                      {section.items?.map((item) => (
                        <button 
                          key={item.id}
                          onClick={() => toggleChecklistItem(activeEntry.id, section.id, item.id)}
                          className="w-full p-4 rounded-2xl bg-white border border-slate-100 flex items-center gap-3 text-left active:scale-[0.98] transition-all"
                        >
                          <div className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${item.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-100'}`}>
                            {item.completed && <Check size={14} />}
                          </div>
                          <span className={`text-sm font-bold ${item.completed ? 'text-slate-300 line-through' : 'text-slate-600'}`}>{item.label}</span>
                        </button>
                      ))}
                    </div>
                  )}

                  {section.type === 'rating' && (
                    <div className="flex justify-between items-center bg-slate-50 p-4 rounded-[1.5rem]">
                      {[1, 2, 3, 4, 5].map(star => (
                        <button 
                          key={star} 
                          onClick={() => updateSectionValue(activeEntry.id, section.id, star)}
                          className={`transition-transform active:scale-90 ${Number(section.value) >= star ? 'text-yellow-400' : 'text-slate-200'}`}
                        >
                          <Star size={24} fill={Number(section.value) >= star ? "currentColor" : "none"} />
                        </button>
                      ))}
                    </div>
                  )}

                  {section.type === 'time' && (
                    <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-[1.5rem]">
                      <Clock className="text-slate-300" size={20} />
                      <input 
                        type="range" min="5" max="180" step="5"
                        value={section.value as number}
                        onChange={(e) => updateSectionValue(activeEntry.id, section.id, Number(e.target.value))}
                        className="flex-1 accent-emerald-500"
                      />
                      <span className="text-xs font-black text-slate-800 w-12">{section.value || 0} min</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button 
              onClick={() => setActiveDetailedEntry(null)}
              className="w-full py-5 rounded-[2rem] bg-slate-900 text-white font-black text-sm uppercase tracking-widest shadow-xl flex items-center justify-center gap-3 mt-4"
            >
              <Save size={18} /> Save Session Data
            </button>
          </div>
        ) : (
          /* Main Entries List View */
          <div className="flex-1 flex flex-col animate-in fade-in duration-300">
            {/* Header */}
            <header className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                 <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${journal.gradient} flex items-center justify-center text-white shadow-lg`}>
                    {journal.icon}
                 </div>
                 <div>
                    <h2 className="text-xl font-black text-slate-900">{journal.name}</h2>
                    <p className="text-xs font-bold text-slate-400">{journal.purpose}</p>
                 </div>
              </div>
              <button onClick={onClose} className="p-3 rounded-2xl bg-slate-50 text-slate-400 hover:text-slate-900 transition-colors">
                <X size={24} />
              </button>
            </header>

            {/* Form Section */}
            <section className="bg-slate-50/50 rounded-[2.5rem] p-6 border border-slate-100 mb-8 space-y-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest px-1">Quick Input</h3>
                <span className="text-[9px] font-bold text-slate-300">ADD PLANNER</span>
              </div>

              {(journal.dataType === 'tasks' || journal.dataType === 'logs') && (
                <input 
                  type="text" 
                  placeholder={journal.dataType === 'tasks' ? "What's the session goal?" : "Session Title"}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-white border border-slate-100 text-slate-800 font-bold outline-none focus:border-emerald-400 transition-all shadow-sm"
                />
              )}

              {journal.dataType === 'notes' && (
                <textarea 
                  placeholder="Draft your thoughts..."
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-white border border-slate-100 text-slate-800 font-bold outline-none focus:border-emerald-400 transition-all shadow-sm h-32 resize-none"
                />
              )}

              <button 
                onClick={handleAddEntry}
                className={`w-full py-4 rounded-2xl bg-gradient-to-r ${journal.gradient} text-white font-black text-sm uppercase tracking-widest shadow-lg shadow-emerald-200 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2`}
              >
                <Plus size={18} />
                Create Planner
              </button>
            </section>

            {/* Entries List */}
            <section className="flex-1 overflow-y-auto pr-1 no-scrollbar space-y-4 pb-20">
               <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">Active Planners</h3>
               {!process.env.API_KEY && (
                 <div className="px-4 py-3 mb-4 rounded-2xl bg-rose-50 border border-rose-100 flex items-start gap-3 animate-pulse">
                   <AlertTriangle size={14} className="text-rose-500 shrink-0 mt-0.5" />
                   <p className="text-[9px] font-black uppercase text-rose-600 leading-tight">AI Formatting Disabled: Check environment variables for API Key.</p>
                 </div>
               )}
               {entries.length === 0 ? (
                 <div className="flex flex-col items-center justify-center h-40 opacity-30">
                   <AlertCircle size={40} className="mb-2" />
                   <p className="text-xs font-bold">No entries yet</p>
                 </div>
               ) : (
                 entries.map((entry) => (
                   <div key={entry.id} className="group relative flex items-center gap-4 p-4 bg-white rounded-3xl border border-slate-100 shadow-sm transition-all hover:shadow-md">
                     <button 
                        onClick={() => toggleTask(entry.id)}
                        className={`w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all ${entry.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-100'}`}
                     >
                       {entry.completed && <Check size={16} />}
                     </button>

                     <div className="flex-1 min-w-0">
                       <h4 className={`text-sm font-black text-slate-800 truncate ${entry.completed ? 'line-through opacity-40' : ''}`}>{entry.title}</h4>
                       
                       <div className="flex items-center gap-3 mt-2">
                         {entry.detailedTemplate ? (
                           <button 
                            onClick={() => setActiveDetailedEntry(entry.id)}
                            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase"
                           >
                             <LayoutGrid size={12} /> Open Format
                           </button>
                         ) : (
                           <button 
                            onClick={() => generatePlannerFormat(entry.id)}
                            disabled={isGenerating || !process.env.API_KEY}
                            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-indigo-50 text-indigo-600 text-[10px] font-black uppercase hover:bg-indigo-100 transition-colors disabled:opacity-50"
                           >
                             {isGenerating ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                             Gen Format
                           </button>
                         )}
                         <div className="flex items-center gap-1 text-[8px] font-bold text-slate-300">
                            <Clock size={10} />
                            {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         </div>
                       </div>
                     </div>

                     <button 
                      onClick={() => removeEntry(entry.id)}
                      className="p-2 text-slate-200 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                     >
                       <Trash2 size={16} />
                     </button>
                   </div>
                 ))
               )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
};

export default JournalEditor;