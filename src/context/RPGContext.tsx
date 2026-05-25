'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';

export interface Profile {
  id: string;
  username: string;
  level: number;
  current_exp: number;
  max_exp: number;
  hp: number;
  gold: number;
  gems: number;
}

export interface Habit {
  id: string;
  user_id: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  is_completed_today: boolean;
  streak_count: number;
}

export interface InventoryItem {
  id: string;
  user_id: string;
  item_id: string;
  quantity: number;
}

interface RPGContextType {
  profile: Profile | null;
  habits: Habit[];
  inventory: InventoryItem[];
  loading: boolean;
  completeHabit: (habit: Habit) => Promise<void>;
  simulateDailyReset: () => Promise<void>;
  buyItem: (itemId: string, cost: number) => Promise<boolean>;
  useItem: (itemId: string) => Promise<boolean>;
}

const RPGContext = createContext<RPGContextType | undefined>(undefined);

const calculateMaxExp = (level: number) => Math.floor(100 * Math.pow(level, 1.5));

export const RPGProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
      const [profileRes, habitsRes, inventoryRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', session.user.id).single(),
        supabase.from('habits').select('*').eq('user_id', session.user.id),
        supabase.from('inventory').select('*').eq('user_id', session.user.id),
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (habitsRes.data) setHabits(habitsRes.data);
      if (inventoryRes.data) setInventory(inventoryRes.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      fetchData();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const completeHabit = async (habit: Habit) => {
    if (!profile || habit.is_completed_today) return;

    let expGain = 0;
    let goldGain = 0;

    switch (habit.difficulty) {
      case 'easy':
        expGain = 50;
        goldGain = 2;
        break;
      case 'medium':
        expGain = 100;
        goldGain = 5;
        break;
      case 'hard':
        expGain = 200;
        goldGain = 12;
        break;
    }

    let newExp = profile.current_exp + expGain;
    let newLevel = profile.level;
    let newMaxExp = profile.max_exp;
    let newGold = profile.gold + goldGain;

    while (newExp >= newMaxExp) {
      newExp -= newMaxExp;
      newLevel += 1;
      newMaxExp = calculateMaxExp(newLevel);
    }

    // Optimistic UI update
    const updatedProfile = { ...profile, current_exp: newExp, level: newLevel, max_exp: newMaxExp, gold: newGold };
    setProfile(updatedProfile);
    
    const updatedHabits = habits.map(h => 
      h.id === habit.id ? { ...h, is_completed_today: true, streak_count: h.streak_count + 1 } : h
    );
    setHabits(updatedHabits);

    // DB Update
    await Promise.all([
      supabase.from('profiles').update({
        current_exp: newExp,
        level: newLevel,
        max_exp: newMaxExp,
        gold: newGold
      }).eq('id', profile.id),
      supabase.from('habits').update({
        is_completed_today: true,
        streak_count: habit.streak_count + 1
      }).eq('id', habit.id)
    ]);
  };

  const simulateDailyReset = async () => {
    if (!profile) return;

    let hpLoss = 0;
    const habitsToReset = habits.map(h => {
      if (!h.is_completed_today) {
        if (h.difficulty === 'easy') hpLoss += 5;
        if (h.difficulty === 'medium') hpLoss += 12;
        if (h.difficulty === 'hard') hpLoss += 25;
        return { ...h, streak_count: 0, is_completed_today: false };
      }
      return { ...h, is_completed_today: false };
    });

    let newHp = profile.hp - hpLoss;
    let newGold = profile.gold;

    if (newHp <= 0) {
      newHp = 50;
      newGold = Math.max(0, Math.floor(newGold * 0.8)); // Lose 20% gold on death
    }

    // Optimistic Update
    const updatedProfile = { ...profile, hp: newHp, gold: newGold };
    setProfile(updatedProfile);
    setHabits(habitsToReset);

    // DB Update
    await supabase.from('profiles').update({ hp: newHp, gold: newGold }).eq('id', profile.id);
    
    // In a real app, we would update all habits in bulk. For simplicity here:
    for (const h of habitsToReset) {
      await supabase.from('habits').update({ 
        is_completed_today: false, 
        streak_count: h.streak_count 
      }).eq('id', h.id);
    }
  };

  const buyItem = async (itemId: string, cost: number): Promise<boolean> => {
    if (!profile || profile.gold < cost) return false;

    const newGold = profile.gold - cost;
    const existingItem = inventory.find(i => i.item_id === itemId);

    // Optimistic Update
    setProfile({ ...profile, gold: newGold });
    
    if (existingItem) {
      setInventory(inventory.map(i => i.item_id === itemId ? { ...i, quantity: i.quantity + 1 } : i));
      await supabase.from('inventory').update({ quantity: existingItem.quantity + 1 }).eq('id', existingItem.id);
    } else {
      const newItem = { id: crypto.randomUUID(), user_id: profile.id, item_id: itemId, quantity: 1 };
      setInventory([...inventory, newItem]);
      await supabase.from('inventory').insert([{ user_id: profile.id, item_id: itemId, quantity: 1 }]);
    }

    await supabase.from('profiles').update({ gold: newGold }).eq('id', profile.id);
    
    // Refresh to get actual IDs
    fetchData();
    return true;
  };

  const useItem = async (itemId: string): Promise<boolean> => {
    if (!profile) return false;
    
    const existingItem = inventory.find(i => i.item_id === itemId && i.quantity > 0);
    if (!existingItem) return false;

    if (itemId === 'health_potion') {
      const newHp = Math.min(100, profile.hp + 30);
      setProfile({ ...profile, hp: newHp });
      await supabase.from('profiles').update({ hp: newHp }).eq('id', profile.id);
    } else if (itemId === 'exp_scroll') {
      let newExp = profile.current_exp + 150;
      let newLevel = profile.level;
      let newMaxExp = profile.max_exp;
      while (newExp >= newMaxExp) {
        newExp -= newMaxExp;
        newLevel += 1;
        newMaxExp = calculateMaxExp(newLevel);
      }
      setProfile({ ...profile, current_exp: newExp, level: newLevel, max_exp: newMaxExp });
      await supabase.from('profiles').update({ current_exp: newExp, level: newLevel, max_exp: newMaxExp }).eq('id', profile.id);
    }

    const newQuantity = existingItem.quantity - 1;
    if (newQuantity === 0) {
      setInventory(inventory.filter(i => i.item_id !== itemId));
      await supabase.from('inventory').delete().eq('id', existingItem.id);
    } else {
      setInventory(inventory.map(i => i.item_id === itemId ? { ...i, quantity: newQuantity } : i));
      await supabase.from('inventory').update({ quantity: newQuantity }).eq('id', existingItem.id);
    }

    return true;
  }

  return (
    <RPGContext.Provider value={{ profile, habits, inventory, loading, completeHabit, simulateDailyReset, buyItem, useItem }}>
      {children}
    </RPGContext.Provider>
  );
};

export const useRPG = () => {
  const context = useContext(RPGContext);
  if (context === undefined) {
    throw new Error('useRPG must be used within an RPGProvider');
  }
  return context;
};
