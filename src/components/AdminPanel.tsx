import { useState } from 'react';
import { motion } from 'motion/react';
import { X, Plus, Image as ImageIcon, Layout, Save } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Asset, OperationType } from '../types';
import { handleFirestoreError } from '../utils';

export default function AdminPanel({ onClose }: { onClose: () => void }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    type: 'frame',
    name: '',
    url: '',
    price: 100
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addDoc(collection(db, 'assets'), {
        ...formData,
        price: Number(formData.price),
        createdAt: serverTimestamp()
      });
      alert('Asset added successfully!');
      setFormData({ type: 'frame', name: '', url: '', price: 100 });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'assets');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.1 }}
      animate={{ opacity: 1, scale: 1 }}
      className="fixed inset-0 z-[60] bg-white text-black flex flex-col p-6"
    >
      <div className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <Plus className="bg-black text-white p-1 rounded-lg" size={32} />
          <h2 className="text-3xl font-black italic uppercase">Admin Hub</h2>
        </div>
        <button onClick={onClose} className="p-2 bg-black/5 rounded-full"><X /></button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 max-w-lg mx-auto w-full">
        <div className="space-y-2">
          <label className="text-[10px] uppercase font-black tracking-widest text-black/40">Asset Type</label>
          <div className="grid grid-cols-2 gap-4">
             {['frame', 'background'].map(t => (
               <button 
                 key={t}
                 type="button"
                 onClick={() => setFormData({ ...formData, type: t })}
                 className={`py-4 rounded-2xl flex items-center justify-center gap-2 border-2 transition-all ${formData.type === t ? 'border-black bg-black text-white' : 'border-black/5 text-black/40 hover:border-black/20'}`}
               >
                 {t === 'frame' ? <Layout size={20} /> : <ImageIcon size={20} />}
                 <span className="font-bold uppercase text-xs">{t}</span>
               </button>
             ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-black tracking-widest text-black/40">Asset Name</label>
            <input 
              required
              className="bg-black/5 border-none p-4 rounded-2xl font-bold outline-none focus:bg-black/10 transition-all"
              placeholder="Neon Blue Frame"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-black tracking-widest text-black/40">URL (Image or Gif)</label>
            <input 
              required
              className="bg-black/5 border-none p-4 rounded-2xl font-bold outline-none focus:bg-black/10 transition-all"
              placeholder="https://..."
              value={formData.url}
              onChange={e => setFormData({ ...formData, url: e.target.value })}
            />
            <p className="text-[9px] text-black/30 uppercase mt-1">For frames, enter a color hex (e.g. #00ffff) or an image URL</p>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-black tracking-widest text-black/40">Price (Coins)</label>
            <input 
              required
              type="number"
              className="bg-black/5 border-none p-4 rounded-2xl font-bold outline-none focus:bg-black/10 transition-all"
              value={formData.price}
              onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
            />
          </div>
        </div>

        <button 
          disabled={loading}
          className="w-full py-6 bg-black text-white rounded-3xl font-black uppercase italic text-xl flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
        >
          <Save size={24} />
          {loading ? 'Processing...' : 'Publish Asset'}
        </button>
      </form>
    </motion.div>
  );
}
