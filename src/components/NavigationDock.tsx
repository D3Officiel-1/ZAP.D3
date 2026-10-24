
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Calculator, 
  Variable, 
  BarChart3, 
  Settings 
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function NavigationDock() {
  const pathname = usePathname();
  const router = useRouter();

  const handleTabChange = (tab: string) => {
    switch (tab) {
      case 'home': router.push('/'); break;
      case 'analysis': router.push('/analysis'); break;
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
        "flex items-center flex-1 justify-around h-full relative",
        "portrait:flex-row",
        "landscape:flex-col"
      )}>
        <NavIcon 
          active={pathname === '/'} 
          icon={Calculator} 
          label="Calcul" 
          onClick={() => handleTabChange('home')} 
        />
        <NavIcon 
          active={pathname === '/analysis'} 
          icon={Variable} 
          label="Labo" 
          onClick={() => handleTabChange('analysis')}
        />
      </div>
      
      <div className="flex items-center justify-center shrink-0 portrait:mx-2 landscape:my-2">
        <div className="h-11 w-11 rounded-[16px] orange-gradient flex items-center justify-center shadow-lg border-2 border-white/50">
          <Sigma className="h-5 w-5 text-white" />
        </div>
      </div>

      <div className={cn(
        "flex items-center flex-1 justify-around h-full relative",
        "portrait:flex-row",
        "landscape:flex-col"
      )}>
        <NavIcon 
          active={pathname === '/stats'} 
          icon={BarChart3} 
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

function Sigma({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="3" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M18 7V4H6l6 8-6 8h12v-3" />
    </svg>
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
      className="relative flex items-center justify-center p-2 transition-all active:scale-95 group flex-1 h-full w-full outline-none"
    >
      <AnimatePresence>
        {active && (
          <motion.div
            layoutId="nav-indicator-pill"
            className={cn(
              "absolute bg-orange-500/10 rounded-2xl z-0",
              "portrait:inset-x-1 portrait:inset-y-2.5",
              "landscape:inset-y-1 landscape:inset-x-2.5"
            )}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
      </AnimatePresence>

      <div className="relative z-10 flex flex-col items-center justify-center">
        <Icon className={cn(
          "h-6 w-6 transition-all duration-500", 
          active ? "text-orange-500 stroke-[2.5] scale-110" : "text-neutral-400 group-hover:text-neutral-600"
        )} />
      </div>
    </button>
  );
}
