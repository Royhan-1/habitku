'use client';

import React, { useState } from 'react';
import { useRPG } from '../context/RPGContext';
import { QuestItem } from './QuestItem';
import { supabase } from '@/lib/supabaseClient';

export const QuestList: React.FC = () => {
  const { habits, profile } = useRPG();
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<'easy'|'medium'|'hard'>('easy');

  const activeQuests = habits.filter(h => !h.is_completed_today);
  const completedQuests = habits.filter(h => h.is_completed_today);

  const handleAddQuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !profile) return;

    await supabase.from('habits').insert([
      { user_id: profile.id, title: newTitle.trim(), difficulty: newDifficulty }
    ]);
    
    setNewTitle('');
    setIsAdding(false);
    // Ideally RPGContext should have an addHabit method or refreshData, but supabase realtime or a page refresh will fetch it.
    window.location.reload();
  };

  return (
    <div className="space-y-4 pb-24 overflow-y-auto">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-lg font-bold text-foreground">Active Quests</h2>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="text-xs font-bold uppercase tracking-wider text-accent hover:text-accent-light"
        >
          {isAdding ? 'Cancel' : '+ New Quest'}
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddQuest} className="bg-panel p-4 rounded-xl border border-accent/30 shadow-sm mb-4">
          <input 
            type="text" 
            placeholder="Quest Title..." 
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:border-accent"
            autoFocus
          />
          <div className="flex gap-2 mb-3">
            {['easy', 'medium', 'hard'].map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => setNewDifficulty(diff as any)}
                className={`flex-1 py-1.5 text-xs font-bold uppercase rounded-md border ${
                  newDifficulty === diff 
                    ? 'border-accent bg-accent/10 text-accent' 
                    : 'border-border text-muted hover:border-muted'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
          <button type="submit" className="w-full bg-accent text-white font-bold py-2 rounded-lg text-sm hover:bg-accent-light transition-colors">
            Create Quest
          </button>
        </form>
      )}

      {activeQuests.length === 0 && !isAdding && (
        <div className="text-center py-8 text-muted border-2 border-dashed border-border rounded-xl">
          <p className="text-sm font-medium">No active quests.</p>
          <p className="text-xs">Take a rest, hero!</p>
        </div>
      )}

      <div className="space-y-3">
        {activeQuests.map(habit => (
          <QuestItem key={habit.id} habit={habit} />
        ))}
      </div>

      {completedQuests.length > 0 && (
        <div className="mt-8">
          <h2 className="text-sm font-bold text-muted uppercase tracking-wider mb-3">Completed Today</h2>
          <div className="space-y-3">
            {completedQuests.map(habit => (
              <QuestItem key={habit.id} habit={habit} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
