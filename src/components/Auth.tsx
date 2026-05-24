import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { motion } from 'motion/react';
import { LogIn } from 'lucide-react';

export default function Auth() {
  const login = () => {
    const provider = new GoogleAuthProvider();
    signInWithPopup(auth, provider).catch(console.error);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-[#151515] border border-white/10 rounded-3xl p-8 text-center space-y-8"
      >
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white tracking-tighter uppercase italic">Tap Creator</h1>
          <p className="text-white/60">Tap to earn, level up, and customize your world.</p>
        </div>

        <button 
          onClick={login}
          className="w-full flex items-center justify-center gap-3 bg-white text-black py-4 rounded-2xl font-bold hover:bg-white/90 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.1)]"
        >
          <LogIn size={20} />
          Login with Google
        </button>

        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-24 bg-white/5 rounded-xl border border-white/5" />
          ))}
        </div>
      </motion.div>
    </div>
  );
}
