import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { StatusUpdate } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/ui/button';
import { X, ChevronLeft, ChevronRight, Zap } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function Status() {
  const [statuses, setStatuses] = useState<StatusUpdate[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const q = query(collection(db, 'statuses'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setStatuses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StatusUpdate)));
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (activeIndex === -1) return;

    setProgress(0);
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          handleNext();
          return 0;
        }
        return prev + 1;
      });
    }, 50);

    return () => clearInterval(interval);
  }, [activeIndex]);

  const handleNext = () => {
    if (activeIndex < statuses.length - 1) {
      setActiveIndex(prev => prev + 1);
    } else {
      setActiveIndex(-1);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveIndex(prev => prev - 1);
    } else {
      setActiveIndex(-1);
    }
  };

  return (
    <div className="p-4 space-y-6 min-h-[calc(100vh-160px)]">
      <div className="flex items-center gap-2 mb-2">
        <div className="p-2 bg-orange-500 rounded-xl text-white shadow-lg shadow-orange-500/20">
          <Zap size={20} />
        </div>
        <h2 className="text-2xl font-bold dark:text-white">Institute Status</h2>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
        {statuses.map((status, index) => (
          <motion.div
            key={status.id}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="flex flex-col items-center gap-2 group cursor-pointer"
            onClick={() => setActiveIndex(index)}
          >
            <div className="relative p-1 rounded-[2.5rem] border-2 border-orange-500 transition-transform group-hover:scale-105">
              <div className="w-24 h-40 rounded-[2.2rem] overflow-hidden bg-slate-200 dark:bg-slate-800 border-2 border-white dark:border-slate-900">
                <img src={status.url} alt="Status" className="w-full h-full object-cover" />
              </div>
            </div>
            <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                {formatDistanceToNow(new Date(status.createdAt))} ago
            </span>
          </motion.div>
        ))}

        {statuses.length === 0 && (
            <div className="col-span-full py-20 text-center space-y-4">
                <p className="text-slate-500 font-medium">No active status updates from institute.</p>
            </div>
        )}
      </div>

      <AnimatePresence>
        {activeIndex !== -1 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-0 md:p-4"
          >
            <div className="relative w-full h-full max-w-md bg-slate-900 md:rounded-[3rem] overflow-hidden shadow-2xl flex flex-col">
              {/* Progress Bar */}
              <div className="absolute top-4 left-0 right-0 z-10 px-4 flex gap-1">
                {statuses.map((_, i) => (
                  <div key={i} className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden">
                    {i === activeIndex && (
                      <motion.div 
                        className="h-full bg-white" 
                        style={{ width: `${progress}%` }}
                      />
                    )}
                    {i < activeIndex && <div className="h-full bg-white" />}
                  </div>
                ))}
              </div>

              {/* Close Button */}
              <button 
                onClick={() => setActiveIndex(-1)}
                className="absolute top-8 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 backdrop-blur-md rounded-full text-white"
              >
                <X size={20} />
              </button>

              {/* Content */}
              <div className="flex-1 flex flex-col relative justify-center">
                <img 
                  src={statuses[activeIndex].url} 
                  alt="Status Content" 
                  className="w-full h-auto max-h-[80vh] object-contain"
                />
                
                {/* Navigation Controls Overlay */}
                <div className="absolute inset-0 flex">
                   <div className="w-1/2 h-full cursor-pointer" onClick={handlePrev} />
                   <div className="w-1/2 h-full cursor-pointer" onClick={handleNext} />
                </div>
              </div>

              {/* Caption Footer */}
              {statuses[activeIndex].caption && (
                <div className="p-8 pb-12 bg-gradient-to-t from-black/80 to-transparent text-white pt-20">
                  <p className="text-lg font-medium leading-tight">
                    {statuses[activeIndex].caption}
                  </p>
                  <p className="text-xs text-white/60 mt-2 font-bold tracking-wider">
                    {formatDistanceToNow(new Date(statuses[activeIndex].createdAt))} ago
                  </p>
                </div>
              )}
            </div>

            {/* Desktop Controls */}
            <div className="hidden md:flex absolute inset-y-0 left-0 right-0 items-center justify-between px-10 pointer-events-none">
                <Button variant="ghost" size="icon" className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white pointer-events-auto" onClick={handlePrev}>
                    <ChevronLeft size={30} />
                </Button>
                <Button variant="ghost" size="icon" className="w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white pointer-events-auto" onClick={handleNext}>
                    <ChevronRight size={30} />
                </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
