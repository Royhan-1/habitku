'use client';

import React, { useState } from 'react';
import { Habit, useRPG } from '../context/RPGContext';
import { Check, Target, CircleDashed, Pencil, Trash, X, Save } from 'lucide-react';

export const QuestItem: React.FC<{ habit: Habit }> = ({ habit }) => {
  const { completeHabit, deleteHabit, editHabit } = useRPG();
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(habit.title);
  const [editDifficulty, setEditDifficulty] = useState<'easy'|'medium'|'hard'>(habit.difficulty);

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

  const handleSave = () => {
    if (editTitle.trim()) {
      editHabit(habit.id, editTitle.trim(), editDifficulty);
    }
    setIsEditing(false);
  };

  const rewards = difficultyRewards[habit.difficulty];

  if (isEditing) {
    return (
      <div className="p-4 rounded-xl border bg-panel border-accent shadow-sm flex flex-col gap-3">
        <input 
          type="text" 
          value={editTitle}
          onChange={e => setEditTitle(e.target.value)}
          className="w-full bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-accent"
          autoFocus
        />
        <div className="flex gap-2">
          {['easy', 'medium', 'hard'].map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setEditDifficulty(diff as any)}
              className={`flex-1 py-1 text-[10px] font-bold uppercase rounded-md border ${
                editDifficulty === diff 
                  ? 'border-accent bg-accent/10 text-accent' 
                  : 'border-border text-muted hover:border-muted'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>
        <div className="flex justify-end gap-2 mt-1">
          <button onClick={() => setIsEditing(false)} className="p-2 text-muted hover:text-foreground hover:bg-muted/10 rounded-lg transition-colors">
            <X size={16} />
          </button>
          <button onClick={handleSave} className="p-2 text-accent bg-accent/10 hover:bg-accent hover:text-white rounded-lg transition-colors">
            <Save size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`group p-4 rounded-xl border transition-all relative ${
      habit.is_completed_today 
        ? 'bg-muted/5 border-border opacity-60 grayscale' 
        : 'bg-panel border-border shadow-sm hover:border-accent/50'
    }`}>
      {/* Hover Actions (Only show if not completed) */}
      {!habit.is_completed_today && (
        <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={() => setIsEditing(true)} className="p-1.5 text-muted hover:text-accent bg-panel rounded-md shadow-sm border border-border hover:border-accent/30 transition-colors">
            <Pencil size={12} />
          </button>
          <button onClick={() => deleteHabit(habit.id)} className="p-1.5 text-muted hover:text-error bg-panel rounded-md shadow-sm border border-border hover:border-error/30 transition-colors">
            <Trash size={12} />
          </button>
        </div>
      )}

      <div className="flex items-center gap-4">
        {/* Icon Container */}
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
          habit.is_completed_today ? 'bg-muted/20 text-muted' : 'bg-accent/10 text-accent'
        }`}>
          <Target size={20} strokeWidth={1.5} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0 pr-8">
          <h3 className={`font-semibold truncate mb-1 ${
            habit.is_completed_today ? 'line-through text-muted' : 'text-foreground'
          }`}>
            {habit.title}
          </h3>
          
          <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-wide uppercase">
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
              ? 'bg-success text-white border border-success' 
              : 'border-2 border-border text-border hover:border-accent hover:text-accent bg-transparent'
          }`}
        >
          {habit.is_completed_today ? <Check size={20} strokeWidth={3} /> : <CircleDashed size={24} strokeWidth={1.5} />}
        </button>
      </div>
    </div>
  );
};
