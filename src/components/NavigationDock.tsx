'use client';

import React from 'react';
import { Home, PieChart, CreditCard, User, Plus } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

/**
 * NavigationDock - Barre de navigation basse réutilisable.
 * Gère l'état actif des icônes et centralise les redirections.
 */
export function NavigationDock() {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { icon: Home, path: '/home', label: 'Accueil' },
    { icon: PieChart, path: '/stats', label: 'Stats' },
    { type: 'spacer' }, // Espace pour le bouton central
    { icon: CreditCard, path: '/history', label: 'Historique' },
    { icon: User, path: '/profile', label: 'Profil' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100] bg-white border-t border-neutral-100 px-6 pt-5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="max-w-md mx-auto flex items-center justify-between relative">
        {navItems.map((item, idx) => {
          if (item.type === 'spacer') {
            return (
              <div key="action-btn" className="-mt-14">
                <button 
                  onClick={() => router.push('/create')}
                  className="h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center active:scale-90 transition-all border-[8px] border-white shadow-none"
                >
                  <Plus size={28} strokeWidth={3} />
                </button>
              </div>
            );
          }

          const Icon = item.icon!;
          const isActive = pathname === item.path;

          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={cn(
                "flex items-center justify-center transition-all active:scale-90",
                isActive ? "text-primary" : "text-neutral-300"
              )}
            >
              <Icon size={26} strokeWidth={2.5} />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
