'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Home, PieChart, CreditCard, User, Plus } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { icon: Home, path: '/home', label: 'Accueil' },
  { icon: PieChart, path: '/stats', label: 'Analyses' },
  { icon: CreditCard, path: '/history', label: 'Mouvements' },
  { icon: User, path: '/profile', label: 'Profil' },
] as const;

/**
 * NavigationDock — barre flottante « verre » façon iOS.
 * Une capsule translucide pour les onglets, un bouton rond séparé pour l'action principale.
 */
export function NavigationDock() {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigation principale"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] px-4 pb-[calc(env(safe-area-inset-bottom)+8px)]"
    >
      {/* Dégradé discret pour que le contenu s'efface sous la barre */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#F2F2F7] via-[#F2F2F7]/70 to-transparent" />

      <div className="pointer-events-auto relative mx-auto flex max-w-md items-center gap-3">
        {/* Capsule d'onglets */}
        <div
          className={cn(
            'flex flex-1 items-center rounded-full p-1',
            'bg-white/70 backdrop-blur-2xl backdrop-saturate-[180%]',
            'shadow-[0_0_0_0.5px_rgba(0,0,0,0.08),0_10px_30px_-8px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.9)]'
          )}
        >
          {NAV_ITEMS.map(({ icon: Icon, path, label }) => {
            const isActive = pathname === path || pathname?.startsWith(`${path}/`);

            return (
              <button
                key={path}
                onClick={() => router.push(path)}
                aria-current={isActive ? 'page' : undefined}
                className="relative flex h-[52px] flex-1 flex-col items-center justify-center gap-[3px] rounded-full transition-transform duration-150 active:scale-95"
              >
                {isActive && (
                  <motion.span
                    layoutId="dock-active"
                    className="absolute inset-0 rounded-full bg-black/[0.06]"
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <Icon
                  size={22}
                  strokeWidth={isActive ? 2.3 : 1.9}
                  className={cn('relative z-10 transition-colors duration-200', isActive ? 'text-primary' : 'text-[#8E8E93]')}
                />
                <span
                  className={cn(
                    'relative z-10 text-[10px] font-medium leading-none tracking-[0.01em] transition-colors duration-200',
                    isActive ? 'text-primary' : 'text-[#8E8E93]'
                  )}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Action principale */}
        <button
          onClick={() => router.push('/create')}
          aria-label="Nouveau projet"
          className={cn(
            'group flex h-[60px] w-[60px] shrink-0 items-center justify-center rounded-full bg-primary text-white',
            'shadow-[0_10px_24px_-6px_rgba(22,143,255,0.65),inset_0_1px_0_rgba(255,255,255,0.35)]',
            'transition-transform duration-200 active:scale-90'
          )}
        >
          <Plus
            size={26}
            strokeWidth={2.6}
            className="transition-transform duration-300 ease-out group-active:rotate-90"
          />
        </button>
      </div>
    </nav>
  );
}