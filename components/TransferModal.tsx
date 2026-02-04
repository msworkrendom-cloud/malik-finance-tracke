import React, { useState } from 'react';
import { Wallet, Transaction } from '../types';
import { ArrowRightLeft, X } from 'lucide-react';

interface Props {
  wallets: Wallet[];
  onTransfer: (t: Transaction) => void;
  onClose: () => void;
}

const TransferModal: React.FC<Props> = ({ wallets, onTransfer, onClose }) => {
  const [amount, setAmount] = useState('');
  const [fromWallet, setFromWallet] = useState(wallets[0]?.id || '');
  const [toWallet, setToWallet] = useState(wallets[1]?.id || '');
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || !fromWallet || !toWallet || fromWallet === toWallet) return;
    onTransfer({ id: crypto.randomUUID(), amount: parseFloat(amount), type: 'transfer', category: 'Transfer', walletId: fromWallet, targetWalletId: toWallet, date: new Date().toISOString(), notes: notes || 'Transfer' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-slate-900 rounded-2xl w-full max-w-md shadow-2xl border border-slate-800 animate-scale-in">
        <div className="flex justify-between items-center p-6 border-b border-slate-800">
          <h2 className="text-xl font-black text-white flex items-center gap-2 uppercase tracking-tighter"><ArrowRightLeft className="text-emerald-500" /> Transfer Funds</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white"><X size={20} /></button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-lg font-black text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors" placeholder="0.00" required />
          <div className="grid grid-cols-2 gap-4">
            <select value={fromWallet} onChange={e => setFromWallet(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-sm font-black text-white focus:outline-none focus:border-emerald-500 transition-colors">{wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
            <select value={toWallet} onChange={e => setToWallet(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-3 text-sm font-black text-white focus:outline-none focus:border-emerald-500 transition-colors">{wallets.filter(w => w.id !== fromWallet).map(w => <option key={w.id} value={w.id}>{w.name}</option>)}</select>
          </div>
          <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black py-3 rounded-xl shadow-lg uppercase transition-colors">Confirm Transfer</button>
        </form>
      </div>
    </div>
  );
};

export default TransferModal;