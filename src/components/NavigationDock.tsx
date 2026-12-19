'use client';

import React from 'react';
import { Home, PieChart, CreditCard, User, Plus } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

/**
 * NavigationDock - Barre de navigation "Apple Signature".
 * Utilise des matériaux translucides, des flous profonds et respecte les Safe Areas.
 */
export function NavigationDock() {
  const router = useRouter();
  const pathname = usePathname();

  const navItems = [
    { icon: Home, path: '/home', label: 'Accueil' },
    { icon: PieChart, path: '/stats', label: 'Analyses' },
    { type: 'spacer' }, // Espace pour l'Action Button central
    { icon: CreditCard, path: '/history', label: 'Mouvements' },
    { icon: User, path: '/profile', label: 'Profil' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-[100]">
      {/* Fond Translucide (Glassmorphism) */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-2xl backdrop-saturate-[180%] border-t border-black/[0.05]" />
      
      <div className="relative max-w-md mx-auto flex items-center justify-between px-6 pt-2 pb-[calc(env(safe-area-inset-bottom)+8px)]">
        {navItems.map((item, idx) => {
          if (item.type === 'spacer') {
            return (
              <div key="action-btn-wrapper" className="relative flex flex-col items-center justify-end h-12 w-14">
                <button 
                  onClick={() => router.push('/create')}
                  aria-label="Nouveau Projet"
                  className="absolute -top-7 h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center shadow-[0_8px_20px_rgba(22,143,255,0.3)] border-[4px] border-white active:scale-90 transition-all group"
                >
                  <Plus size={28} strokeWidth={3} className="group-active:rotate-90 transition-transform duration-300" />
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
                "flex flex-col items-center justify-center gap-1 w-14 h-12 transition-all duration-200 active:scale-90",
                isActive ? "text-primary" : "text-neutral-400"
              )}
            >
              <div className="relative">
                <Icon size={23} strokeWidth={isActive ? 2.5 : 2} />
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-primary animate-in fade-in zoom-in duration-300" />
                )}
              </div>
              <span className={cn(
                "text-[10px] font-medium tracking-tight",
                isActive ? "text-primary" : "text-neutral-400"
              )}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
