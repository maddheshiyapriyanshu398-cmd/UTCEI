import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, onSnapshot, query, orderBy, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Course, Video, OperationType } from '../types';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';
import ReactPlayer from 'react-player';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { 
  ArrowLeft, Play, MoreVertical, Trash2, Maximize2, 
  ChevronRight, Info, FileText, Share2 
} from 'lucide-react';
import { toast } from 'sonner';
import { handleFirestoreError } from '../lib/utils';
import { 
    DropdownMenu, DropdownMenuContent, DropdownMenuItem, 
    DropdownMenuTrigger 
} from '../components/ui/dropdown-menu';

export default function CourseDetails() {
  const { courseId } = useParams();
  const [course, setCourse] = useState<Course | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [loading, setLoading] = useState(true);
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!courseId) return;

    const fetchCourse = async () => {
      const docSnap = await getDoc(doc(db, 'courses', courseId));
      if (docSnap.exists()) {
        setCourse({ id: docSnap.id, ...docSnap.data() } as Course);
      }
    };

    const videosQuery = query(collection(db, 'courses', courseId, 'videos'), orderBy('createdAt', 'asc'));
    const unsubscribe = onSnapshot(videosQuery, (snapshot) => {
      const videoList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Video));
      setVideos(videoList);
      if (videoList.length > 0 && !activeVideo) {
        setActiveVideo(videoList[0]);
      }
      setLoading(false);
    });

    fetchCourse();
    return () => unsubscribe();
  }, [courseId]);

  const handleDeleteVideo = async (videoId: string) => {
    if (!window.confirm("Are you sure you want to delete this video?")) return;
    try {
      await deleteDoc(doc(db, 'courses', courseId!, 'videos', videoId));
      toast.success("Video deleted successfully");
      if (activeVideo?.id === videoId) {
        setActiveVideo(videos.find(v => v.id !== videoId) || null);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `courses/${courseId}/videos/${videoId}`);
    }
  };

  const shareContent = () => {
    if (activeVideo) {
        navigator.share?.({
            title: activeVideo.title,
            text: activeVideo.description,
            url: window.location.href
        }).catch(() => toast.error("Sharing failed"));
    }
  };

  if (loading) return <div className="p-4 space-y-4">
    <div className="aspect-video bg-slate-200 dark:bg-slate-800 rounded-3xl animate-pulse" />
    <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-xl w-2/3 animate-pulse" />
    <div className="h-20 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
  </div>;

  return (
    <div className="flex flex-col gap-4">
      {/* Video Player Section */}
      <section className="bg-black relative aspect-video group shadow-2xl">
        {activeVideo ? (
          <div className="w-full h-full relative">
            <ReactPlayer
              {...({
                url: activeVideo.videoUrl,
                width: "100%",
                height: "100%",
                controls: true,
                playing: false,
                config: {
                  youtube: {
                    origin: window.location.origin,
                    rel: 0
                  }
                }
              } as any)}
            />
            {/* Custom Overlay to partially obfuscate YouTube logo/branding */}
            <div className="absolute top-0 right-0 p-4 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="secondary" size="icon" className="rounded-full bg-black/40 backdrop-blur-md border-none text-white">
                    <Maximize2 size={18} />
                </Button>
            </div>
          </div>
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-slate-900">
            <p className="text-white font-medium">Select a video to start learning</p>
          </div>
        )}
        <Button 
            variant="ghost" 
            size="icon" 
            className="absolute top-4 left-4 rounded-full bg-white/20 hover:bg-white/40 backdrop-blur-md text-white border-none"
            onClick={() => navigate('/videos')}
        >
            <ArrowLeft size={18} />
        </Button>
      </section>

      {/* Info Section */}
      <div className="px-4 pb-20 space-y-6">
        <div className="space-y-4">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-extrabold dark:text-white leading-tight">{activeVideo?.title || course?.title}</h1>
              <div className="flex items-center gap-3 mt-2 text-slate-500 dark:text-slate-400 text-xs font-bold uppercase tracking-wider">
                 <span className="flex items-center gap-1"><Play size={12} fill="currentColor" /> {videos.length} Lectures</span>
                 <span className="flex items-center gap-1"><FileText size={12} /> Notes Included</span>
              </div>
            </div>
            <Button variant="outline" size="icon" className="rounded-full border-slate-200 dark:border-slate-800" onClick={shareContent}>
                <Share2 size={18} />
            </Button>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 p-4 rounded-[2rem] shadow-sm">
            <h4 className="text-xs font-bold uppercase text-blue-600 dark:text-blue-400 mb-2 flex items-center gap-1">
                <Info size={12} /> About this lesson
            </h4>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {activeVideo?.description || course?.description}
            </p>
          </div>
        </div>

        {/* Playlist Section */}
        <section className="space-y-4">
          <h3 className="text-lg font-bold flex items-center gap-2">
            Course Content <ChevronRight size={18} className="text-slate-400" />
          </h3>
          <div className="space-y-3">
            {videos.map((video, index) => (
              <motion.div
                key={video.id}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card 
                  className={`
                    cursor-pointer transition-all duration-300 border-none shadow-sm rounded-3xl overflow-hidden
                    ${activeVideo?.id === video.id 
                      ? 'bg-blue-600 text-white shadow-blue-500/20 card-active' 
                      : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800'}
                  `}
                  onClick={() => {
                    setActiveVideo(video);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <CardContent className="p-3 flex items-center gap-3">
                    <div className="relative w-20 h-20 flex-shrink-0 rounded-2xl overflow-hidden shadow-inner">
                      <img 
                        src={video.thumbnailUrl || `https://placehold.co/200x200?text=${index + 1}`} 
                        alt={video.title} 
                        className="w-full h-full object-cover" 
                      />
                      {activeVideo?.id === video.id ? (
                        <div className="absolute inset-0 bg-blue-600/40 flex items-center justify-center">
                            <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/10 group-hover:bg-black/0">
                            <Play size={20} fill="white" stroke="white" className="drop-shadow-lg" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="text-[10px] uppercase font-bold opacity-70 mb-0.5">Lesson {index + 1}</div>
                      <h4 className={`text-sm font-bold line-clamp-1 ${activeVideo?.id === video.id ? 'text-white' : 'dark:text-white'}`}>
                        {video.title}
                      </h4>
                      <p className={`text-[10px] line-clamp-1 mt-1 opacity-70 ${activeVideo?.id === video.id ? 'text-white' : 'text-slate-500'}`}>
                        {video.description}
                      </p>
                    </div>
                    {isAdmin && (
                      <DropdownMenu>
                        <DropdownMenuTrigger onClick={(e) => e.stopPropagation()}>
                          <Button variant="ghost" size="icon" className="rounded-full">
                            <MoreVertical size={18} />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-2xl">
                          <DropdownMenuItem className="text-red-600 focus:text-red-700 font-bold" onClick={() => handleDeleteVideo(video.id)}>
                            <Trash2 size={16} className="mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
