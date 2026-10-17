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
        "flex-1 px-5 pb-4 overflow-y-auto hide-scrollbar",
        isGoalPage && "safe-area-container landscape:max-w-5xl landscape:mx-auto landscape:px-16"
      )}>
        {children}
      </main>
      <NavigationDock />
    </div>
  );
}
