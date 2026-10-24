'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Header } from './Header';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="relative flex flex-col min-h-screen text-neutral-900 transition-all duration-300 bg-background overflow-hidden h-dvh">
      {/* Native-like Header fixed at the top */}
      <Header />
      
      {/* Main content area that scrolls below the header */}
      <main className="relative flex-1 overflow-y-auto overflow-x-hidden h-full pt-16">
        <div className="min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
