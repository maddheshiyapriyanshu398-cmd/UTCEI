import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { auth, storage, db } from '../lib/firebase';
import { signOut, updateProfile } from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, updateDoc } from 'firebase/firestore';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Switch } from '../components/ui/switch';
import { motion } from 'motion/react';
import { 
  LogOut, Camera, Shield, User as UserIcon, 
  ChevronRight, ArrowRight, Settings, Smartphone,
  Bell, Video, Phone, MapPin, Laptop, Info
} from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
  const { profile, isAdmin, user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Logged out successfully");
      navigate('/login');
    } catch (error) {
      toast.error("Logout failed");
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setUploading(true);
    try {
      const storageRef = ref(storage, `profiles/${user.uid}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      await updateProfile(user, { photoURL: url });
      await updateDoc(doc(db, 'users', user.uid), { photoURL: url });
      
      toast.success("Profile photo updated!");
      window.location.reload();
    } catch (error) {
      toast.error("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-black min-h-screen pb-24">
      {/* Profile Header Block */}
      <div className="relative bg-premium-gradient p-10 pt-16 rounded-b-[4rem] shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary/20 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="flex flex-col items-center relative z-10">
          <div className="relative mb-6">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-28 h-28 rounded-full bg-white/20 p-1.5 backdrop-blur-md shadow-2xl border-2 border-white/30"
            >
              <div className="w-full h-full rounded-full bg-slate-100 flex items-center justify-center overflow-hidden">
                {profile?.photoURL ? (
                  <img src={profile.photoURL} alt="" className="w-full h-full object-cover" />
                ) : (
                  <UserIcon size={40} className="text-slate-400" />
                )}
              </div>
            </motion.div>
            <label className="absolute bottom-0 right-0 p-3 bg-white text-blue-600 rounded-full cursor-pointer shadow-2xl border-4 border-blue-600 transition-transform hover:scale-110 active:scale-90">
              <Camera size={18} />
              <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
            </label>
          </div>
          
          <h2 className="text-3xl font-black text-white mb-1 tracking-tighter leading-none">{profile?.displayName || 'Student'}</h2>
          <p className="text-white/70 text-xs font-bold uppercase tracking-widest">{profile?.email}</p>
          
          {isAdmin && (
            <div className="mt-4 bg-white/20 backdrop-blur-md px-5 py-2 rounded-full flex items-center gap-2 border border-white/20 shadow-lg">
              <Shield size={14} className="text-white fill-white/20" />
              <span className="text-[10px] font-black text-white uppercase tracking-[0.2em]">ADMIN COMMAND</span>
            </div>
          )}
        </div>
      </div>

      {/* Profile Menu List */}
      <div className="p-4 py-6 space-y-6 max-w-2xl mx-auto">
        <Card className="border-none shadow-sm rounded-[2rem] overflow-hidden bg-white dark:bg-slate-900">
          <CardContent className="p-0 divide-y divide-slate-100 dark:divide-slate-800">
            {/* Dark Mode */}
            <div className="flex items-center justify-between p-4 px-6">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-orange-50 dark:bg-orange-950/30 text-orange-600 rounded-xl flex items-center justify-center">
                  <Smartphone size={20} />
                </div>
                <p className="font-bold text-slate-800 dark:text-white">Dark Mode</p>
              </div>
              <Switch />
            </div>

            {/* Admin Dashboard */}
            {isAdmin && (
              <button 
                onClick={() => navigate('/admin')}
                className="w-full flex items-center justify-between p-4 px-6 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/30 text-blue-600 rounded-xl flex items-center justify-center">
                    <Shield size={20} />
                  </div>
                  <p className="font-bold text-slate-800 dark:text-white">Admin Dashboard</p>
                </div>
                <ChevronRight size={20} className="text-slate-300" />
              </button>
            )}

            {/* Notifications */}
            <button className="w-full flex items-center justify-between p-4 px-6 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-pink-50 dark:bg-pink-950/30 text-pink-600 rounded-xl flex items-center justify-center">
                  <Bell size={20} />
                </div>
                <p className="font-bold text-slate-800 dark:text-white">Notifications</p>
              </div>
              <ChevronRight size={20} className="text-slate-300" />
            </button>

            {/* Saved Videos */}
            <button className="w-full flex items-center justify-between p-4 px-6 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 rounded-xl flex items-center justify-center">
                  <Video size={20} />
                </div>
                <p className="font-bold text-slate-800 dark:text-white">Saved Videos</p>
              </div>
              <ChevronRight size={20} className="text-slate-300" />
            </button>

            {/* Contact */}
            <button 
              className="w-full flex items-center justify-between p-4 px-6 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              onClick={() => window.location.href = 'tel:8542075793'}
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-50 dark:bg-blue-950/30 text-blue-600 rounded-xl flex items-center justify-center">
                  <Phone size={20} />
                </div>
                <p className="font-bold text-slate-800 dark:text-white">Contact Institute</p>
              </div>
              <span className="text-sm font-bold text-blue-600">8542075793</span>
            </button>
          </CardContent>
        </Card>

        {/* Institute Info Card */}
        <div className="space-y-4">
          <h3 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest pl-2">INSTITUTE INFO</h3>
          <Card className="border-none shadow-sm rounded-[2rem] bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
            <CardContent className="p-6 space-y-4">
              <div>
                <h4 className="font-bold text-slate-900 dark:text-white">Uma Technical & Computer Educational Institute</h4>
                <p className="text-xs text-slate-500 font-medium mt-1">
                  Director: Priyesh Kumar Shrivastava <br />
                  Front of Kakand Degree College, Noonkhar Road, Khukhundu, Deoria, UP
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                <div className="p-2 bg-slate-100 dark:bg-slate-800 text-slate-600 rounded-lg">
                  <Phone size={16} />
                </div>
                <span className="text-sm font-bold text-blue-600 hover:underline cursor-pointer" onClick={() => window.location.href = 'tel:8542075793'}>8542075793</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Logout Button */}
        <Button 
          variant="outline" 
          className="w-full h-14 rounded-2xl border-red-200 text-red-600 font-bold hover:bg-red-50 hover:text-red-700 transition-all gap-2"
          onClick={handleLogout}
        >
          <LogOut size={18} /> Logout
        </Button>
      </div>
    </div>
  );
}
