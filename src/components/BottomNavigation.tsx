'use client';

import React from 'react';
import { Home, ShoppingBag, User } from 'lucide-react';

interface BottomNavigationProps {
  activeTab: 'dashboard' | 'shop' | 'profile';
  setActiveTab: (tab: 'dashboard' | 'shop' | 'profile') => void;
}

export const BottomNavigation: React.FC<BottomNavigationProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-16 bg-panel border-t border-border flex justify-around items-center px-4 z-10">
      <button 
        onClick={() => setActiveTab('dashboard')}
        className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${activeTab === 'dashboard' ? 'text-accent' : 'text-muted hover:text-foreground'}`}
      >
        <Home size={24} strokeWidth={activeTab === 'dashboard' ? 2.5 : 2} />
        <span className="text-[10px] mt-1 font-medium tracking-wide">Quests</span>
      </button>

      <button 
        onClick={() => setActiveTab('shop')}
        className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${activeTab === 'shop' ? 'text-accent' : 'text-muted hover:text-foreground'}`}
      >
        <ShoppingBag size={24} strokeWidth={activeTab === 'shop' ? 2.5 : 2} />
        <span className="text-[10px] mt-1 font-medium tracking-wide">Shop</span>
      </button>

      <button 
        onClick={() => setActiveTab('profile')}
        className={`flex flex-col items-center justify-center w-16 h-full transition-colors ${activeTab === 'profile' ? 'text-accent' : 'text-muted hover:text-foreground'}`}
      >
        <User size={24} strokeWidth={activeTab === 'profile' ? 2.5 : 2} />
        <span className="text-[10px] mt-1 font-medium tracking-wide">Profile</span>
      </button>
    </div>
  );
};
