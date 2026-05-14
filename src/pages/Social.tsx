import { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot, query, orderBy, limit, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { SocialMessage } from '../types';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Send, MessageCircle, Heart, Share2, MoreHorizontal } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function Social() {
  const [messages, setMessages] = useState<SocialMessage[]>([]);
  const [input, setInput] = useState('');
  const { profile } = useAuth();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'social_messages'), orderBy('createdAt', 'asc'), limit(50));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SocialMessage)));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !profile) return;

    try {
      await addDoc(collection(db, 'social_messages'), {
        text: input,
        senderId: profile.uid,
        senderName: profile.displayName,
        senderPhoto: profile.photoURL || '',
        createdAt: serverTimestamp()
      });
      setInput('');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-slate-50 dark:bg-slate-950 p-4">
      <div className="flex items-center gap-2 mb-6">
        <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-500/20">
          <MessageCircle size={20} />
        </div>
        <h2 className="text-2xl font-bold dark:text-white">Community Social</h2>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar space-y-6 pt-2 pr-2" ref={scrollRef}>
        {messages.map((msg, i) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.02 }}
            className={`flex gap-3 ${msg.senderId === profile?.uid ? 'flex-row-reverse' : ''}`}
          >
            <div className="w-10 h-10 rounded-2xl bg-slate-200 dark:bg-slate-800 flex-shrink-0 overflow-hidden shadow-sm">
                <img 
                   src={msg.senderPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${msg.senderId}`} 
                   alt={msg.senderName} 
                   className="w-full h-full object-cover" 
                />
            </div>
            <div className={`space-y-1 max-w-[80%] ${msg.senderId === profile?.uid ? 'items-end' : 'items-start'}`}>
                <div className={`flex items-center gap-2 mb-1 ${msg.senderId === profile?.uid ? 'flex-row-reverse' : ''}`}>
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-200">{msg.senderName}</span>
                    <span className="text-[10px] text-slate-400 font-medium">
                        {msg.createdAt && formatDistanceToNow(new Date(msg.createdAt.toDate ? msg.createdAt.toDate() : msg.createdAt))} ago
                    </span>
                </div>
                <div className={`
                    p-4 rounded-3xl shadow-sm relative group
                    ${msg.senderId === profile?.uid 
                       ? 'bg-indigo-600 text-white rounded-tr-none' 
                       : 'bg-white dark:bg-slate-900 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800'}
                `}>
                    <p className="text-sm leading-relaxed">{msg.text}</p>
                    
                    <div className={`
                        absolute -bottom-6 flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200
                        ${msg.senderId === profile?.uid ? 'right-0' : 'left-0'}
                    `}>
                        <button className="text-[10px] font-bold text-slate-400 flex items-center gap-1 hover:text-red-500 transition-colors">
                            <Heart size={10} /> Like
                        </button>
                        <button className="text-[10px] font-bold text-slate-400 flex items-center gap-1 hover:text-blue-500 transition-colors">
                            <Share2 size={10} /> Share
                        </button>
                        <button className="text-[10px] font-bold text-slate-400">
                            <MoreHorizontal size={10} />
                        </button>
                    </div>
                </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-8">
        <form onSubmit={handleSend} className="relative">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share something with the institute..."
            className="w-full h-14 pl-6 pr-14 rounded-3xl bg-white dark:bg-slate-900 border-none shadow-xl focus-visible:ring-2 focus-visible:ring-indigo-600 dark:text-white"
          />
          <Button
            type="submit"
            size="icon"
            className="absolute right-2 top-2 h-10 w-10 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white"
            disabled={!input.trim()}
          >
            <Send size={18} />
          </Button>
        </form>
      </div>
    </div>
  );
}
