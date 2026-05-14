import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { Course, OperationType } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { 
  Plus, Video as VideoIcon, Trash2, LayoutDashboard, Zap, 
  BookOpen, FileText, BarChart3, Loader2, Image as ImageIcon,
  ChevronLeft, Users, MessageSquare, Settings, Bell, Bot
} from 'lucide-react';
import { toast } from 'sonner';
import { handleFirestoreError } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [courses, setCourses] = useState<Course[]>([]);
  const [videosCount, setVideosCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);
  const [statusesCount, setStatusesCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // Form States
  const [courseForm, setCourseForm] = useState({ title: '', description: '', thumbnail: '', thumbFile: null as File | null });
  const [videoForm, setVideoForm] = useState({ courseId: '', title: '', description: '', videoUrl: '', thumbnailUrl: '', file: null as File | null, thumbFile: null as File | null });
  const [statusForm, setStatusForm] = useState({ type: 'image' as 'image' | 'video', url: '', caption: '', file: null as File | null });
  const [noteForm, setNoteForm] = useState({ title: '', url: '', courseId: '', file: null as File | null });
  const [geminiKey, setGeminiKey] = useState(localStorage.getItem('user_gemini_key') || '');

  useEffect(() => {
    const q = query(collection(db, 'courses'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setCourses(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Course)));
    });

    // Counts (Simulated or actually fetched if needed, but snapshots are better for real-time)
    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (s) => setUsersCount(s.size));
    const unsubscribeStatuses = onSnapshot(collection(db, 'statuses'), (s) => setStatusesCount(s.size));
    
    // For videos, we might need a more complex query or just count across courses if small
    // For now, let's just use these two as dynamic examples
    
    return () => {
      unsubscribe();
      unsubscribeUsers();
      unsubscribeStatuses();
    };
  }, []);

  const handleFileUpload = async (file: File, path: string) => {
    const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
    await uploadBytes(storageRef, file);
    return await getDownloadURL(storageRef);
  };

  const addCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let finalThumbUrl = courseForm.thumbnail;
      if (courseForm.thumbFile) {
        toast.info("Uploading course thumbnail...");
        finalThumbUrl = await handleFileUpload(courseForm.thumbFile, 'course_thumbs');
      }

      await addDoc(collection(db, 'courses'), {
        title: courseForm.title,
        description: courseForm.description,
        thumbnail: finalThumbUrl,
        createdAt: serverTimestamp()
      });
      toast.success("Course added successfully!");
      setCourseForm({ title: '', description: '', thumbnail: '', thumbFile: null });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'courses');
    } finally {
      setLoading(false);
    }
  };

  const addVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoForm.courseId) return toast.error("Select a course first");
    setLoading(true);
    try {
      let finalVideoUrl = videoForm.videoUrl;
      let finalThumbUrl = videoForm.thumbnailUrl;
      
      if (videoForm.file) {
        toast.info("Uploading video file...");
        finalVideoUrl = await handleFileUpload(videoForm.file, 'videos');
      }

      if (videoForm.thumbFile) {
        toast.info("Uploading video thumbnail...");
        finalThumbUrl = await handleFileUpload(videoForm.thumbFile, 'video_thumbs');
      }

      await addDoc(collection(db, 'courses', videoForm.courseId, 'videos'), {
        title: videoForm.title,
        description: videoForm.description,
        videoUrl: finalVideoUrl,
        thumbnailUrl: finalThumbUrl,
        views: 0,
        createdAt: serverTimestamp()
      });
      toast.success("Video uploaded successfully!");
      setVideoForm({ ...videoForm, title: '', description: '', videoUrl: '', thumbnailUrl: '', file: null, thumbFile: null });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `courses/${videoForm.courseId}/videos`);
    } finally {
      setLoading(false);
    }
  };

  const addStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let finalUrl = statusForm.url;
      if (statusForm.file) {
        toast.info("Uploading status media...");
        finalUrl = await handleFileUpload(statusForm.file, 'statuses');
      }

      await addDoc(collection(db, 'statuses'), {
        type: statusForm.type,
        url: finalUrl,
        caption: statusForm.caption,
        createdAt: serverTimestamp()
      });
      toast.success("Status posted!");
      setStatusForm({ type: 'image', url: '', caption: '', file: null });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'statuses');
    } finally {
      setLoading(false);
    }
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      let finalUrl = noteForm.url;
      if (noteForm.file) {
        toast.info("Uploading PDF note...");
        finalUrl = await handleFileUpload(noteForm.file, 'notes');
      }

      if (!finalUrl) throw new Error("Please provide a URL or select a file");

      await addDoc(collection(db, 'notes'), {
        title: noteForm.title,
        url: finalUrl,
        courseId: noteForm.courseId || null,
        createdAt: serverTimestamp()
      });
      toast.success("Notes published successfully!");
      setNoteForm({ title: '', url: '', courseId: '', file: null });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'notes');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black pb-24">
      {/* Header with Stats */}
      <div className="bg-premium-gradient text-white p-6 md:p-8 rounded-b-[3rem] space-y-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        
        <div className="flex items-center gap-3 relative z-10">
          <Button variant="ghost" size="icon" className="text-white hover:bg-white/10 rounded-full" onClick={() => navigate(-1)}>
            <ChevronLeft size={24} />
          </Button>
          <h1 className="text-2xl font-black tracking-tight">Admin Console</h1>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
          {[
            { label: 'Courses', value: courses.length, icon: BookOpen, color: 'bg-pink-500' },
            { label: 'Students', value: usersCount, icon: Users, color: 'bg-emerald-500' },
            { label: 'Updates', value: statusesCount, icon: Zap, color: 'bg-orange-500' },
            { label: 'Storage', value: '2GB', icon: VideoIcon, color: 'bg-blue-500' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="bg-white dark:bg-slate-800 p-4 rounded-3xl space-y-2 shadow-xl"
            >
              <div className={`w-10 h-10 ${stat.color} rounded-xl flex items-center justify-center text-white shadow-lg`}>
                <stat.icon size={20} />
              </div>
              <div>
                <p className="text-2xl font-black text-slate-900 dark:text-white">{stat.value}</p>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <Button className="w-full h-14 rounded-2xl bg-slate-800 hover:bg-slate-700 text-white font-bold border border-slate-700 shadow-xl gap-2">
          <Settings size={18} /> Manage All Content
        </Button>
      </div>

      {/* Quick Actions Grid */}
      <div className="p-6 space-y-6">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest pl-2">QUICK ACTIONS</h3>
        
        <div className="grid grid-cols-2 gap-4">
          {[
            { label: 'Upload Video', icon: VideoIcon, color: 'text-blue-500', bg: 'bg-blue-50', tab: 'videos' },
            { label: 'Create Course', icon: BookOpen, color: 'text-emerald-500', bg: 'bg-emerald-50', tab: 'courses' },
            { label: 'Upload Notes', icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50', tab: 'notes' },
            { label: 'Post Status', icon: Zap, color: 'text-orange-500', bg: 'bg-orange-100', tab: 'status' },
            { label: 'Social Post', icon: MessageSquare, color: 'text-pink-500', bg: 'bg-pink-50', tab: 'analytics' },
            { label: 'Notification', icon: Bell, color: 'text-amber-500', bg: 'bg-amber-50', tab: 'analytics' },
            { label: 'AI Settings', icon: Bot, color: 'text-cyan-500', bg: 'bg-cyan-50', tab: 'ai_settings' },
          ].map((action, i) => (
            <motion.button
              key={action.label}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(action.tab)}
              className="bg-white dark:bg-slate-900 p-6 rounded-[2rem] shadow-sm flex flex-col items-center justify-center gap-3 border border-slate-100 dark:border-slate-800"
            >
              <div className={`w-14 h-14 ${action.bg} ${action.color} rounded-2xl flex items-center justify-center shadow-inner`}>
                <action.icon size={28} />
              </div>
              <p className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-tighter">{action.label}</p>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Forms Section (Conditional based on activeTab) */}
      <div className="px-6 pb-12">
        <AnimatePresence mode="wait">
          {activeTab === 'videos' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Card className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden">
                <CardHeader className="bg-blue-600 text-white p-6">
                  <CardTitle className="flex items-center gap-2"><VideoIcon /> Upload Class</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                   {/* ... form content same as before but styled ... */}
                   <form onSubmit={addVideo} className="space-y-4">
                      <select 
                        className="w-full h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none px-4 text-sm"
                        value={videoForm.courseId}
                        onChange={e => setVideoForm({...videoForm, courseId: e.target.value})}
                      >
                        <option value="">Select Course</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                      </select>
                      <Input placeholder="Title" value={videoForm.title} onChange={e => setVideoForm({...videoForm, title: e.target.value})} className="rounded-xl" />
                      <Textarea placeholder="Description" value={videoForm.description} onChange={e => setVideoForm({...videoForm, description: e.target.value})} className="rounded-xl" />
                      <Input placeholder="YouTube URL (Optional if uploading file)" value={videoForm.videoUrl} onChange={e => setVideoForm({...videoForm, videoUrl: e.target.value})} className="rounded-xl" />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">VIDEO FILE</label>
                          <Input 
                            type="file" 
                            accept="video/*" 
                            onChange={e => setVideoForm({...videoForm, file: e.target.files?.[0] || null})}
                            className="rounded-xl border-dashed border-2 cursor-pointer pt-2 h-14"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">THUMBNAIL</label>
                          <Input 
                            type="file" 
                            accept="image/*" 
                            onChange={e => setVideoForm({...videoForm, thumbFile: e.target.files?.[0] || null})}
                            className="rounded-xl border-dashed border-2 cursor-pointer pt-2 h-14"
                          />
                        </div>
                      </div>

                      <Button className="w-full h-14 bg-blue-600 rounded-2xl font-black text-lg shadow-xl" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin mr-2" /> : "PUBLISH VIDEO"}
                      </Button>
                   </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'notes' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Card className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden">
                <CardHeader className="bg-indigo-600 text-white p-6">
                  <CardTitle className="flex items-center gap-2"><FileText /> Upload Note (PDF)</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                   <form onSubmit={addNote} className="space-y-4">
                      <select 
                        className="w-full h-12 rounded-xl bg-slate-50 dark:bg-slate-800 border-none px-4 text-sm"
                        value={noteForm.courseId}
                        onChange={e => setNoteForm({...noteForm, courseId: e.target.value})}
                      >
                        <option value="">Select Course (Optional)</option>
                        {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                      </select>
                      <Input placeholder="Note Name" value={noteForm.title} onChange={e => setNoteForm({...noteForm, title: e.target.value})} className="rounded-xl" />
                      <Input placeholder="PDF URL (Optional if uploading file)" value={noteForm.url} onChange={e => setNoteForm({...noteForm, url: e.target.value})} className="rounded-xl" />
                      
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400">OR UPLOAD FROM GALLERY</label>
                        <Input 
                          type="file" 
                          accept=".pdf,.doc,.docx" 
                          onChange={e => setNoteForm({...noteForm, file: e.target.files?.[0] || null})}
                          className="rounded-xl border-dashed border-2 cursor-pointer pt-2"
                        />
                      </div>

                      <Button className="w-full h-12 bg-indigo-600 rounded-xl font-bold" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin mr-2" /> : "Publish Note"}
                      </Button>
                   </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'status' && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              <Card className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden">
                <CardHeader className="bg-orange-500 text-white p-6">
                  <CardTitle className="flex items-center gap-2"><Zap /> Post Status</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                   <form onSubmit={addStatus} className="space-y-4">
                      <div className="flex gap-2">
                        <Button 
                          type="button" 
                          variant={statusForm.type === 'image' ? 'default' : 'outline'}
                          onClick={() => setStatusForm({...statusForm, type: 'image'})}
                          className="flex-1 rounded-xl font-bold"
                        >Image</Button>
                        <Button 
                          type="button" 
                          variant={statusForm.type === 'video' ? 'default' : 'outline'}
                          onClick={() => setStatusForm({...statusForm, type: 'video'})}
                          className="flex-1 rounded-xl font-bold"
                        >Video</Button>
                      </div>
                      <Input placeholder="Media URL (Optional)" value={statusForm.url} onChange={e => setStatusForm({...statusForm, url: e.target.value})} className="rounded-xl" />
                      <Input 
                        type="file" 
                        accept={statusForm.type === 'image' ? 'image/*' : 'video/*'} 
                        onChange={e => setStatusForm({...statusForm, file: e.target.files?.[0] || null})}
                        className="rounded-xl"
                      />
                      <Textarea placeholder="Caption" value={statusForm.caption} onChange={e => setStatusForm({...statusForm, caption: e.target.value})} className="rounded-xl" />
                      <Button className="w-full h-12 bg-orange-500 rounded-xl font-bold border-none" disabled={loading}>
                        {loading ? <Loader2 className="animate-spin mr-2" /> : "Post Status"}
                      </Button>
                   </form>
                </CardContent>
              </Card>
            </motion.div>
          )}

          {activeTab === 'courses' && (
             <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Card className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden">
                    <CardHeader className="bg-emerald-600 text-white p-6">
                        <CardTitle className="flex items-center gap-2"><BookOpen /> New Course</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6">
                        <form onSubmit={addCourse} className="space-y-4">
                            <Input placeholder="Course Name" value={courseForm.title} onChange={e => setCourseForm({...courseForm, title: e.target.value})} className="rounded-xl" />
                            <Textarea placeholder="Course Summary" value={courseForm.description} onChange={e => setCourseForm({...courseForm, description: e.target.value})} className="rounded-xl" />
                            <Input placeholder="Thumbnail URL (Optional)" value={courseForm.thumbnail} onChange={e => setCourseForm({...courseForm, thumbnail: e.target.value})} className="rounded-xl" />
                            
                            <div className="space-y-2">
                              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">OR UPLOAD FROM GALLERY</label>
                              <Input 
                                type="file" 
                                accept="image/*" 
                                onChange={e => setCourseForm({...courseForm, thumbFile: e.target.files?.[0] || null})}
                                className="rounded-2xl border-dashed border-2 cursor-pointer pt-2"
                              />
                            </div>

                            <Button className="w-full h-14 bg-emerald-600 rounded-2xl font-black text-lg shadow-xl" disabled={loading}>
                                {loading ? <Loader2 className="animate-spin mr-2" /> : "CREATE COURSE"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
             </motion.div>
          )}

          {activeTab === 'ai_settings' && (
             <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
                <Card className="rounded-[2.5rem] border-none shadow-2xl overflow-hidden">
                    <CardHeader className="bg-cyan-600 text-white p-6">
                        <CardTitle className="flex items-center gap-2"><Bot /> AI System Settings</CardTitle>
                    </CardHeader>
                    <CardContent className="p-6 space-y-6">
                        <div className="space-y-2">
                           <label className="text-xs font-black text-slate-400 uppercase tracking-widest">GEMINI API KEY</label>
                           <Input 
                            type="password"
                            placeholder="Enter your Gemini API Key" 
                            value={geminiKey} 
                            onChange={e => {
                                setGeminiKey(e.target.value);
                                localStorage.setItem('user_gemini_key', e.target.value);
                            }} 
                            className="rounded-xl" 
                           />
                           <p className="text-[10px] text-slate-500 font-medium">This key is stored locally in your browser and used for AI features.</p>
                        </div>

                        <div className="p-4 bg-cyan-50 dark:bg-cyan-900/30 rounded-2xl border border-cyan-100 dark:border-cyan-800">
                          <h4 className="text-sm font-black text-cyan-800 dark:text-cyan-200 flex items-center gap-2 mb-1">
                            <Zap size={14} /> AI Powered Features
                          </h4>
                          <ul className="text-xs text-cyan-700 dark:text-cyan-300 space-y-1 list-disc pl-4 font-medium">
                            <li>Auto-generate course descriptions</li>
                            <li>Summarize video lectures for students</li>
                            <li>Personalized study plans</li>
                          </ul>
                        </div>

                        <Button 
                          onClick={() => {
                            localStorage.setItem('user_gemini_key', geminiKey);
                            toast.success("Settings saved successfully!");
                          }}
                          className="w-full h-14 bg-cyan-600 rounded-2xl font-black text-lg shadow-xl"
                        >
                          SAVE CONFIGURATION
                        </Button>
                    </CardContent>
                </Card>
             </motion.div>
          )}
          
          {/* Add more tabs for notes and status as needed, keeping them simple */}
        </AnimatePresence>
      </div>
    </div>
  );
}
