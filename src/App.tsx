/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Auth from './components/Auth';
import MainGame from './components/MainGame';
import Shop from './components/Shop';
import Leaderboard from './components/Leaderboard';
import Settings from './components/Settings';
import AdminPanel from './components/AdminPanel';

function GameContainer() {
  const { user, loading } = useAuth();
  const [view, setView] = useState('game'); // game, shop, leaderboard, settings, admin

  if (loading) {
    return (
      <div className="h-screen w-full bg-black flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Auth />;
  }

  return (
    <div className="h-screen w-full relative overflow-hidden font-sans">
      <MainGame setView={setView} />
      
      {view === 'shop' && <Shop onClose={() => setView('game')} />}
      {view === 'leaderboard' && <Leaderboard onClose={() => setView('game')} />}
      {view === 'settings' && <Settings onClose={() => setView('game')} onAdmin={() => setView('admin')} />}
      {view === 'admin' && <AdminPanel onClose={() => setView('game')} />}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <GameContainer />
    </AuthProvider>
  );
}

