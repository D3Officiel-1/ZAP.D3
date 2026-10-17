'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Home, 
  History, 
  LayoutGrid, 
  Settings 
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { AddGoalDialog } from './AddGoalDialog';
import { useSavingsGoals } from '@/lib/savings-store';

export function NavigationDock() {
  const pathname = usePathname();
  const router = useRouter();
  const { addGoal } = useSavingsGoals();

  // Ne pas afficher sur les pages de détails d'objectifs
  if (pathname?.startsWith('/goal/')) return null;

  const handleTabChange = (tab: string) => {
    switch (tab) {
      case 'home': router.push('/'); break;
      case 'history': router.push('/history'); break;
      case 'stats': router.push('/stats'); break;
      case 'settings': router.push('/settings'); break;
    }
  };

  return (
    <nav className={cn(
      "fixed z-50 ios-glass-strong border-white/40 shadow-2xl transition-all duration-500 ease-in-out flex items-center overflow-visible",
      "portrait:bottom-8 portrait:left-6 portrait:right-6 portrait:h-16 portrait:rounded-[32px] portrait:px-2",
      "landscape:right-8 landscape:top-12 landscape:bottom-12 landscape:w-16 landscape:rounded-[32px] landscape:flex-col landscape:py-4"
    )}>
      
      <div className={cn(
        "flex items-center flex-1 justify-around",
        "portrait:flex-row",
        "landscape:flex-col"
      )}>
        <NavIcon active={pathname === '/'} icon={Home} label="Accueil" onClick={() => handleTabChange('home')} />
        <NavIcon active={pathname === '/history'} icon={History} label="Archives" onClick={() => handleTabChange('history')} />
      </div>
      
      <div className="flex items-center justify-center shrink-0">
        <AddGoalDialog onAddGoal={addGoal} />
      </div>

      <div className={cn(
        "flex items-center flex-1 justify-around",
        "portrait:flex-row",
        "landscape:flex-col"
      )}>
        <NavIcon active={pathname === '/stats'} icon={LayoutGrid} label="Stats" onClick={() => handleTabChange('stats')} />
        <NavIcon active={pathname === '/settings'} icon={Settings} label="Réglages" onClick={() => handleTabChange('settings')} />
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
    <button 
      onClick={onClick} 
      aria-label={label}
      className="relative flex items-center justify-center p-2 transition-all active:scale-75 group flex-1"
    >
      <div className="relative">
        <Icon className={cn(
          "h-6 w-6 transition-all duration-500", 
          active ? "text-orange-500 stroke-[3] scale-110" : "text-neutral-400 group-hover:text-neutral-600"
        )} />
      </div>
    </button>
  );
}
