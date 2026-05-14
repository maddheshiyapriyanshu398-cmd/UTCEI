import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { EducationalNote } from '../types';
import { motion } from 'motion/react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { FileText, Download, Search, FileDown } from 'lucide-react';
import { Input } from '../components/ui/input';
import { formatDate } from '../lib/utils';

export default function Notes() {
  const [notes, setNotes] = useState<EducationalNote[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setNotes(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as EducationalNote)));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-4 space-y-6">
      <div className="space-y-4">
        <h2 className="text-2xl font-bold dark:text-white">Study Materials</h2>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <Input
            placeholder="Search for notes, PDFs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-14 rounded-2xl bg-white dark:bg-slate-900 border-none shadow-sm"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {loading ? (
             Array.from({length: 4}).map((_, i) => (
                <div key={i} className="h-24 bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
             ))
        ) : filteredNotes.length > 0 ? (
          filteredNotes.map((note, i) => (
            <motion.div
              key={note.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="border-none shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900 group">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="w-14 h-14 bg-red-50 dark:bg-red-950/30 text-red-600 rounded-2xl flex items-center justify-center shrink-0">
                    <FileText size={28} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-slate-900 dark:text-white truncate">{note.title}</h3>
                    <p className="text-xs text-slate-500 font-medium mt-1">PDF Document • {formatDate(note.createdAt)}</p>
                  </div>
                  <Button 
                    size="icon" 
                    className="rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 hover:bg-red-600 hover:text-white transition-all"
                    onClick={() => window.open(note.url, '_blank')}
                  >
                    <Download size={18} />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))
        ) : (
          <div className="col-span-full py-20 text-center space-y-6">
             <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto">
                <FileDown size={40} className="text-slate-300" />
             </div>
             <div>
                <h3 className="font-bold text-xl dark:text-white">No materials found</h3>
                <p className="text-slate-500 text-sm">Check back later for update</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}
