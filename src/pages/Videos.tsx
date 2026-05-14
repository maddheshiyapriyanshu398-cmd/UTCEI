import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Course } from '../types';
import { motion } from 'motion/react';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Search, SlidersHorizontal, BookOpen, PlayCircle, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Videos() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredCourses = courses.filter(course => 
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    course.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold dark:text-white">Learn Skills</h2>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-12 rounded-2xl bg-white dark:bg-slate-900 border-none shadow-sm"
            />
          </div>
          <Button variant="outline" size="icon" className="h-12 w-12 rounded-2xl border-none bg-white dark:bg-slate-900 shadow-sm">
            <SlidersHorizontal size={20} />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {loading ? (
             Array.from({length: 4}).map((_, i) => (
                <div key={i} className="h-40 bg-slate-200 dark:bg-slate-800 rounded-[2rem] animate-pulse" />
             ))
        ) : filteredCourses.length > 0 ? (
          filteredCourses.map((course, i) => (
            <motion.div
              key={course.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => navigate(`/course/${course.id}`)}
              className="group cursor-pointer"
            >
              <Card className="overflow-hidden border-none shadow-md bg-white dark:bg-slate-900 rounded-[2.5rem] flex flex-col md:flex-row h-full">
                <div className="md:w-1/3 aspect-video md:aspect-auto relative overflow-hidden">
                  <img
                    src={course.thumbnail}
                    alt={course.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = `https://placehold.co/600x400?text=${encodeURIComponent(course.title)}`;
                    }}
                  />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                </div>
                <CardContent className="p-6 md:w-2/3 flex flex-col">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="flex items-center gap-1 text-[10px] font-bold text-blue-600 bg-blue-50 dark:bg-blue-900/40 px-2 py-1 rounded-full uppercase">
                       <BookOpen size={12} /> Course
                    </span>
                    <span className="flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 dark:bg-orange-900/40 px-2 py-1 rounded-full uppercase">
                       <PlayCircle size={12} /> Video
                    </span>
                  </div>
                  <h3 className="text-xl font-bold group-hover:text-blue-600 transition-colors mb-2 dark:text-white">{course.title}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-2">{course.description}</p>
                  
                  <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-slate-400 text-xs font-semibold">
                      <Clock size={14} /> Recently updated
                    </div>
                    <Button variant="ghost" className="text-blue-600 font-bold p-0 group-hover:translate-x-1 transition-transform">
                      Continue <span className="ml-1">→</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <div className="text-center py-20 space-y-4">
             <div className="w-20 h-20 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto">
                <Search size={40} className="text-slate-300" />
             </div>
             <div>
                <h3 className="font-bold text-xl dark:text-white">No courses found</h3>
                <p className="text-slate-500 text-sm">Try searching for something else</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
