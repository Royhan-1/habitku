'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { BottomNavigation } from '@/components/BottomNavigation';
import { ProfileHeader } from '@/components/ProfileHeader';
import { QuestList } from '@/components/QuestList';
import { ShopView } from '@/components/ShopView';
import { InventoryGrid } from '@/components/InventoryGrid';
import { Leaderboard } from '@/components/Leaderboard';
import { useRPG } from '@/context/RPGContext';

export default function Home() {
  const [session, setSession] = useState<any>(null);
  const [currentView, setCurrentView] = useState<'quests' | 'shop' | 'profile' | 'leaderboard'>('quests');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [authError, setAuthError] = useState('');

  const { loading, simulateDailyReset } = useRPG();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: { data: { username } }
      });
      if (error) setAuthError(error.message);
      else alert('Signup successful! You can now log in.');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setAuthError(error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (!session) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 w-full max-w-sm mx-auto">
        <h1 className="text-3xl font-bold mb-2 text-foreground">Habitku</h1>
        <p className="text-muted text-sm mb-8 text-center">Your minimalist RPG habit tracker.</p>
        
        <form onSubmit={handleAuth} className="w-full space-y-4">
          {isSignUp && (
            <input 
              type="text" 
              placeholder="Username" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-panel border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors"
              required
            />
          )}
          <input 
            type="email" 
            placeholder="Email" 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-panel border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors"
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-panel border border-border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-accent transition-colors"
            required
          />
          {authError && <p className="text-error text-xs font-medium">{authError}</p>}
          <button type="submit" className="w-full bg-accent text-white font-bold py-3 rounded-xl hover:bg-accent-light transition-colors">
            {isSignUp ? 'Create Account' : 'Enter Game'}
          </button>
        </form>
        <button 
          onClick={() => setIsSignUp(!isSignUp)}
          className="mt-6 text-sm font-medium text-muted hover:text-accent transition-colors"
        >
          {isSignUp ? 'Already have an account? Log in' : "Don't have an account? Sign up"}
        </button>
      </div>
    );
  }

  if (loading) {
    return <div className="flex-1 flex items-center justify-center text-muted font-bold animate-pulse">Loading Hero Data...</div>;
  }

  return (
    <div className="flex-1 flex flex-col md:flex-row relative bg-background w-full h-full">
      <BottomNavigation currentView={currentView} onChangeView={setCurrentView} />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8 lg:p-12 custom-scrollbar flex justify-center">
        <div className="w-full max-w-4xl pb-24 md:pb-12">
          {currentView === 'quests' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-foreground hidden md:block">Dashboard</h1>
                <h1 className="text-2xl font-bold text-foreground md:hidden">Habitku</h1>
                <button 
                  onClick={simulateDailyReset}
                  className="text-[10px] font-bold uppercase tracking-wider bg-warning/10 text-warning px-3 py-1.5 rounded-lg border border-warning/20 hover:bg-warning hover:text-white transition-colors"
                >
                  Simulate Day
                </button>
              </div>
              <ProfileHeader />
              <QuestList />
            </div>
          )}
          
          {currentView === 'shop' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <ShopView />
            </div>
          )}

          {currentView === 'leaderboard' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
              <Leaderboard />
            </div>
          )}

          {currentView === 'profile' && (
            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300 space-y-6">
              <h1 className="text-2xl font-bold text-foreground mb-6">Profile</h1>
              <ProfileHeader />
              <InventoryGrid />
              <div className="pt-6 border-t border-border mt-8">
                <button 
                  onClick={handleLogout}
                  className="w-full py-3 rounded-xl border-2 border-error/20 text-error font-bold text-sm uppercase tracking-wider hover:bg-error/10 transition-colors"
                >
                  Log Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
