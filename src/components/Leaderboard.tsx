'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Trophy, Medal, User } from 'lucide-react';
import { useRPG } from '../context/RPGContext';

interface LeaderboardProfile {
  id: string;
  username: string;
  level: number;
  current_exp: number;
}

export const Leaderboard: React.FC = () => {
  const { profile } = useRPG();
  const [leaders, setLeaders] = useState<LeaderboardProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, level, current_exp')
        .order('level', { ascending: false })
        .order('current_exp', { ascending: false })
        .limit(20);

      if (!error && data) {
        setLeaders(data);
      }
      setLoading(false);
    };

    fetchLeaderboard();
  }, []);

  return (
    <div className="space-y-4 pb-24 overflow-y-auto">
      <div className="flex items-center gap-2 mb-6">
        <Trophy className="text-warning" size={24} />
        <h2 className="text-xl font-bold text-foreground">Top Heroes</h2>
      </div>

      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-panel rounded-xl"></div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {leaders.map((leader, index) => {
            const isMe = profile?.id === leader.id;
            return (
              <div 
                key={leader.id} 
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  isMe 
                    ? 'bg-accent/10 border-accent/50 shadow-sm' 
                    : 'bg-panel border-border'
                }`}
              >
                {/* Rank */}
                <div className="w-8 flex justify-center font-bold text-lg">
                  {index === 0 ? <Medal className="text-warning" size={24} /> :
                   index === 1 ? <Medal className="text-muted" size={24} /> :
                   index === 2 ? <Medal className="text-orange-700" size={24} /> :
                   <span className="text-muted text-sm">#{index + 1}</span>}
                </div>

                {/* Avatar Placeholder */}
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                  isMe ? 'bg-accent text-white' : 'bg-muted/20 text-muted'
                }`}>
                  <User size={20} strokeWidth={1.5} />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className={`font-bold truncate ${isMe ? 'text-accent' : 'text-foreground'}`}>
                    {leader.username}
                  </h3>
                  <div className="text-xs text-muted font-medium">
                    Lvl {leader.level} • {leader.current_exp} EXP
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
