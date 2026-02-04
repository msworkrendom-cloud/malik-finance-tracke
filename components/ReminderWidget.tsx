import React, { useState, useEffect } from 'react';
import { Reminder } from '../types';
import { Bell, Check, Trash2, Plus } from 'lucide-react';
import { StorageService } from '../services/storage';

const ReminderWidget: React.FC = () => {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [newReminder, setNewReminder] = useState<Partial<Reminder>>({ title: '', amount: 0, date: '', type: 'bill' });

  useEffect(() => {
    setReminders(StorageService.getReminders());
  }, []);

  const handleAdd = () => {
    if (!newReminder.title || !newReminder.date) return;
    StorageService.saveReminder({ id: crypto.randomUUID(), title: newReminder.title, amount: newReminder.amount || 0, date: newReminder.date, type: newReminder.type as any, completed: false });
    setReminders(StorageService.getReminders()); setShowAdd(false); setNewReminder({ title: '', amount: 0, date: '', type: 'bill' });
  };

  const toggleComplete = (r: Reminder) => { StorageService.saveReminder({ ...r, completed: !r.completed }); setReminders(StorageService.getReminders()); };
  const deleteReminder = (id: string) => { StorageService.deleteReminder(id); setReminders(StorageService.getReminders()); };

  return (
    <div className="bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-800 h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <h3 className="font-black text-white flex items-center gap-2 uppercase tracking-tighter">
          <Bell className="text-emerald-500" size={20} /> Smart Reminders
        </h3>
        <button onClick={() => setShowAdd(!showAdd)} className="p-2 text-slate-400 hover:text-white transition-colors"><Plus size={20} /></button>
      </div>

      {showAdd && (
        <div className="mb-4 p-4 bg-slate-800 rounded-xl space-y-3 border border-slate-700 animate-fade-in">
          <input className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white placeholder-slate-500 font-bold focus:outline-none focus:border-emerald-500" placeholder="Bill Name" value={newReminder.title} onChange={e => setNewReminder({...newReminder, title: e.target.value})} />
          <div className="flex gap-2">
            <input type="number" className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500" placeholder="Amount" value={newReminder.amount || ''} onChange={e => setNewReminder({...newReminder, amount: parseFloat(e.target.value)})} />
            <input type="date" className="w-1/2 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white font-bold focus:outline-none focus:border-emerald-500" value={newReminder.date} onChange={e => setNewReminder({...newReminder, date: e.target.value})} />
          </div>
          <button onClick={handleAdd} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-black py-2 rounded-lg transition-colors">Set Reminder</button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-3 max-h-[300px]">
        {reminders.map(r => (
          <div key={r.id} className={`flex items-center justify-between p-3 rounded-xl border transition-all ${r.completed ? 'opacity-50 bg-slate-800/50 border-slate-800' : 'bg-slate-800 border-slate-700'}`}>
            <div className="flex items-center gap-3">
              <button onClick={() => toggleComplete(r)} className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${r.completed ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-500 hover:border-emerald-500'}`}>{r.completed && <Check size={12} />}</button>
              <div>
                <p className={`text-sm font-black text-white ${r.completed ? 'line-through text-slate-500' : ''}`}>{r.title}</p>
                <p className="text-xs text-slate-400 font-bold">{r.date}</p>
              </div>
            </div>
            <button onClick={() => deleteReminder(r.id)} className="text-slate-500 hover:text-red-500 transition-colors"><Trash2 size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReminderWidget;