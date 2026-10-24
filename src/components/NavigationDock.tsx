
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usePathname, useRouter } from 'next/navigation';
import { 
  Calculator, 
  Variable, 
  History, 
  Settings 
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function NavigationDock() {
  const pathname = usePathname();
  const router = useRouter();

  const handleTabChange = (path: string) => {
    router.push(path);
  };

  return (
    <nav className={cn(
      "fixed z-50 ios-glass-strong border-white/40 shadow-2xl transition-all duration-500 flex items-center",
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
          onClick={() => handleTabChange('/')} 
        />
        <NavIcon 
          active={pathname === '/analysis'} 
          icon={Variable} 
          label="Labo" 
          onClick={() => handleTabChange('/analysis')}
        />
      </div>
      
      <div className="flex items-center justify-center shrink-0 portrait:mx-2 landscape:my-2">
        <div className="h-11 w-11 rounded-[16px] orange-gradient flex items-center justify-center shadow-lg border-2 border-white/50">
          <SigmaIcon className="h-5 w-5 text-white" />
        </div>
      </div>

      <div className={cn(
        "flex items-center flex-1 justify-around h-full relative",
        "portrait:flex-row",
        "landscape:flex-col"
      )}>
        <NavIcon 
          active={pathname === '/history'} 
          icon={History} 
          label="Archives" 
          onClick={() => handleTabChange('/history')} 
        />
        <NavIcon 
          active={pathname === '/settings'} 
          icon={Settings} 
          label="Réglages" 
          onClick={() => handleTabChange('/settings')} 
        />
      </div>
    </nav>
  );
}

function SigmaIcon({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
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
      className="relative flex items-center justify-center p-2 transition-all active:scale-90 group flex-1 h-full w-full outline-none"
    >
      <AnimatePresence>
        {active && (
          <motion.div
            layoutId="nav-pill"
            className={cn(
              "absolute bg-orange-500/10 rounded-2xl z-0",
              "portrait:inset-x-1 portrait:inset-y-2.5",
              "landscape:inset-y-1 landscape:inset-x-2.5"
            )}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          />
        )}
      </AnimatePresence>
      <Icon className={cn(
        "h-6 w-6 relative z-10 transition-colors duration-300", 
        active ? "text-orange-500 stroke-[2.5]" : "text-neutral-400"
      )} />
    </button>
  );
}
