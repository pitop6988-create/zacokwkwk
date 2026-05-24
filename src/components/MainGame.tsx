import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coins, Zap, Trophy, Settings as SettingsIcon, ShoppingBag } from 'lucide-react';
import { doc, updateDoc, increment, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { GAME_CONSTANTS, calculateLevel, handleFirestoreError } from '../utils';
import { OperationType } from '../types';

interface FloatingText {
  id: number;
  x: number;
  y: number;
  value: number;
}

export default function MainGame({ setView }: { setView: (v: string) => void }) {
  const { profile } = useAuth();
  const [floatingTexts, setFloatingTexts] = useState<FloatingText[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleTap = async (e: React.MouseEvent | React.TouchEvent) => {
    if (!profile) return;

    let clientX, clientY;
    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      
      const id = Date.now();
      setFloatingTexts(prev => [...prev.slice(-20), { id, x, y, value: GAME_CONSTANTS.COINS_PER_TAP }]);
      setTimeout(() => {
        setFloatingTexts(prev => prev.filter(t => t.id !== id));
      }, 1000);
    }

    // Update Firestore
    const userRef = doc(db, 'users', profile.uid);
    try {
      const newTaps = profile.totalTaps + 1;
      const newLevel = calculateLevel(newTaps);
      
      await updateDoc(userRef, {
        coins: increment(GAME_CONSTANTS.COINS_PER_TAP),
        totalTaps: increment(1),
        level: newLevel,
        lastActive: serverTimestamp()
      });
    } catch (error) {
       handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
    }
  };

  return (
    <div 
      ref={containerRef}
      className="relative h-screen w-full overflow-hidden bg-black text-white p-6 flex flex-col items-center select-none"
      style={{
        backgroundImage: profile?.currentBackground ? `url(${profile.currentBackground})` : 'none',
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      }}
    >
      {/* HUD: Top Bar */}
      <div className="w-full max-w-lg flex justify-between items-center mb-8 bg-black/40 backdrop-blur-md p-4 rounded-3xl border border-white/10">
        <div className="flex flex-col">
          <span className="text-xs uppercase tracking-widest text-white/40">Coins</span>
          <div className="flex items-center gap-2">
            <Coins className="text-yellow-400" size={20} />
            <span className="text-2xl font-bold tracking-tighter">{profile?.coins.toLocaleString()}</span>
          </div>
        </div>
        
        <div className="flex flex-col items-end">
          <span className="text-xs uppercase tracking-widest text-white/40">Level</span>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black italic">{profile?.level}</span>
            <div className="w-20 h-2 bg-white/10 rounded-full overflow-hidden">
               <motion.div 
                 className="h-full bg-white"
                 initial={{ width: 0 }}
                 animate={{ width: `${(profile?.totalTaps || 0) % 100}%` }}
               />
            </div>
          </div>
        </div>
      </div>

      {/* Main Tap Area */}
      <div className="flex-1 w-full flex items-center justify-center relative touch-none" onPointerDown={handleTap}>
        <motion.div
           whileTap={{ scale: 0.95 }}
           className="relative"
        >
          {/* Avatar / Target Frame */}
          <div 
            className="w-48 h-48 rounded-full border-4 border-white/20 overflow-hidden shadow-[0_0_50px_rgba(255,255,255,0.1)] flex items-center justify-center bg-white/5"
            style={{ borderColor: profile?.currentFrame || 'rgba(255,255,255,0.2)' }}
          >
            <div className="w-40 h-40 rounded-full bg-gradient-to-br from-white/20 to-transparent flex items-center justify-center">
               <Zap size={64} className="text-white fill-white animate-pulse" />
            </div>
          </div>
        </motion.div>

        {/* Floating Texts */}
        <AnimatePresence>
          {floatingTexts.map(t => (
            <motion.div
              key={t.id}
              initial={{ opacity: 1, y: t.y - 20, x: t.x }}
              animate={{ opacity: 0, y: t.y - 100 }}
              exit={{ opacity: 0 }}
              className="absolute pointer-events-none text-2xl font-bold text-yellow-400 z-50"
            >
              +{t.value}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <div className="w-full max-w-lg grid grid-cols-4 gap-4 p-4 bg-black/40 backdrop-blur-md rounded-3xl border border-white/10 mb-6">
        <button onClick={() => setView('shop')} className="flex flex-col items-center gap-1 text-white/60 hover:text-white transition-colors">
          <ShoppingBag size={24} />
          <span className="text-[10px] uppercase font-bold">Shop</span>
        </button>
        <button onClick={() => setView('leaderboard')} className="flex flex-col items-center gap-1 text-white/60 hover:text-white transition-colors">
          <Trophy size={24} />
          <span className="text-[10px] uppercase font-bold">Top</span>
        </button>
        <button onClick={() => setView('settings')} className="flex flex-col items-center gap-1 text-white/60 hover:text-white transition-colors col-start-4">
          <SettingsIcon size={24} />
          <span className="text-[10px] uppercase font-bold">Settings</span>
        </button>
      </div>
    </div>
  );
}
