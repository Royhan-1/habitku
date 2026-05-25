'use client';

import React from 'react';
import { useRPG } from '../context/RPGContext';
import { User, Coins, Gem, Heart, Star } from 'lucide-react';

export const ProfileHeader: React.FC = () => {
  const { profile } = useRPG();

  if (!profile) return <div className="p-4 animate-pulse bg-muted/20 h-32 rounded-xl mb-6"></div>;

  const expPercentage = Math.min(100, Math.max(0, (profile.current_exp / profile.max_exp) * 100));
  const hpPercentage = Math.min(100, Math.max(0, (profile.hp / 100) * 100));

  return (
    <div className="bg-panel rounded-2xl p-5 mb-6 border border-border shadow-sm">
      <div className="flex items-center gap-4 mb-5">
        <div className="w-16 h-16 rounded-full border-2 border-accent flex items-center justify-center bg-accent/10">
          <User className="text-accent" size={32} strokeWidth={1.5} />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-bold text-foreground mb-1">{profile.username || 'Hero'}</h2>
          <div className="flex items-center gap-1.5 text-xs font-semibold text-accent bg-accent/10 px-2 py-0.5 rounded-full w-fit">
            <Star size={12} fill="currentColor" />
            <span>Level {profile.level}</span>
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5 text-warning font-mono font-medium bg-warning/10 px-2.5 py-1 rounded-lg">
            <Coins size={14} />
            <span>{profile.gold}</span>
          </div>
          <div className="flex items-center gap-1.5 text-accent-light font-mono font-medium bg-accent-light/10 px-2.5 py-1 rounded-lg">
            <Gem size={14} />
            <span>{profile.gems}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {/* HP Bar */}
        <div>
          <div className="flex justify-between text-[10px] font-bold tracking-wider text-muted mb-1.5 uppercase">
            <span className="flex items-center gap-1 text-error"><Heart size={10} fill="currentColor"/> HP</span>
            <span>{profile.hp} / 100</span>
          </div>
          <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
            <div 
              className="h-full bg-error transition-all duration-500 ease-out"
              style={{ width: `${hpPercentage}%` }}
            />
          </div>
        </div>

        {/* EXP Bar */}
        <div>
          <div className="flex justify-between text-[10px] font-bold tracking-wider text-muted mb-1.5 uppercase">
            <span className="text-accent">EXP</span>
            <span>{profile.current_exp} / {profile.max_exp}</span>
          </div>
          <div className="h-1.5 w-full bg-border rounded-full overflow-hidden">
            <div 
              className="h-full bg-accent transition-all duration-500 ease-out"
              style={{ width: `${expPercentage}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
