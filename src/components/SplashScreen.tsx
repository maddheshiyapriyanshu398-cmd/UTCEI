import { motion } from 'motion/react';

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 flex flex-col items-center justify-center z-[100]">
      <motion.div
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="bg-white p-6 rounded-3xl shadow-2xl mb-6"
      >
        <img 
          src="https://utcei.com/wp-content/uploads/2025/11/utcei_logo_main.png" 
          alt="UTCEI Logo" 
          className="w-24 h-24 object-contain"
          onError={(e) => {
            (e.target as HTMLImageElement).src = "https://placehold.co/200x200?text=UTCEI";
          }}
        />
      </motion.div>
      
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-white text-3xl font-bold tracking-tight mb-1">UTCEI</h1>
        <p className="text-white/80 text-sm font-medium">Empowering Technical Education</p>
      </motion.div>

      <motion.div 
        className="absolute bottom-12 flex gap-1"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
      >
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            className="w-2 h-2 bg-white rounded-full"
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
          />
        ))}
      </motion.div>
    </div>
  );
}
