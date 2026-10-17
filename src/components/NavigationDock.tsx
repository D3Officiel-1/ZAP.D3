'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Home, 
  History, 
  LayoutGrid, 
  Settings 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AddGoalDialog } from './AddGoalDialog';

interface NavigationDockProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onAddGoal: (name: string, target: number, category: string) => void;
}

export function NavigationDock({ activeTab, onTabChange, onAddGoal }: NavigationDockProps) {
  return (
    <nav className={cn(
      "fixed z-50 ios-glass-strong border-white/40 shadow-2xl transition-all duration-500 ease-in-out flex items-center overflow-visible",
      // Portrait: Dock flottant
      "portrait:bottom-8 portrait:left-6 portrait:right-6 portrait:h-20 portrait:rounded-[32px] portrait:px-4",
      // Paysage: Pill latérale à droite
      "landscape:right-8 landscape:top-12 landscape:bottom-12 landscape:w-20 landscape:rounded-[32px] landscape:flex-col landscape:py-4"
    )}>
      
      {/* Premier Groupe */}
      <div className={cn(
        "flex items-center",
        "portrait:flex-1 portrait:justify-center portrait:gap-6",
        "landscape:flex-col landscape:gap-10"
      )}>
        <NavIcon active={activeTab === 'home'} icon={Home} label="Accueil" onClick={() => onTabChange('home')} />
        <NavIcon active={activeTab === 'history'} icon={History} label="Archives" onClick={() => onTabChange('history')} />
      </div>
      
      {/* Bouton Central (Composant dédié) */}
      <AddGoalDialog onAddGoal={onAddGoal} />

      {/* Second Groupe */}
      <div className={cn(
        "flex items-center",
        "portrait:flex-1 portrait:justify-center portrait:gap-6",
        "landscape:flex-col landscape:gap-10"
      )}>
        <NavIcon active={activeTab === 'stats'} icon={LayoutGrid} label="Stats" onClick={() => onTabChange('stats')} />
        <NavIcon active={activeTab === 'settings'} icon={Settings} label="Réglages" onClick={() => onTabChange('settings')} />
      </div>
    </nav>
  );
}

function NavIcon({ 
  icon: Icon, 
  active, 
  label, 
  onClick 
}: { 
  icon: any, 
  active: boolean, 
  label: string, 
  onClick: () => void 
}) {
  return (
    <button onClick={onClick} className="relative flex flex-col items-center gap-1 p-2 transition-all active:scale-75 group">
      <div className="relative">
        <Icon className={cn(
          "h-6 w-6 transition-all duration-500", 
          active ? "text-orange-500 stroke-[3] scale-110" : "text-neutral-400 group-hover:text-neutral-600"
        )} />
        {active && (
          <motion.div 
            layoutId="nav-glow" 
            className="absolute -inset-4 bg-orange-500/20 blur-xl rounded-full -z-10" 
          />
        )}
      </div>
      <span className={cn(
        "text-[8px] font-black uppercase tracking-widest transition-colors duration-300",
        active ? "text-orange-500" : "text-neutral-400"
      )}>
        {label}
      </span>
    </button>
  );
}
