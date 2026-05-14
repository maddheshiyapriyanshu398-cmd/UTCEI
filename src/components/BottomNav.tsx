import { NavLink } from 'react-router-dom';
import { Home, Play, MessageCircle, User, Zap, MessageSquareQuote } from 'lucide-react';
import { motion } from 'motion/react';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/videos', icon: Play, label: 'Videos' },
  { path: '/social', icon: MessageCircle, label: 'Social' },
  { path: '/status', icon: Zap, label: 'Status' },
  { path: '/ai-search', icon: MessageSquareQuote, label: 'AI Search' },
  { path: '/profile', icon: User, label: 'Profile' }
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200 dark:border-slate-800 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `
              flex flex-col items-center justify-center gap-1 group relative flex-1 py-1
              ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500 dark:text-slate-400'}
            `}
          >
            {({ isActive }) => (
              <>
                <div className={`p-1.5 rounded-xl transition-all duration-300 ${isActive ? 'bg-blue-50 dark:bg-blue-900/30' : 'group-hover:bg-slate-100 dark:group-hover:bg-slate-800'}`}>
                  <item.icon size={22} className={isActive ? 'stroke-[2.5px]' : 'stroke-[1.8px]'} />
                </div>
                <span className={`text-[10px] font-bold tracking-tight transition-opacity duration-200 ${isActive ? 'opacity-100' : 'opacity-0'}`}>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute -top-[1px] w-8 h-1 bg-blue-600 dark:bg-blue-400 rounded-full"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
