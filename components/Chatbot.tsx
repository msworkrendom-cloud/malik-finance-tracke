import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Transaction, Wallet } from '../types';
import { Send, X, Bot, Loader2, WifiOff } from 'lucide-react';

interface Props {
  transactions: Transaction[];
  wallets: Wallet[];
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

const Chatbot: React.FC<Props> = ({ transactions, wallets }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Salam! Ma Malik Finance Assistant hun. Ap mujh se apni financial history k baray ma Urdu ya Roman Urdu ma pooch saktay hain.' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || !process.env.API_KEY || !isOnline) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const dataContext = JSON.stringify({
        wallets: wallets.map(w => ({ name: w.name, balance: w.balance, type: w.type })),
        recent_transactions: transactions.slice(0, 100).map(t => ({
          date: t.date,
          amount: t.amount,
          type: t.type,
          category: t.category,
          note: t.notes,
          wallet: wallets.find(w => w.id === t.walletId)?.name
        }))
      });

      const systemPrompt = `
        You are an intelligent financial assistant for 'Malik Finance Tracker'.
        You MUST answer in Urdu or Roman Urdu.
        You have access to the user's recent 100 transactions and wallet balances in JSON format.
        
        DATA:
        ${dataContext}

        INSTRUCTIONS:
        1. Answer the user's question specifically based on the provided DATA.
        2. If the user asks about 'Palow', 'Chai', 'Food', check 'category' and 'notes' fields in transactions.
        3. Calculate totals precisely if asked (e.g., "Last month total kharcha").
        4. Be polite and professional.
        5. If data is not found for a specific query, say "Maaf kijiye, mere paas is baray ma maloomat nahi hain."
        6. Do not make up fake data.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: userMessage,
        config: {
          systemInstruction: systemPrompt,
          thinkingConfig: { thinkingBudget: 1024 }
        }
      });

      const text = response.text || "Maaf kijiye, main abhi jawab nahi de sakta.";
      setMessages(prev => [...prev, { role: 'model', text }]);

    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'model', text: "Network error. Dobara koshish karein." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button 
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-24 right-6 lg:bottom-28 lg:right-10 w-14 h-14 bg-gradient-to-r from-emerald-600 to-teal-600 hover:scale-110 transition-transform rounded-full shadow-xl flex items-center justify-center text-white z-40 ${isOpen ? 'hidden' : 'flex'}`}
      >
        <Bot size={28} />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 lg:bottom-10 lg:right-10 w-[calc(100%-3rem)] max-w-sm h-[500px] max-h-[80vh] bg-slate-900 rounded-2xl shadow-2xl border border-slate-700 flex flex-col z-50 animate-scale-in overflow-hidden">
          
          {/* Header */}
          <div className="bg-slate-800 p-4 flex justify-between items-center text-white border-b border-slate-700">
            <div className="flex items-center gap-2">
              <div className="bg-emerald-600 p-1.5 rounded-lg">
                <Bot size={18} />
              </div>
              <h3 className="font-bold text-sm">Malik AI Assistant</h3>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:bg-slate-700 p-1 rounded-full transition-colors">
              <X size={20} className="text-slate-400 hover:text-white" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${
                  m.role === 'user' 
                    ? 'bg-emerald-600 text-white rounded-br-none' 
                    : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none shadow-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-slate-800 p-3 rounded-2xl rounded-bl-none shadow-sm border border-slate-700">
                  <Loader2 size={16} className="animate-spin text-emerald-500" />
                </div>
              </div>
            )}
            {!isOnline && (
              <div className="flex justify-center my-2 px-4">
                <div className="bg-red-950/30 border border-red-500/20 text-red-400 px-3 py-2 rounded-xl text-xs flex items-center gap-2 text-center">
                  <WifiOff size={14} className="shrink-0" />
                  AI features are temporarily unavailable while offline.
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
            <input 
              type="text" 
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder={isOnline ? "Ask in Urdu..." : "Offline - AI unavailable"}
              disabled={!isOnline}
              className={`flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent ${!isOnline ? 'opacity-50 cursor-not-allowed' : ''}`}
            />
            <button 
              onClick={handleSend}
              disabled={isLoading || !input.trim() || !isOnline}
              className={`bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white p-3 rounded-xl transition-colors flex items-center justify-center ${!isOnline ? 'cursor-not-allowed' : ''}`}
            >
              <Send size={18} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;