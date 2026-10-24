
'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex flex-col min-h-screen text-neutral-900 transition-all duration-300 bg-background overflow-hidden h-dvh">
      <main className="flex-1 hide-scrollbar overflow-hidden">
        {children}
      </main>
    </div>
  );
}
