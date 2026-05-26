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

export interface ShopItem {
  id: string;
  name: string;
  description: string;
  cost: number;
  type: 'potion' | 'scroll' | 'gear';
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
  shopItems: ShopItem[];
  loading: boolean;
  completeHabit: (habit: Habit) => Promise<void>;
  simulateDailyReset: () => Promise<void>;
  buyItem: (itemId: string, cost: number) => Promise<boolean>;
  useItem: (itemId: string) => Promise<boolean>;
  addHabit: (title: string, difficulty: 'easy' | 'medium' | 'hard') => Promise<void>;
  editHabit: (id: string, title: string, difficulty: 'easy' | 'medium' | 'hard') => Promise<void>;
  deleteHabit: (id: string) => Promise<void>;
}

const RPGContext = createContext<RPGContextType | undefined>(undefined);

const calculateMaxExp = (level: number) => Math.floor(100 * Math.pow(level, 1.5));

export const RPGProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.user) {
      // 1. Ensure Profile Exists
      const { data: currentProfile } = await supabase.from('profiles').select('id').eq('id', session.user.id).single();
      if (!currentProfile) {
        const fallbackProfile = {
          id: session.user.id,
          username: session.user.user_metadata?.username || 'Hero',
          level: 1, current_exp: 0, max_exp: 100, hp: 100, gold: 0, gems: 0
        };
        await supabase.from('profiles').insert([fallbackProfile]);
      }

      // 2. Run Automated Daily Catch-up
      await supabase.rpc('process_daily_catchup');

      // 3. Fetch Fresh Data
      const [profileRes, habitsRes, inventoryRes, shopRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', session.user.id).single(),
        supabase.from('habits').select('*').eq('user_id', session.user.id).order('created_at', { ascending: true }),
        supabase.from('inventory').select('*').eq('user_id', session.user.id),
        supabase.from('shop_items').select('*')
      ]);

      if (profileRes.data) setProfile(profileRes.data);
      if (habitsRes.data) setHabits(habitsRes.data);
      if (inventoryRes.data) setInventory(inventoryRes.data);
      if (shopRes.data) setShopItems(shopRes.data);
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

    // Optimistic UI Update (Basic)
    setHabits(habits.map(h => 
      h.id === habit.id ? { ...h, is_completed_today: true, streak_count: h.streak_count + 1 } : h
    ));

    // Call Backend RPC
    const { error } = await supabase.rpc('complete_habit', { p_habit_id: habit.id });
    if (error) {
      console.error("Failed to complete habit via RPC:", error.message);
    }
    
    // Refresh to sync exact EXP/Level/Gold from DB
    await fetchData();
  };

  const simulateDailyReset = async () => {
    if (!profile) return;
    
    // Cheat for testing Phase 1: Set last_login_date to yesterday to trigger catch-up
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    await supabase.from('profiles').update({ 
      last_login_date: yesterday.toISOString().split('T')[0] 
    }).eq('id', profile.id);
    
    // Re-fetch triggers process_daily_catchup automatically
    await fetchData();
  };

  const buyItem = async (itemId: string, cost: number): Promise<boolean> => {
    if (!profile || profile.gold < cost) return false;

    // Optimistic UI (deduct gold immediately)
    setProfile({ ...profile, gold: profile.gold - cost });
    
    // RPC Call
    const { data, error } = await supabase.rpc('buy_item', { p_item_id: itemId });
    
    if (error || !data) {
      console.error("Failed to buy item:", error?.message);
      await fetchData(); // Revert on failure
      return false;
    }

    // Refresh to get actual inventory ID and sync
    await fetchData();
    return true;
  };

  const useItem = async (itemId: string): Promise<boolean> => {
    if (!profile) return false;
    
    const { data, error } = await supabase.rpc('use_item', { p_item_id: itemId });
    
    if (error || !data) {
      console.error("Failed to use item:", error?.message);
      return false;
    }

    await fetchData();
    return true;
  };

  const addHabit = async (title: string, difficulty: 'easy' | 'medium' | 'hard') => {
    if (!profile) {
      console.error("Cannot add habit: profile is missing.");
      return;
    }
    const { data, error } = await supabase.from('habits').insert([{
      user_id: profile.id,
      title,
      difficulty
    }]).select().single();
    
    if (error) {
      console.error("Failed to add habit:", error.message);
    }
    
    if (data) {
      setHabits(prev => [...prev, data]);
    }
  };

  const editHabit = async (id: string, title: string, difficulty: 'easy' | 'medium' | 'hard') => {
    // Optimistic Update
    setHabits(prev => prev.map(h => h.id === id ? { ...h, title, difficulty } : h));
    
    // DB Update
    await supabase.from('habits').update({ title, difficulty }).eq('id', id);
  };

  const deleteHabit = async (id: string) => {
    // Optimistic Update
    setHabits(prev => prev.filter(h => h.id !== id));
    
    // DB Update
    await supabase.from('habits').delete().eq('id', id);
  };

  return (
    <RPGContext.Provider value={{ profile, habits, inventory, shopItems, loading, completeHabit, simulateDailyReset, buyItem, useItem, addHabit, editHabit, deleteHabit }}>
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
