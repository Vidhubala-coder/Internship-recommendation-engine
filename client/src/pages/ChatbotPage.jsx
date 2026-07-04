import React, { useState, useRef, useEffect } from 'react';
import { chatbotAPI } from '../services/api';
import { MessageSquare, Send, Bot, User, Loader, HelpCircle } from 'lucide-react';

const ChatbotPage = () => {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hello! I am your InternAI Career Advisor. I have checked your profile. You can ask me career questions like 'How do I optimize my resume?', 'What skills are in demand for AI jobs?', or 'Which internship suits me best?'."
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  
  const chatEndRef = useRef(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;

    const userMessage = inputText.trim();
    setInputText('');
    
    // Add user message to log
    setMessages(prev => [...prev, { sender: 'user', text: userMessage }]);
    setLoading(true);

    try {
      const res = await chatbotAPI.sendMessage(userMessage);
      if (res.data.success) {
        setMessages(prev => [...prev, { sender: 'bot', text: res.data.reply }]);
      }
    } catch (err) {
      setMessages(prev => [
        ...prev,
        { sender: 'bot', text: "Sorry, I encountered an issue compiling a response. Please check your API key configurations or retry." }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestClick = (promptText) => {
    setInputText(promptText);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
          <MessageSquare className="text-indigo-500" /> AI Career Coach
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Get real-time feedback, upskilling advice, and matching recommendations directly from our AI coach.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-start">
        
        {/* Suggested Prompts sidebar */}
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-5 md:col-span-1 space-y-4">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <HelpCircle size={14} /> Suggested Prompts
          </h4>
          
          <div className="flex flex-col gap-2">
            <button
              onClick={() => handleSuggestClick("Which internship suits me?")}
              className="text-left text-xs bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-slate-800/40 p-2.5 rounded-xl text-slate-600 dark:text-slate-300 font-semibold border border-slate-200/20 transition-all"
            >
              Which internship suits me?
            </button>
            <button
              onClick={() => handleSuggestClick("How to improve my resume ATS score?")}
              className="text-left text-xs bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-slate-800/40 p-2.5 rounded-xl text-slate-600 dark:text-slate-300 font-semibold border border-slate-200/20 transition-all"
            >
              How to improve my resume?
            </button>
            <button
              onClick={() => handleSuggestClick("Best skills for React jobs?")}
              className="text-left text-xs bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/30 dark:hover:bg-slate-800/40 p-2.5 rounded-xl text-slate-600 dark:text-slate-300 font-semibold border border-slate-200/20 transition-all"
            >
              Best skills for React jobs?
            </button>
          </div>
        </div>

        {/* Chat box area */}
        <div className="glass-panel border border-slate-200/50 dark:border-slate-800/40 rounded-3xl p-4 md:col-span-3 flex flex-col h-[500px] shadow-xl relative overflow-hidden">
          
          {/* Scrollable messages container */}
          <div className="flex-1 overflow-y-auto space-y-4 p-2">
            {messages.map((msg, idx) => {
              const isBot = msg.sender === 'bot';
              return (
                <div key={idx} className={`flex items-start gap-3 ${!isBot ? 'flex-row-reverse' : ''}`}>
                  <div className={`h-8 w-8 rounded-lg shrink-0 flex items-center justify-center font-bold text-xs ${
                    isBot 
                      ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-200/20' 
                      : 'bg-gradient-to-tr from-indigo-500 to-cyan-500 text-white'
                  }`}>
                    {isBot ? <Bot size={16} /> : <User size={16} />}
                  </div>

                  <div className={`p-3 rounded-2xl text-xs max-w-md leading-relaxed whitespace-pre-line border ${
                    isBot
                      ? 'bg-slate-50 border-slate-100 dark:bg-slate-900/40 dark:border-slate-800/40 text-slate-800 dark:text-slate-200'
                      : 'bg-indigo-600 border-indigo-500 text-white font-medium shadow-md shadow-indigo-500/5'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              );
            })}
            
            {loading && (
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-lg bg-indigo-500/10 text-indigo-500 border border-indigo-250/20 flex items-center justify-center">
                  <Bot size={16} />
                </div>
                <div className="bg-slate-50 border border-slate-100 dark:bg-slate-900/40 dark:border-slate-850 p-3.5 rounded-2xl flex items-center justify-center shrink-0">
                  <Loader className="animate-spin text-indigo-500" size={16} />
                </div>
              </div>
            )}

            <div ref={chatEndRef}></div>
          </div>

          {/* Form input control bar */}
          <form onSubmit={handleSend} className="mt-4 flex gap-2 border-t border-slate-100 dark:border-slate-800/40 pt-4">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Ask anything about career or resume..."
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-[#0F172A]/40 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-xs text-slate-800 dark:text-slate-100"
              required
            />
            <button
              type="submit"
              disabled={loading || !inputText.trim()}
              className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold p-3 rounded-xl shadow-md transition-all active:scale-[0.97] cursor-pointer disabled:opacity-50"
            >
              <Send size={16} />
            </button>
          </form>

        </div>

      </div>
    </div>
  );
};

export default ChatbotPage;
