import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { getAIResponse } from '../services/aiService';
import { Send, Bot, User, Loader2, Sparkles, Trash2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import ReactMarkdown from 'react-markdown';
import { useAuth } from '../context/AuthContext';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export default function AISearch() {
  const [messages, setMessages] = useState<Message[]>(() => {
    const saved = localStorage.getItem('ai_chat_history');
    return saved ? JSON.parse(saved).map((m: any) => ({ ...m, timestamp: new Date(m.timestamp) })) : [];
  });
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { profile } = useAuth();

  useEffect(() => {
    localStorage.setItem('ai_chat_history', JSON.stringify(messages));
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const response = await getAIResponse(input);

    const assistantMsg: Message = {
      id: (Date.now() + 1).toString(),
      role: 'assistant',
      content: response,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, assistantMsg]);
    setIsTyping(false);
  };

  const clearChat = () => {
    setMessages([]);
    localStorage.removeItem('ai_chat_history');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] p-4 bg-slate-50 dark:bg-slate-950">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-600 rounded-xl text-white shadow-lg shadow-blue-500/30">
            <Bot size={20} />
          </div>
          <div>
            <h2 className="font-bold text-lg leading-tight dark:text-white">AI Assistant</h2>
            <p className="text-[10px] uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">UTCEI Knowledge Engine</p>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={clearChat} className="text-slate-400 hover:text-red-500 rounded-full">
          <Trash2 size={20} />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pt-2" ref={scrollRef}>
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6 px-4">
             <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl flex items-center justify-center shadow-2xl">
                <Sparkles size={40} className="text-white animate-pulse" />
             </div>
             <div>
                <h3 className="text-xl font-bold dark:text-white">Welcome back, {profile?.displayName}!</h3>
                <p className="text-slate-500 dark:text-slate-400 mt-2 text-sm max-w-xs mx-auto">
                    I can help you with course details, institute information, or any technical topic in Hindi and English.
                </p>
             </div>
             <div className="grid grid-cols-1 gap-2 w-full max-w-sm">
                {[
                  "Where is UTCEI located?",
                  "Who is the director of the institute?",
                  "Tell me about computer courses",
                  "Explain photosynthesis in Hindi"
                ].map((suggestion) => (
                  <Button 
                    key={suggestion}
                    variant="outline" 
                    className="justify-start text-left h-auto py-3 rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm"
                    onClick={() => {
                        setInput(suggestion);
                        setTimeout(() => handleSend(), 100);
                    }}
                  >
                    <span className="text-sm truncate font-medium">{suggestion}</span>
                  </Button>
                ))}
             </div>
          </div>
        )}

        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, x: msg.role === 'user' ? 20 : -20 }}
            animate={{ opacity: 1, x: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] flex gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.role === 'user' ? 'bg-blue-600' : 'bg-slate-200 dark:bg-slate-800'}`}>
                {msg.role === 'user' ? <User size={16} className="text-white" /> : <Bot size={16} className="text-blue-600" />}
              </div>
              <div className={`p-4 rounded-[2rem] shadow-sm ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800'
              }`}>
                <div className="markdown-body prose prose-sm dark:prose-invert">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                </div>
                <div className={`text-[9px] mt-2 font-medium opacity-60 ${msg.role === 'user' ? 'text-white text-right' : 'text-slate-500 text-left'}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>
          </motion.div>
        ))}

        {isTyping && (
           <div className="flex justify-start">
             <div className="flex gap-2 max-w-[85%]">
               <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <Bot size={16} className="text-blue-600" />
               </div>
               <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-[2rem] rounded-tl-none flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" />
               </div>
             </div>
           </div>
        )}
      </div>

      <div className="mt-4">
        <form onSubmit={handleSend} className="relative">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your question..."
            className="w-full h-14 pl-6 pr-14 rounded-3xl bg-white dark:bg-slate-900 border-none shadow-xl focus-visible:ring-2 focus-visible:ring-blue-600 dark:text-white"
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-2 top-2 h-10 w-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white"
            disabled={!input.trim() || isTyping}
          >
            {isTyping ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
          </Button>
        </form>
      </div>
    </div>
  );
}
