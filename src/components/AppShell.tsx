'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { Header } from './Header';

interface AppShellProps {
  children: React.ReactNode;
  className?: string;
}

export function AppShell({
  children,
  className,
}: AppShellProps) {
  return (
    <div
      className={cn(
        'relative flex h-dvh min-h-0 flex-col overflow-hidden',
        'bg-background text-foreground antialiased',
        'transition-colors duration-200',
        className,
      )}
    >
      <Header />

      <main
        id="main-content"
        className={cn(
          'relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto',
          'overscroll-y-contain scroll-smooth',
          'pt-16',
          'pb-[env(safe-area-inset-bottom)]',
        )}
      >
        <div className="min-h-full">
          {children}
        </div>
      </main>
    </div>
  );
}
