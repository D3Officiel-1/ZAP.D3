'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Header } from './Header';
import { NavigationDock } from './NavigationDock';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isGoalPage = pathname?.startsWith('/goal/');

  return (
    <div className={cn(
      "flex flex-col min-h-screen text-neutral-900 transition-all duration-300",
      isGoalPage ? "bg-white" : "safe-area-all bg-transparent portrait:pb-28 landscape:pr-28"
    )}>
      <Header />
      <main className={cn(
        "flex-1 hide-scrollbar",
        isGoalPage 
          ? "overflow-hidden h-dvh" // On bloque le scroll ici pour laisser la page gérer le sien
          : "px-5 pb-4 overflow-y-auto"
      )}>
        {children}
      </main>
      <NavigationDock />
    </div>
  );
}
