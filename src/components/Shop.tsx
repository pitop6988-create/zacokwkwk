import { useState, useEffect } from 'react';
import { collection, getDocs, query, where, doc, updateDoc, arrayUnion, increment } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from '../context/AuthContext';
import { Asset, OperationType } from '../types';
import { motion } from 'motion/react';
import { X, Check } from 'lucide-react';
import { handleFirestoreError } from '../utils';

export default function Shop({ onClose }: { onClose: () => void }) {
  const { profile } = useAuth();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [tab, setTab] = useState<'frame' | 'background'>('frame');

  useEffect(() => {
    const fetchAssets = async () => {
      const q = query(collection(db, 'assets'), where('type', '==', tab));
      const querySnapshot = await getDocs(q);
      const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Asset));
      setAssets(items);
    };
    fetchAssets();
  }, [tab]);

  const buyAsset = async (asset: Asset) => {
    if (!profile) return;
    if (profile.coins < asset.price) {
      alert('Not enough coins!');
      return;
    }

    const userRef = doc(db, 'users', profile.uid);
    try {
      await updateDoc(userRef, {
        coins: increment(-asset.price),
        inventory: arrayUnion(asset.id)
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
    }
  };

  const equipAsset = async (asset: Asset) => {
    if (!profile) return;
    const userRef = doc(db, 'users', profile.uid);
    const field = asset.type === 'frame' ? 'currentFrame' : 'currentBackground';
    try {
      await updateDoc(userRef, { [field]: asset.url });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${profile.uid}`);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-50 bg-black flex flex-col p-6"
    >
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-black italic uppercase italic">Creator Shop</h2>
        <button onClick={onClose} className="p-2 bg-white/10 rounded-full"><X /></button>
      </div>

      <div className="flex gap-4 mb-8">
        {['frame', 'background'].map(t => (
          <button 
            key={t}
            onClick={() => setTab(t as any)}
            className={`flex-1 py-3 rounded-2xl font-bold uppercase tracking-widest border transition-all ${tab === t ? 'bg-white text-black border-white' : 'bg-transparent text-white/40 border-white/10'}`}
          >
            {t}s
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto grid grid-cols-2 gap-4">
        {assets.map(asset => {
          const isOwned = profile?.inventory.includes(asset.id);
          const isEquipped = profile?.currentFrame === asset.url || profile?.currentBackground === asset.url;

          return (
            <motion.div 
              key={asset.id}
              whileTap={{ scale: 0.98 }}
              className="bg-[#151515] border border-white/10 rounded-3xl p-4 flex flex-col gap-3"
            >
              <div 
                className="aspect-square bg-white/5 rounded-2xl flex items-center justify-center overflow-hidden border border-white/5"
                style={tab === 'frame' ? { borderColor: asset.url, borderWidth: '4px' } : { backgroundImage: `url(${asset.url})`, backgroundSize: 'cover' }}
              >
                {tab === 'frame' && <div className="w-1/2 h-1/2 bg-white/10 rounded-full" />}
              </div>
              
              <div className="flex flex-col">
                <span className="font-bold truncate">{asset.name}</span>
                <span className="text-xs text-white/40 italic">{asset.price} Coins</span>
              </div>

              {isOwned ? (
                <button 
                  onClick={() => equipAsset(asset)}
                  className={`w-full py-2 rounded-xl text-xs font-bold uppercase ${isEquipped ? 'bg-green-500/20 text-green-500' : 'bg-white/10 text-white'}`}
                >
                  {isEquipped ? 'Equipped' : 'Equip'}
                </button>
              ) : (
                <button 
                  onClick={() => buyAsset(asset)}
                  className="w-full py-2 bg-white text-black rounded-xl text-xs font-bold uppercase"
                >
                  Buy
                </button>
              )}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
