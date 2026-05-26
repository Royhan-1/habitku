'use client';

import React from 'react';
import { Home, User, ShoppingBag, Trophy } from 'lucide-react';

interface BottomNavigationProps {
  currentView: 'quests' | 'profile' | 'shop' | 'leaderboard';
  onChangeView: (view: 'quests' | 'profile' | 'shop' | 'leaderboard') => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ currentView, onChangeView }) => {
  return (
    <div className="md:w-64 md:h-screen md:border-r md:border-t-0 border-t border-border bg-panel flex md:flex-col justify-around md:justify-start items-center md:items-stretch fixed md:sticky bottom-0 md:top-0 left-0 right-0 h-16 md:h-auto z-10 px-4 md:px-0 md:py-8 shrink-0">
      <div className="hidden md:flex flex-col items-center mb-8 px-4">
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Habitku</h1>
        <p className="text-xs text-muted mt-1 text-center font-medium">Minimalist RPG Tracker</p>
      </div>

      <div className="flex md:flex-col w-full justify-around md:justify-start md:gap-2 px-0 md:px-4">
        <button 
          onClick={() => onChangeView('quests')}
          className={`flex-1 md:flex-none flex md:flex-row flex-col items-center gap-1.5 md:gap-3 p-3 md:py-3 md:px-4 rounded-xl transition-all ${currentView === 'quests' ? 'text-accent bg-accent/10 md:font-bold' : 'text-muted hover:text-foreground hover:bg-muted/10'}`}
        >
          <Home size={20} strokeWidth={currentView === 'quests' ? 2.5 : 2} />
          <span className="text-[10px] md:text-sm font-medium">Quests</span>
        </button>

        <button 
          onClick={() => onChangeView('shop')}
          className={`flex-1 md:flex-none flex md:flex-row flex-col items-center gap-1.5 md:gap-3 p-3 md:py-3 md:px-4 rounded-xl transition-all ${currentView === 'shop' ? 'text-accent bg-accent/10 md:font-bold' : 'text-muted hover:text-foreground hover:bg-muted/10'}`}
        >
          <ShoppingBag size={20} strokeWidth={currentView === 'shop' ? 2.5 : 2} />
          <span className="text-[10px] md:text-sm font-medium">Shop</span>
        </button>

        <button 
          onClick={() => onChangeView('leaderboard')}
          className={`flex-1 md:flex-none flex md:flex-row flex-col items-center gap-1.5 md:gap-3 p-3 md:py-3 md:px-4 rounded-xl transition-all ${currentView === 'leaderboard' ? 'text-accent bg-accent/10 md:font-bold' : 'text-muted hover:text-foreground hover:bg-muted/10'}`}
        >
          <Trophy size={20} strokeWidth={currentView === 'leaderboard' ? 2.5 : 2} />
          <span className="text-[10px] md:text-sm font-medium">Rank</span>
        </button>

        <button 
          onClick={() => onChangeView('profile')}
          className={`flex-1 md:flex-none flex md:flex-row flex-col items-center gap-1.5 md:gap-3 p-3 md:py-3 md:px-4 rounded-xl transition-all ${currentView === 'profile' ? 'text-accent bg-accent/10 md:font-bold' : 'text-muted hover:text-foreground hover:bg-muted/10'}`}
        >
          <User size={20} strokeWidth={currentView === 'profile' ? 2.5 : 2} />
          <span className="text-[10px] md:text-sm font-medium">Profile</span>
        </button>
      </div>
    </div>
  );
};
