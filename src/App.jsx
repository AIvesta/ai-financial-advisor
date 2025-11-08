import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send, TrendingUp, PiggyBank, CreditCard, AlertCircle, Loader2 } from 'lucide-react';

export default function AIFinancialAdvisor() {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Dobrý deň! Som váš AI finančný poradca. Môžem vám pomôcť s rozpočtovaním, investíciami, úsporami a finančným plánovaním. Ako vám môžem dnes pomôcť?'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [userProfile] = useState({
    balance: 2450.50,
    savings: 5800.00,
    monthlyIncome: 1800,
    monthlyExpenses: 1450
  });
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const quickActions = [
    { icon: TrendingUp, text: 'Investičné príležitosti', query: 'Aké sú najlepšie investičné možnosti pre začiatočníkov s mojím rozpočtom?' },
    { icon: PiggyBank, text: 'Plán úspor', query: 'Pomôž mi vytvoriť plán úspor na nasledujúcich 6 mesiacov' },
    { icon: CreditCard, text: 'Analýza výdavkov', query: 'Analyzuj moje výdavky a daj mi tipy na úsporu' },
    { icon: AlertCircle, text: 'Finančné ciele', query: 'Ako si môžem nastaviť realistické finančné ciele?' }
  ];

  const handleSend = async (message = input) => {
    if (!message.trim()) return;

    const userMessage = { role: 'user', content: message };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const contextPrompt = `Si AI finančný poradca pre bankovú aplikáciu. Používateľ má tieto finančné údaje:
- Zostatok na účte: ${userProfile.balance}€
- Úspory: ${userProfile.savings}€
- Mesačný príjem: ${userProfile.monthlyIncome}€
- Mesačné výdavky: ${userProfile.monthlyExpenses}€

Poskytni praktické, personalizované finančné poradenstvo v slovenčine. Buď profesionálny ale priateľský. Používaj konkrétne čísla a príklady relevantné pre slovenskú ekonomiku.

Otázka používateľa: ${message}`;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            ...messages.slice(-4),
            { role: 'user', content: contextPrompt }
          ]
        })
      });

      const data = await response.json();
      const assistantMessage = {
        role: 'assistant',
        content: data.content[0].text
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Prepáčte, nastala chyba pri spracovaní vašej požiadavky. Skúste to prosím znova.'
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (query) => {
    handleSend(query);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-t-2xl shadow-lg p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-3 rounded-full">
              <MessageCircle className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">AI Finančný Poradca</h1>
              <p className="text-sm text-gray-600">Váš osobný finančný asistent</p>
            </div>
          </div>

          {/* Financial Overview */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-xl">
              <p className="text-xs text-green-700 font-medium">Zostatok</p>
              <p className="text-xl font-bold text-green-800">{userProfile.balance.toFixed(2)}€</p>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-xl">
              <p className="text-xs text-blue-700 font-medium">Úspory</p>
              <p className="text-xl font-bold text-blue-800">{userProfile.savings.toFixed(2)}€</p>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-xl">
              <p className="text-xs text-purple-700 font-medium">Príjem</p>
              <p className="text-xl font-bold text-purple-800">{userProfile.monthlyIncome}€</p>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-4 rounded-xl">
              <p className="text-xs text-orange-700 font-medium">Výdavky</p>
              <p className="text-xl font-bold text-orange-800">{userProfile.monthlyExpenses}€</p>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="bg-white shadow-lg p-6 h-96 overflow-y-auto">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`mb-4 flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs md:max-w-md px-4 py-3 rounded-2xl ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start mb-4">
              <div className="bg-gray-100 px-4 py-3 rounded-2xl flex items-center gap-2">
                <Loader2 className="animate-spin text-blue-600" size={16} />
                <p className="text-sm text-gray-600">Premýšľam...</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow-lg p-4 border-t border-gray-200">
          <p className="text-xs text-gray-600 mb-3 font-medium">Rýchle akcie:</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {quickActions.map((action, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickAction(action.query)}
                className="flex flex-col items-center gap-2 p-3 bg-gradient-to-br from-gray-50 to-gray-100 hover:from-blue-50 hover:to-indigo-50 rounded-xl transition-all duration-200 hover:shadow-md"
              >
                <action.icon size={20} className="text-blue-600" />
                <span className="text-xs text-center text-gray-700 font-medium">{action.text}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Input Area */}
        <div className="bg-white rounded-b-2xl shadow-lg p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Napíšte svoju otázku..."
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={loading}
            />
            <button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}