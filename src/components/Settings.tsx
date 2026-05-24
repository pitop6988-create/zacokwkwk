import { useState } from 'react';
import { motion } from 'motion/react';
import { X, LogOut, Shield, Volume2, VolumeX } from 'lucide-react';
import { auth } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { GAME_CONSTANTS } from '../utils';

export default function Settings({ onClose, onAdmin }: { onClose: () => void, onAdmin: () => void }) {
  const { profile } = useAuth();
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [password, setPassword] = useState('');
  const [muted, setMuted] = useState(false);

  const handleAdminAuth = async () => {
    if (password === GAME_CONSTANTS.ADMIN_PASSWORD) {
      if (profile && !profile.isAdmin) {
        try {
          // Add to admins collection for rules validation
          const { setDoc, doc } = await import('firebase/firestore');
          const { db } = await import('../lib/firebase');
          await setDoc(doc(db, 'admins', profile.uid), { promotedAt: new Date().toISOString() });
          
          // Also update user profile flag
          const { updateDoc } = await import('firebase/firestore');
          await updateDoc(doc(db, 'users', profile.uid), { isAdmin: true });
        } catch (error) {
          console.error('Failed to promote to admin:', error);
        }
      }
      onAdmin();
    } else {
      alert('Wrong password');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed inset-0 z-50 bg-[#0a0a0a] flex flex-col p-6"
    >
      <div className="flex justify-between items-center mb-12">
        <h2 className="text-3xl font-black italic uppercase italic">Settings</h2>
        <button onClick={onClose} className="p-2 bg-white/10 rounded-full"><X /></button>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between p-6 bg-white/5 rounded-3xl border border-white/5">
          <div className="flex items-center gap-4">
             {muted ? <VolumeX className="text-white/40" /> : <Volume2 />}
             <span className="font-bold">Background Music</span>
          </div>
          <button 
            onClick={() => setMuted(!muted)}
            className={`w-14 h-8 rounded-full transition-all relative ${muted ? 'bg-white/10' : 'bg-white'}`}
          >
            <div className={`absolute top-1 w-6 h-6 rounded-full transition-all ${muted ? 'left-1 bg-white/20' : 'left-7 bg-black'}`} />
          </button>
        </div>

        <div className="p-6 bg-white/5 rounded-3xl border border-white/5 space-y-4">
           {isAdminMode ? (
             <div className="space-y-4">
               <input 
                 type="password"
                 placeholder="Admin Password"
                 className="w-full bg-black/40 border border-white/10 p-4 rounded-2xl text-white italic outline-none focus:border-white/40 transition-all"
                 value={password}
                 onChange={e => setPassword(e.target.value)}
                 autoFocus
               />
               <div className="flex gap-2">
                 <button onClick={() => setIsAdminMode(false)} className="flex-1 py-4 bg-white/5 rounded-2xl font-bold uppercase text-xs">Back</button>
                 <button onClick={handleAdminAuth} className="flex-[2] py-4 bg-white text-black rounded-2xl font-bold uppercase text-xs">Verify</button>
               </div>
             </div>
           ) : (
             <button 
               onClick={() => setIsAdminMode(true)}
               className="w-full flex items-center justify-between group"
             >
               <div className="flex items-center gap-4">
                 <Shield className="text-white/40 group-hover:text-white transition-colors" />
                 <span className="font-bold">Admin Panel</span>
               </div>
               <span className="text-[10px] uppercase font-bold text-white/20">Secret</span>
             </button>
           )}
        </div>

        <button 
          onClick={() => auth.signOut()}
          className="w-full p-6 bg-red-500/10 border border-red-500/20 rounded-3xl flex items-center justify-between group"
        >
          <div className="flex items-center gap-4 text-red-500">
            <LogOut />
            <span className="font-bold">Logout</span>
          </div>
          <span className="text-[10px] uppercase font-bold text-red-500/40">{profile?.displayName}</span>
        </button>
      </div>

      <div className="mt-auto text-center">
         <span className="text-[10px] uppercase tracking-widest text-white/20 font-black italic">Tap Creator v1.0.0</span>
      </div>
    </motion.div>
  );
}
