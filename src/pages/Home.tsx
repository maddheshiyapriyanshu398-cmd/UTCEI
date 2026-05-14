import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Course, StatusUpdate } from '../types';
import { motion } from 'motion/react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Play, Zap, BookOpen, MessageSquare, ChevronRight, Star, Phone, MapPin, Settings, Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [statuses, setStatuses] = useState<StatusUpdate[]>([]);
  const [usersCount, setUsersCount] = useState(0);
  const [statusesCount, setStatusesCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const coursesQuery = query(collection(db, 'courses'), orderBy('createdAt', 'desc'), limit(6));
    const unsubscribeCourses = onSnapshot(coursesQuery, (snapshot) => {
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
    });

    const statusQuery = query(collection(db, 'statuses'), orderBy('createdAt', 'desc'), limit(10));
    const unsubscribeStatus = onSnapshot(statusQuery, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as StatusUpdate));
      setStatuses(docs);
      setStatusesCount(snapshot.size);
    });

    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (s) => setUsersCount(s.size));

    return () => {
      unsubscribeCourses();
      unsubscribeStatus();
      unsubscribeUsers();
    };
  }, []);

  return (
    <div className="p-4 space-y-10 pb-24">
      {/* Dynamic Header Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2 pt-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter leading-tight">
              Grow Your <br />
              <span className="text-primary italic">Future Skills!</span>
            </h1>
            <p className="text-slate-400 font-bold uppercase text-[9px] tracking-[0.25em] mt-1">UMA TECHNICAL INSTITUTE</p>
          </motion.div>
          <motion.div 
            whileTap={{ scale: 0.9 }}
            onClick={() => navigate('/profile')}
            className="w-14 h-14 rounded-full bg-slate-100 dark:bg-slate-900 border-4 border-white dark:border-slate-800 shadow-xl overflow-hidden cursor-pointer"
          >
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Lucky" alt="Profile" className="w-full h-full object-cover" />
          </motion.div>
        </div>

        {/* Dynamic Nav Chips */}
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 px-2">
          {[
            { label: 'All Courses', icon: BookOpen, color: 'bg-blue-600', active: true },
            { label: 'Saved', icon: Star, color: 'bg-emerald-600' },
            { label: 'Certificate', icon: Zap, color: 'bg-amber-600' },
            { label: 'Support', icon: Phone, color: 'bg-rose-600' },
          ].map((chip) => (
            <motion.button
              key={chip.label}
              whileTap={{ scale: 0.95 }}
              className={`flex items-center gap-2 px-5 py-3 rounded-2xl whitespace-nowrap font-black text-xs shadow-sm transition-all ${
                chip.active ? 'bg-primary text-white' : 'bg-white dark:bg-slate-900 text-slate-500'
              }`}
            >
              <chip.icon size={14} />
              {chip.label.toUpperCase()}
            </motion.button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-[3rem] overflow-hidden shadow-2xl bg-slate-100 dark:bg-slate-800 group border-4 border-white dark:border-slate-900"
        >
          <img
            src="https://utcei.com/wp-content/uploads/2025/10/top_header_utcei_main.jpeg"
            alt="UTCEI Banner"
            className="w-full h-auto object-contain transition-transform duration-1000 group-hover:scale-105"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://placehold.co/1200x500?text=UTCEI+Institute";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-8 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
             <p className="text-white/80 text-[10px] font-black uppercase tracking-[0.4em] mb-2">Learn Technology</p>
             <h2 className="text-2xl font-black text-white leading-none">MASTER THE WORLD</h2>
          </div>
        </motion.div>
      </section>

      {/* Featured Course Card - Only if courses exist */}
      {courses.length > 0 && (
        <section className="px-2">
          <motion.div
             whileHover={{ y: -5 }}
             className="relative h-64 rounded-[3rem] overflow-hidden shadow-2xl bg-vibrant-pink p-8 flex flex-col justify-between group cursor-pointer"
             onClick={() => navigate(`/course/${courses[0].id}`)}
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            <div className="relative z-10 space-y-2">
              <span className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black text-white tracking-widest uppercase">FEATURED CLASS</span>
              <h3 className="text-3xl font-black text-white tracking-tighter leading-none">{courses[0].title}</h3>
              <p className="text-white/70 text-xs font-bold truncate max-w-[200px]">{courses[0].description}</p>
            </div>
            <div className="relative z-10">
              <Button className="rounded-2xl bg-white text-pink-600 font-black px-6 border-none shadow-xl hover:bg-slate-50">WATCH NOW</Button>
            </div>
            <div className="absolute bottom-[-20%] right-[0] w-40 h-40 opacity-20 group-hover:scale-110 transition-transform">
               <Bot size={160} className="text-white" />
            </div>
          </motion.div>
        </section>
      )}

      {/* Admin Dashboard Entry (Only for admin display, functionality restricted by Rules) */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
      >
        <Button 
          className="w-full h-16 rounded-[2rem] bg-premium-gradient font-black text-lg text-white shadow-2xl shadow-blue-500/20 gap-3 group relative overflow-hidden transition-all hover:scale-[1.02] active:scale-95"
          onClick={() => navigate('/admin')}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <div className="flex items-center gap-3 relative z-10">
            <Settings className="animate-spin-slow" />
            ADMIN CONSOLE
          </div>
          <ChevronRight className="opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
        </Button>
      </motion.div>

      {/* Institute Stats Row */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">KNOW ABOUT INSTITUTE STATS</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Courses', value: courses.length, icon: BookOpen, color: 'text-blue-500', bg: 'bg-blue-50' },
            { label: 'Updates', value: statusesCount, icon: Play, color: 'text-violet-500', bg: 'bg-violet-50' },
            { label: 'Learners', value: usersCount > 0 ? usersCount : 'New', icon: Star, color: 'text-emerald-500', bg: 'bg-emerald-50' },
            { label: 'Staff', value: 'Active', icon: MessageSquare, color: 'text-orange-500', bg: 'bg-orange-50' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-[2rem] shadow-sm flex flex-col items-center justify-center text-center gap-2"
            >
              <div className={`w-12 h-12 ${stat.bg} ${stat.color} rounded-2xl flex items-center justify-center shadow-inner`}>
                <stat.icon size={24} />
              </div>
              <div>
                <p className="text-xl font-black text-slate-900 dark:text-white tabular-nums">{stat.value}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Premium Course Categories */}
      <section className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="w-2 h-6 bg-primary rounded-full" />
            <h3 className="text-sm font-black text-slate-800 dark:text-slate-200 uppercase tracking-widest">TOP CLASSES</h3>
          </div>
          <Button variant="ghost" className="text-primary hover:text-primary/80 text-xs font-black tracking-widest gap-2" onClick={() => navigate('/videos')}>
            VIEW ALL <ChevronRight size={14} />
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-6 px-1">
          {courses.slice(0, 4).map((course, i) => (
            <motion.div
              key={course.id}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(`/course/${course.id}`)}
              className="relative h-60 rounded-[2.5rem] overflow-hidden shadow-2xl cursor-pointer group bg-slate-900 border-4 border-white dark:border-slate-800"
            >
              <img src={course.thumbnail} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-125 group-hover:rotate-3" alt="" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent p-6 flex flex-col justify-end">
                <span className="text-[8px] font-black text-primary uppercase tracking-[0.3em] mb-2">Verified Skill</span>
                <h4 className="text-white font-black text-lg leading-none tracking-tight mb-2">{course.title}</h4>
                <div className="flex items-center gap-2">
                   <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                      <Play size={10} className="text-white fill-white" />
                   </div>
                   <p className="text-white/60 text-[9px] font-black uppercase tracking-widest">START CLASS</p>
                </div>
              </div>
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/20">
                <span className="text-[10px] font-black text-white uppercase tracking-tighter shadow-sm">PREMIUM ⭐</span>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Latest Status Circles */}
      <section className="space-y-4">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">LATEST STATUS OF INSTITUTE</h3>
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {statuses.map((status, i) => (
            <motion.div
              key={status.id}
              whileTap={{ scale: 0.9 }}
              className="shrink-0 cursor-pointer"
              onClick={() => navigate('/status')}
            >
              <div className="w-20 h-20 rounded-full p-1 bg-gradient-to-tr from-orange-500 via-pink-500 to-yellow-500 shadow-lg">
                <div className="w-full h-full rounded-full border-4 border-white dark:border-slate-950 overflow-hidden">
                  <img src={status.url} className="w-full h-full object-cover" alt="" />
                </div>
              </div>
            </motion.div>
          ))}
          <motion.div
             whileTap={{ scale: 0.9 }}
             className="shrink-0 p-1 w-20 h-20 rounded-full border-2 border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 gap-1 cursor-pointer"
             onClick={() => navigate('/social')}
          >
             <MessageSquare size={16} />
             <span className="text-[10px] font-bold">FEEDS</span>
          </motion.div>
        </div>
      </section>

      {/* Official Contact Card */}
      <section className="pb-12">
        <Card className="bg-slate-900 text-white rounded-[3rem] p-8 relative overflow-hidden shadow-2xl">
          <div className="relative z-10 space-y-6">
             <div className="space-y-1">
                <h3 className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">OFFICIAL CONTACT INFO</h3>
                <h4 className="text-2xl font-bold">Contact Our Institute</h4>
             </div>
             
             <div className="space-y-4">
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                      <Phone size={24} className="text-blue-400" />
                   </div>
                   <div>
                      <p className="text-xs text-white/50 font-bold uppercase">Call Anytime</p>
                      <p className="text-lg font-bold">+91 8542075793</p>
                   </div>
                </div>
                <div className="flex items-center gap-4">
                   <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
                      <MapPin size={24} className="text-blue-400" />
                   </div>
                   <div>
                      <p className="text-xs text-white/50 font-bold uppercase">Address</p>
                      <p className="text-sm font-medium leading-snug">Front of Kakand Degree College, <br /> Noonkhar Road, Khukhundu, Deoria</p>
                   </div>
                </div>
             </div>

             <Button 
               className="w-full h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg shadow-xl shadow-blue-500/20"
               onClick={() => window.location.href = 'tel:8542075793'}
             >
               CALL US NOW
             </Button>
          </div>
          <div className="absolute right-[-40px] top-[-40px] w-64 h-64 bg-blue-600/10 rounded-full blur-3xl" />
        </Card>
      </section>
    </div>
  );
}
