import React, { useState } from 'react';
import { Wallet, Transaction } from '../types';
import { StorageService } from '../services/storage';
import { Plus, Edit2, Wallet as WalletIcon, ArrowUpCircle, ArrowDownCircle } from 'lucide-react';

interface Props {
  wallets: Wallet[];
  transactions: Transaction[];
  onUpdate: () => void;
}

const WalletManager: React.FC<Props> = ({ wallets, transactions, onUpdate }) => {
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState<Partial<Wallet>>({});

  const handleEdit = (wallet: Wallet) => {
    setEditingWallet(wallet);
    setFormData({ ...wallet });
    setIsCreating(false);
  };

  const handleCreate = () => {
    setEditingWallet(null);
    setFormData({ name: '', type: 'custom', balance: 0, initialBalance: 0, currency: 'PKR', color: '#64748b', description: '' });
    setIsCreating(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name) return;
    if (isCreating) {
      StorageService.addWallet({ id: crypto.randomUUID(), name: formData.name!, type: formData.type as any || 'custom', balance: Number(formData.balance) || 0, initialBalance: Number(formData.balance) || 0, currency: formData.currency || 'PKR', color: formData.color || '#64748b', description: formData.description, spendingLimit: formData.spendingLimit });
    } else {
      StorageService.updateWallet(formData as Wallet);
    }
    setEditingWallet(null); setIsCreating(false); onUpdate();
  };

  const getWalletStats = (walletId: string) => {
    const walletTx = transactions.filter(t => t.walletId === walletId || t.targetWalletId === walletId);
    const received = walletTx.filter(t => (t.walletId === walletId && t.type === 'income') || (t.targetWalletId === walletId && t.type === 'transfer')).reduce((acc, t) => acc + t.amount, 0);
    const sent = walletTx.filter(t => (t.walletId === walletId && t.type === 'expense') || (t.walletId === walletId && t.type === 'transfer')).reduce((acc, t) => acc + t.amount, 0);
    return { received, sent };
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h2 className="text-2xl font-black text-white">Wallet Management</h2>
         <button onClick={handleCreate} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl flex items-center gap-2 transition-colors"><Plus size={18} /> Add Wallet</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {wallets.map(w => {
          const stats = getWalletStats(w.id);
          return (
            <div key={w.id} className="bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-800 relative group transition-transform hover:-translate-y-1">
              <button onClick={() => handleEdit(w)} className="absolute top-4 right-4 p-2 text-slate-500 hover:bg-slate-800 hover:text-white rounded-lg transition-colors"><Edit2 size={16} /></button>
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-xl bg-slate-800 text-emerald-400"><WalletIcon size={24} /></div>
                <div><h3 className="font-black text-lg text-white">{w.name}</h3><p className="text-xs text-slate-500 uppercase font-black tracking-widest">{w.type}</p></div>
              </div>
              <div className="mb-6"><p className="text-sm font-bold text-slate-400 mb-1">Current Balance</p><p className="text-3xl font-mono font-black text-white">{w.currency} {w.balance.toLocaleString()}</p></div>
              <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800">
                <div><div className="flex items-center gap-1 text-xs font-black text-slate-400 mb-1"><ArrowUpCircle size={12} /> In</div><p className="font-mono font-black text-emerald-400">{stats.received.toLocaleString()}</p></div>
                <div><div className="flex items-center gap-1 text-xs font-black text-slate-400 mb-1"><ArrowDownCircle size={12} /> Out</div><p className="font-mono font-black text-red-400">{stats.sent.toLocaleString()}</p></div>
              </div>
            </div>
          );
        })}
      </div>

      {(editingWallet || isCreating) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl p-6 border border-slate-800">
            <h3 className="text-xl font-black mb-4 text-white">{isCreating ? 'New Wallet' : 'Edit Wallet'}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <input value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 font-bold focus:outline-none focus:border-emerald-500 transition-colors" placeholder="Name" required />
              <input type="number" value={formData.balance} onChange={e => setFormData({...formData, balance: parseFloat(e.target.value)})} className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 font-mono font-bold focus:outline-none focus:border-emerald-500 transition-colors" placeholder="Balance" />
              <div className="flex gap-3 mt-6">
                <button type="button" onClick={() => { setEditingWallet(null); setIsCreating(false); }} className="flex-1 py-3 rounded-xl bg-slate-800 text-white font-black hover:bg-slate-700 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-3 rounded-xl bg-emerald-600 text-white font-black hover:bg-emerald-700 transition-colors">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default WalletManager;