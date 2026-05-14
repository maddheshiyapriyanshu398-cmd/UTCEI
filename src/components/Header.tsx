import { useAuth } from '../context/AuthContext';
import { useDarkMode } from '../hooks/useDarkMode';
import { Moon, Sun, Bell, User } from 'lucide-react';
import { Button } from './ui/button';
import { useNavigate } from 'react-router-dom';

export default function Header() {
  const { profile, isAdmin } = useAuth();
  const { isDark, toggle } = useDarkMode();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-2">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
          <img 
            src="https://utcei.com/wp-content/uploads/2025/11/utcei_logo_main.png" 
            alt="Logo" 
            className="w-10 h-10 object-contain"
            onError={(e) => {
                (e.target as HTMLImageElement).src = "https://placehold.co/100x100?text=U";
            }}
          />
          <div>
            <h1 className="font-bold text-lg leading-none text-blue-600 dark:text-blue-400">UTCEI</h1>
            {isAdmin && <span className="text-[10px] bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-200 px-1.5 py-0.5 rounded-full font-bold">ADMIN</span>}
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" onClick={toggle} className="rounded-full">
            {isDark ? <Sun size={20} /> : <Moon size={20} />}
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full relative">
            <Bell size={20} />
            <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-slate-900"></span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full overflow-hidden p-0 ml-1"
            onClick={() => navigate('/profile')}
          >
            {profile?.photoURL ? (
              <img src={profile.photoURL} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User size={24} className="text-slate-500" />
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
