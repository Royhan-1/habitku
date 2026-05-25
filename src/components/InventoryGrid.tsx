'use client';

import React from 'react';
import { useRPG } from '../context/RPGContext';
import { Heart, Star, Sparkles, Package } from 'lucide-react';

const ITEM_DETAILS: Record<string, { name: string, icon: any, color: string, effectDesc: string }> = {
  'health_potion': { name: 'Health Potion', icon: Heart, color: 'text-error bg-error/10 border-error/30', effectDesc: 'Use to restore 30 HP' },
  'exp_scroll': { name: 'EXP Scroll', icon: Star, color: 'text-accent bg-accent/10 border-accent/30', effectDesc: 'Use to gain 150 EXP' },
  'lucky_gem': { name: 'Lucky Gem', icon: Sparkles, color: 'text-warning bg-warning/10 border-warning/30', effectDesc: 'A shiny collectible' },
};

export const InventoryGrid: React.FC = () => {
  const { inventory, useItem } = useRPG();

  const handleUse = async (itemId: string) => {
    await useItem(itemId);
  };

  if (inventory.length === 0) {
    return (
      <div className="bg-panel border border-border rounded-2xl p-8 flex flex-col items-center justify-center text-center">
        <Package className="text-muted/50 mb-3" size={48} strokeWidth={1} />
        <h3 className="text-foreground font-semibold mb-1">Inventory Empty</h3>
        <p className="text-xs text-muted">Buy items from the shop to see them here.</p>
      </div>
    );
  }

  return (
    <div>
      <h3 className="text-sm font-bold text-muted uppercase tracking-wider mb-3">Your Inventory</h3>
      <div className="grid grid-cols-1 gap-3">
        {inventory.filter(i => i.quantity > 0).map(item => {
          const details = ITEM_DETAILS[item.item_id] || { name: 'Unknown', icon: Package, color: 'text-muted bg-muted/10', effectDesc: '' };
          const Icon = details.icon;
          const isUsable = item.item_id === 'health_potion' || item.item_id === 'exp_scroll';

          return (
            <div key={item.id} className="bg-panel p-3 rounded-xl border border-border flex items-center gap-3">
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 border ${details.color}`}>
                <Icon size={20} strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-sm text-foreground mb-0.5">{details.name}</h4>
                <p className="text-[10px] text-muted font-medium">{details.effectDesc}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-xs font-bold bg-muted/10 text-muted px-2 py-0.5 rounded-md">x{item.quantity}</span>
                {isUsable && (
                  <button 
                    onClick={() => handleUse(item.item_id)}
                    className="text-[10px] font-bold uppercase tracking-wider text-accent border border-accent/30 bg-accent/5 px-3 py-1 rounded-md hover:bg-accent hover:text-white transition-colors"
                  >
                    Use
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
