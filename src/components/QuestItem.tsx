'use client';

import React from 'react';
import { Habit, useRPG } from '../context/RPGContext';
import { Check, Target, Circle, CircleDashed } from 'lucide-react';

export const QuestItem: React.FC<{ habit: Habit }> = ({ habit }) => {
  const { completeHabit } = useRPG();

  const difficultyColors = {
    easy: 'text-success bg-success/10 border-success/20',
    medium: 'text-warning bg-warning/10 border-warning/20',
    hard: 'text-error bg-error/10 border-error/20'
  };

  const difficultyRewards = {
    easy: { exp: 50, gold: 2 },
    medium: { exp: 100, gold: 5 },
    hard: { exp: 200, gold: 12 }
  };

  const rewards = difficultyRewards[habit.difficulty];

  return (
    <div className={`p-4 rounded-xl border transition-all ${
      habit.is_completed_today 
        ? 'bg-muted/5 border-border opacity-60 grayscale' 
        : 'bg-panel border-border shadow-sm hover:border-accent/50'
    }`}>
      <div className="flex items-center gap-4">
        {/* Icon Container */}
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
          habit.is_completed_today ? 'bg-muted/20 text-muted' : 'bg-accent/10 text-accent'
        }`}>
          <Target size={20} strokeWidth={1.5} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className={`font-semibold truncate mb-1 ${
            habit.is_completed_today ? 'line-through text-muted' : 'text-foreground'
          }`}>
            {habit.title}
          </h3>
          
          <div className="flex items-center gap-2 text-[10px] font-bold tracking-wide uppercase">
            <span className={`px-2 py-0.5 rounded border ${difficultyColors[habit.difficulty]}`}>
              {habit.difficulty}
            </span>
            <span className="text-muted">+{rewards.exp} EXP</span>
            <span className="text-warning">+{rewards.gold} G</span>
            {habit.streak_count > 0 && (
              <span className="text-accent flex items-center gap-1">
                🔥 {habit.streak_count}
              </span>
            )}
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => completeHabit(habit)}
          disabled={habit.is_completed_today}
          className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shrink-0 ${
            habit.is_completed_today 
              ? 'bg-success text-white' 
              : 'border-2 border-border text-border hover:border-accent hover:text-accent bg-transparent'
          }`}
        >
          {habit.is_completed_today ? <Check size={20} strokeWidth={3} /> : <CircleDashed size={24} strokeWidth={1.5} />}
        </button>
      </div>
    </div>
  );
};
