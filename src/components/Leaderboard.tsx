import { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile } from '../types';
import { motion } from 'motion/react';
import { X, Trophy, Medal } from 'lucide-react';

export default function Leaderboard({ onClose }: { onClose: () => void }) {
  const [topUsers, setTopUsers] = useState<UserProfile[]>([]);

  useEffect(() => {
    const fetchTop = async () => {
      const q = query(collection(db, 'users'), orderBy('coins', 'desc'), limit(10));
      const snapshot = await getDocs(q);
      setTopUsers(snapshot.docs.map(doc => doc.data() as UserProfile));
    };
    fetchTop();
  }, []);

  return (
    <motion.div 
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      className="fixed inset-0 z-50 bg-[#0a0a0a] flex flex-col p-6"
    >
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <Trophy className="text-yellow-400" size={32} />
          <h2 className="text-3xl font-black italic uppercase">Top Creators</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-white/10 rounded-full"><X /></button>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto">
        {topUsers.map((user, index) => (
          <div 
            key={user.uid}
            className={`flex items-center justify-between p-4 rounded-3xl border ${index === 0 ? 'bg-yellow-400/10 border-yellow-400/20' : 'bg-white/5 border-white/5'}`}
          >
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 flex items-center justify-center font-black text-xl italic text-white/40">
                {index < 3 ? <Medal className={index === 0 ? 'text-yellow-400' : index === 1 ? 'text-gray-400' : 'text-orange-400'} /> : index + 1}
              </div>
              <div className="flex flex-col">
                <span className="font-bold">{user.displayName}</span>
                <span className="text-[10px] text-white/40 uppercase tracking-widest">Level {user.level}</span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="font-black text-lg">{user.coins.toLocaleString()}</span>
              <span className="text-[10px] text-white/40 uppercase">Coins</span>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
