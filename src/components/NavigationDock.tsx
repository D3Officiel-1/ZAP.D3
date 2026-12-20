'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Home, PieChart, Briefcase, User, Plus } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { icon: Home, path: '/home', label: 'Accueil' },
  { icon: PieChart, path: '/stats', label: 'Analyses' },
  { icon: Briefcase, path: '/projects', label: 'Coffres' },
  { icon: User, path: '/profile', label: 'Profil' },
] as const;

/**
 * NavigationDock — Signature "Liquid Glass" (iOS 27).
 * Capsule flottante ultra-translucide et bouton d'action principale séparé.
 */
export function NavigationDock() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] px-4 pb-[calc(env(safe-area-inset-bottom)+12px)]"
    >
      {/* Occlusion de fond pour la lisibilité — s'adapte au thème */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background via-background/80 to-transparent translate-y-4" />

      <div className="pointer-events-auto relative mx-auto flex max-w-md items-center gap-3">
        {/* Capsule d'onglets Liquid Glass */}
        <div
          className={cn(
            'flex flex-1 items-center rounded-full p-1.5',
            'bg-white/60 dark:bg-black/60 backdrop-blur-[32px] backdrop-saturate-[200%]',
            'shadow-[0_0_0_0.5px_rgba(0,0,0,0.08),0_12px_36px_-10px_rgba(0,0,0,0.18)]',
            'dark:shadow-[0_0_0_0.5px_rgba(255,255,255,0.08),0_12px_36px_-10px_rgba(0,0,0,0.4)]',
            'ring-1 ring-inset ring-white/20 dark:ring-white/5'
          )}
        >
          {NAV_ITEMS.map(({ icon: Icon, path, label }) => {
            const isActive = pathname === path || pathname?.startsWith(`${path}/`);

            return (
              <button
                key={path}
                onClick={() => router.push(path)}
                aria-current={isActive ? 'page' : undefined}
                className="relative flex h-[52px] flex-1 flex-col items-center justify-center gap-[3px] rounded-full transition-transform duration-150 active:scale-95 group"
              >
                {isActive && (
                  <motion.span
                    layoutId="dock-active"
                    className="absolute inset-0 rounded-full bg-primary/10 dark:bg-primary/20"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.5 : 1.8}
                  className={cn(
                    'relative z-10 transition-colors duration-300',
                    isActive ? 'text-primary' : 'text-neutral-400 group-active:text-neutral-900 dark:group-active:text-white'
                  )}
                />
                <span
                  className={cn(
                    'relative z-10 text-[10px] font-bold leading-none tracking-wide transition-colors duration-300',
                    isActive ? 'text-primary' : 'text-neutral-400 group-active:text-neutral-900 dark:group-active:text-white'
                  )}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Bouton d'action principale "Elite" */}
        <button
          onClick={() => router.push('/create')}
          aria-label="Nouveau projet"
          className={cn(
            'group relative flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full bg-primary text-white',
            'shadow-[0_12px_28px_-8px_rgba(22,143,255,0.7),inset_0_1.5px_0_rgba(255,255,255,0.4)]',
            'transition-all duration-300 active:scale-90 active:brightness-110'
          )}
        >
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
          <Plus
            size={28}
            strokeWidth={3}
            className="relative z-10 transition-transform duration-500 ease-out group-active:rotate-90"
          />
        </button>
      </div>
    </nav>
  );
}
