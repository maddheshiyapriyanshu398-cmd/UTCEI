import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Toaster } from './components/ui/sonner';
import { motion, AnimatePresence } from 'motion/react';

// Pages
import Login from './pages/Login';
import Home from './pages/Home';
import Videos from './pages/Videos';
import Social from './pages/Social';
import Profile from './pages/Profile';
import Status from './pages/Status';
import AISearch from './pages/AISearch';
import AdminDashboard from './pages/AdminDashboard';
import CourseDetails from './pages/CourseDetails';
import Notes from './pages/Notes';

// Components
import BottomNav from './components/BottomNav';
import Header from './components/Header';
import SplashScreen from './components/SplashScreen';
import { useIsOnline } from './hooks/useIsOnline';
import { WifiOff } from 'lucide-react';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <SplashScreen />;
  return user ? <>{children}</> : <Navigate to="/login" />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <SplashScreen />;
  return isAdmin ? <>{children}</> : <Navigate to="/" />;
}

function Layout({ children }: { children: React.ReactNode }) {
  const isOnline = useIsOnline();
  const location = useLocation();
  const isAuthPage = location.pathname === '/login';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col pb-20">
      {!isAuthPage && <Header />}
      
      {!isOnline && (
        <div className="bg-red-500 text-white text-center py-1 flex items-center justify-center gap-2 text-xs font-medium">
          <WifiOff size={14} /> Offline Mode
        </div>
      )}

      <main className="flex-1 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {!isAuthPage && <BottomNav />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<PrivateRoute><Layout><Home /></Layout></PrivateRoute>} />
          <Route path="/videos" element={<PrivateRoute><Layout><Videos /></Layout></PrivateRoute>} />
          <Route path="/course/:courseId" element={<PrivateRoute><Layout><CourseDetails /></Layout></PrivateRoute>} />
          <Route path="/social" element={<PrivateRoute><Layout><Social /></Layout></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Layout><Profile /></Layout></PrivateRoute>} />
          <Route path="/status" element={<PrivateRoute><Layout><Status /></Layout></PrivateRoute>} />
          <Route path="/ai-search" element={<PrivateRoute><Layout><AISearch /></Layout></PrivateRoute>} />
          <Route path="/notes" element={<PrivateRoute><Layout><Notes /></Layout></PrivateRoute>} />
          <Route path="/admin/*" element={<AdminRoute><Layout><AdminDashboard /></Layout></AdminRoute>} />
        </Routes>
      </Router>
      <Toaster position="top-center" />
    </AuthProvider>
  );
}
