import { useState } from 'react';
import { signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent } from '../components/ui/card';
import { motion } from 'motion/react';
import { LogIn, Mail, Lock, Chrome, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      toast.success("Welcome back to UTCEI!");
      navigate('/');
    } catch (error: any) {
      toast.error("Invalid Login Details");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      toast.success("Welcome to UTCEI!");
      navigate('/');
    } catch (error) {
      toast.error("Google login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col relative overflow-hidden">
      {/* Dynamic Background Accents */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] left-[-10%] w-[400px] h-[400px] bg-secondary/10 rounded-full blur-[100px]" />

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Top Branding Section */}
        <div className="shrink-0 pt-16 pb-8 px-8 flex flex-col items-center text-center space-y-6">
           <motion.div 
             initial={{ scale: 0.8, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             className="w-24 h-24 rounded-[2rem] bg-white dark:bg-slate-900 shadow-2xl p-3 border border-slate-100 dark:border-slate-800"
           >
              <img 
                src="https://utcei.com/wp-content/uploads/2025/10/top_header_utcei_main.jpeg" 
                className="w-full h-full object-contain" 
                alt="UTCEI Logo" 
              />
           </motion.div>
           <div className="space-y-1">
             <h2 className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">Welcome Back!</h2>
             <p className="text-slate-400 font-bold text-[10px] uppercase tracking-[0.2em]">UMA TECHNICAL & COMPUTER INSTITUTE</p>
           </div>
        </div>

        {/* Login Form Section */}
        <div className="flex-1 px-6 pb-12 flex items-start justify-center">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="w-full max-w-sm bg-white/70 dark:bg-slate-900/70 glass-effect p-8 rounded-[3rem] shadow-2xl space-y-8"
          >
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-3">
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <Input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-12 h-14 rounded-2xl bg-white/50 border-none shadow-sm focus:ring-2 focus:ring-primary/20"
                    required
                  />
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                  <Input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-12 h-14 rounded-2xl bg-white/50 border-none shadow-sm focus:ring-2 focus:ring-primary/20"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-14 rounded-2xl bg-primary text-white font-black text-lg shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95"
                disabled={loading}
              >
                {loading ? <Loader2 className="animate-spin" /> : "LOGIN"}
              </Button>
            </form>

            <div className="flex items-center gap-4 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <div className="h-[1px] flex-1 bg-slate-200 dark:bg-slate-800" />
              OR CONTINUE WITH
              <div className="h-[1px] flex-1 bg-slate-200 dark:bg-slate-800" />
            </div>

            <Button 
              size="lg" 
              className="w-full h-14 rounded-2xl bg-white dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-100 dark:border-slate-800 shadow-xl gap-4 hover:bg-slate-50 transition-all font-black"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              <img src="https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_%22G%22_logo.svg" className="w-5 h-5" alt="G" />
              GOOGLE SIGN IN
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
