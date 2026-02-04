import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import MonthlyReport from './components/MonthlyReport';
import TransferModal from './components/TransferModal';
import NetworkStatus from './components/NetworkStatus';
import WalletManager from './components/WalletManager';
import Chatbot from './components/Chatbot';
import { StorageService } from './services/storage';
import { Transaction, Wallet, UserSettings } from './types';
import { Plus, ArrowRightLeft } from 'lucide-react';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<UserSettings>({
    currency: 'PKR',
    email: '',
    notificationsEnabled: false,
    budgetLimit: 0,
    theme: 'dark' // Enforce dark
  });
  
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [isInitialized, setIsInitialized] = useState(false);

  // Initial Data Load & PWA Init
  useEffect(() => {
    const initApp = async () => {
      await StorageService.init(); // Load from IndexedDB
      refreshData();
      setIsInitialized(true);
    };
    initApp();
  }, []);

  const refreshData = () => {
    setTransactions(StorageService.getTransactions());
    setWallets(StorageService.getWallets());
    setSettings(StorageService.getSettings());
  };

  const handleSaveTransaction = (t: Transaction) => {
    const success = StorageService.saveTransaction(t);
    if (success) {
      refreshData();
    } else {
      alert("Transaction failed. Check wallet balance.");
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'admin123') {
      setIsLoggedIn(true);
    } else {
      alert('Invalid password (Hint: admin123)');
    }
  };

  if (!isInitialized) return null; // Simple splash gap

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-slate-100">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent mb-2">Malik Finance</h1>
            <p className="text-slate-400">Secure Personal Finance Access</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Password</label>
              <input 
                type="password" 
                value={passwordInput}
                onChange={e => setPasswordInput(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg p-3 focus:ring-2 focus:ring-emerald-500 placeholder-slate-500"
                placeholder="Enter password"
              />
            </div>
            <button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg transition-colors">
              Access Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      onLogout={() => setIsLoggedIn(false)}
      isDarkMode={true}
    >
      <NetworkStatus />
      
      {/* AI Assistant */}
      <Chatbot transactions={transactions} wallets={wallets} />

      {/* Action Buttons */}
      <div className="fixed bottom-6 right-6 lg:bottom-10 lg:right-32 flex flex-col gap-4 z-30">
        <button 
          onClick={() => setShowTransferModal(true)}
          className="w-12 h-12 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg shadow-blue-500/40 flex items-center justify-center transition-transform hover:scale-110 border border-blue-500/50"
          title="Transfer Funds"
        >
          <ArrowRightLeft size={20} />
        </button>
        <button 
          onClick={() => setShowTransactionModal(true)}
          className="w-14 h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-lg shadow-emerald-500/40 flex items-center justify-center transition-transform hover:scale-110 border border-emerald-500/50"
          title="Add Transaction"
        >
          <Plus size={28} />
        </button>
      </div>

      {/* Dynamic Content */}
      {activeTab === 'dashboard' && (
        <Dashboard wallets={wallets} transactions={transactions} settings={settings} />
      )}

      {activeTab === 'transactions' && (
        <TransactionList 
          transactions={transactions} 
          wallets={wallets} 
          onUpdate={refreshData}
        />
      )}

      {activeTab === 'wallets' && (
        <WalletManager 
          wallets={wallets} 
          transactions={transactions} 
          onUpdate={refreshData}
        />
      )}

      {activeTab === 'reports' && (
         <MonthlyReport transactions={transactions} wallets={wallets} />
      )}
      
      {activeTab === 'settings' && (
        <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 max-w-2xl animate-fade-in">
          <h2 className="text-xl font-bold text-white mb-6">Application Settings</h2>
          <div className="space-y-4">
            
            <div className="flex items-center justify-between p-4 bg-slate-800 rounded-xl border border-slate-700">
               <div>
                 <p className="text-white font-medium">Email Notifications</p>
                 <p className="text-xs text-slate-400">Receive alerts for budget limits</p>
               </div>
               <input 
                 type="checkbox" 
                 checked={settings.notificationsEnabled}
                 onChange={(e) => {
                   const newSettings: UserSettings = { ...settings, notificationsEnabled: e.target.checked };
                   setSettings(newSettings);
                   StorageService.saveSettings(newSettings);
                 }}
                 className="w-5 h-5 text-emerald-500 rounded focus:ring-emerald-500 bg-slate-700 border-slate-600" 
               />
            </div>

            <div>
               <label className="text-sm text-white mb-2 block font-medium">Monthly Budget Limit</label>
               <input 
                 type="number" 
                 value={settings.budgetLimit}
                 onChange={(e) => {
                   const newSettings: UserSettings = { ...settings, budgetLimit: parseFloat(e.target.value) };
                   setSettings(newSettings);
                   StorageService.saveSettings(newSettings);
                 }}
                 className="w-full bg-slate-800 border border-slate-700 rounded-lg p-3 text-white placeholder-slate-500 focus:ring-2 focus:ring-emerald-500" 
               />
            </div>

            <div className="p-4 bg-slate-800/50 rounded-xl text-xs text-slate-500 text-center">
              Version 1.2.0 • Dark Mode Enforced
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      {showTransactionModal && (
        <TransactionForm 
          wallets={wallets} 
          onSave={handleSaveTransaction} 
          onClose={() => setShowTransactionModal(false)} 
        />
      )}

      {showTransferModal && (
        <TransferModal 
          wallets={wallets}
          onTransfer={handleSaveTransaction}
          onClose={() => setShowTransferModal(false)}
        />
      )}
    </Layout>
  );
};

export default App;