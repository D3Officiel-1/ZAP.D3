'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  const { addGoal, transactions, isLoaded } = useSavingsGoals();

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

  // Détection de l'activité récente (dernières 24h) pour le badge de notification
  const hasRecentActivity = isLoaded && transactions.some(t => {
    const oneDay = 24 * 60 * 60 * 1000;
    return Date.now() - t.timestamp < oneDay;
  });

  return (
    <nav className={cn(
      "fixed z-50 ios-glass-strong border-white/40 shadow-2xl transition-all duration-500 ease-in-out flex items-center overflow-visible",
      "portrait:bottom-8 portrait:left-6 portrait:right-6 portrait:h-16 portrait:rounded-[32px] portrait:px-2",
      "landscape:right-8 landscape:top-12 landscape:bottom-12 landscape:w-16 landscape:rounded-[32px] landscape:flex-col landscape:py-4"
    )}>
      
      <div className={cn(
        "flex items-center flex-1 justify-around h-full relative",
        "portrait:flex-row",
        "landscape:flex-col"
      )}>
        <NavIcon 
          active={pathname === '/'} 
          icon={Home} 
          label="Accueil" 
          onClick={() => handleTabChange('home')} 
        />
        <NavIcon 
          active={pathname === '/history'} 
          icon={History} 
          label="Archives" 
          onClick={() => handleTabChange('history')}
          hasNotification={hasRecentActivity}
        />
      </div>
      
      <div className="flex items-center justify-center shrink-0 portrait:mx-2 landscape:my-2">
        <AddGoalDialog onAddGoal={addGoal} />
      </div>

      <div className={cn(
        "flex items-center flex-1 justify-around h-full relative",
        "portrait:flex-row",
        "landscape:flex-col"
      )}>
        <NavIcon 
          active={pathname === '/stats'} 
          icon={LayoutGrid} 
          label="Stats" 
          onClick={() => handleTabChange('stats')} 
        />
        <NavIcon 
          active={pathname === '/settings'} 
          icon={Settings} 
          label="Réglages" 
          onClick={() => handleTabChange('settings')} 
        />
      </div>
    </nav>
  );
}

function NavIcon({ 
  icon: Icon, 
  active, 
  label, 
  onClick,
  hasNotification
}: { 
  icon: any, 
  active: boolean, 
  label: string, 
  onClick: () => void,
  hasNotification?: boolean
}) {
  return (
    <button 
      onClick={onClick} 
      aria-label={label}
      className="relative flex items-center justify-center p-2 transition-all active:scale-95 group flex-1 h-full w-full outline-none"
    >
      {/* Indicateur de sélection coulissant (Apple Pill Style) */}
      <AnimatePresence>
        {active && (
          <motion.div
            layoutId="nav-indicator-pill"
            className={cn(
              "absolute bg-orange-500/10 rounded-2xl z-0",
              "portrait:inset-x-1 portrait:inset-y-2.5",
              "landscape:inset-y-1 landscape:inset-x-2.5"
            )}
            transition={{ 
              type: 'spring', 
              stiffness: 300, 
              damping: 30,
              duration: 0.5 
            }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex flex-col items-center justify-center">
        <Icon className={cn(
          "h-6 w-6 transition-all duration-500", 
          active ? "text-orange-500 stroke-[2.5] scale-110" : "text-neutral-400 group-hover:text-neutral-600"
        )} />
        
        {/* Badge de notification dynamique */}
        {hasNotification && !active && (
          <motion.span 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-orange-500 border-2 border-white shadow-sm" 
          />
        )}
      </div>
    </button>
  );
}
