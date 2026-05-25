'use client';

import React from 'react';
import { useRPG } from '../context/RPGContext';
import { Coins, Heart, Star, Sparkles } from 'lucide-react';

const SHOP_ITEMS = [
  { id: 'health_potion', name: 'Health Potion', cost: 50, desc: 'Restores 30 HP', icon: Heart, color: 'text-error bg-error/10 border-error/30' },
  { id: 'exp_scroll', name: 'EXP Scroll', cost: 100, desc: 'Grants 150 EXP', icon: Star, color: 'text-accent bg-accent/10 border-accent/30' },
  { id: 'lucky_gem', name: 'Lucky Gem', cost: 500, desc: 'Cosmetic item', icon: Sparkles, color: 'text-warning bg-warning/10 border-warning/30' },
];

export const ShopView: React.FC = () => {
  const { profile, buyItem } = useRPG();

  const handleBuy = async (itemId: string, cost: number) => {
    const success = await buyItem(itemId, cost);
    if (!success) {
      alert("Not enough gold!");
    }
  };

  return (
    <div className="space-y-4 pb-24 overflow-y-auto">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-foreground">Shop</h2>
        <div className="flex items-center gap-1.5 text-warning font-mono font-medium bg-warning/10 px-3 py-1.5 rounded-xl border border-warning/20 shadow-sm">
          <Coins size={16} />
          <span>{profile?.gold || 0}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {SHOP_ITEMS.map(item => {
          const Icon = item.icon;
          const canAfford = (profile?.gold || 0) >= item.cost;
          
          return (
            <div key={item.id} className="bg-panel p-4 rounded-2xl border border-border flex flex-col items-center text-center shadow-sm hover:border-accent/30 transition-colors">
              <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-3 border ${item.color}`}>
                <Icon size={24} strokeWidth={1.5} />
              </div>
              <h3 className="font-bold text-sm text-foreground mb-1">{item.name}</h3>
              <p className="text-[10px] text-muted mb-4 font-medium uppercase tracking-wide">{item.desc}</p>
              
              <button 
                onClick={() => handleBuy(item.id, item.cost)}
                disabled={!canAfford}
                className={`w-full py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
                  canAfford 
                    ? 'bg-warning/10 text-warning hover:bg-warning hover:text-white border border-warning/30 hover:border-warning' 
                    : 'bg-muted/10 text-muted cursor-not-allowed border border-muted/20'
                }`}
              >
                <Coins size={12} />
                <span>{item.cost}</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
