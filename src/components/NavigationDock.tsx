'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'framer-motion';
import { Home, PieChart, Briefcase, User, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

/* =========================================================
   NAVIGATION DOCK — iOS 27
   Capsule Liquid Glass flottante + action principale.
   Sobre, fluide, accessible.
   ========================================================= */

const NAV_ITEMS = [
  { icon: Home, path: '/home', label: 'Accueil' },
  { icon: PieChart, path: '/stats', label: 'Analyses' },
  { icon: Briefcase, path: '/projects', label: 'Coffres' },
  { icon: User, path: '/profile', label: 'Profil' },
] as const;

/** Écrans plein format où le dock ne doit pas apparaître. */
const HIDDEN_ON = ['/create', '/login', '/onboarding', '/auth'];

/** Retourne true quand le clavier virtuel est ouvert (le dock se masque alors). */
function useKeyboardOpen() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const vv = window.visualViewport;
    if (!vv) return;

    const onResize = () => {
      // Si la hauteur de la zone d'affichage visuelle est nettement inférieure 
      // à la hauteur de la fenêtre, le clavier est probablement ouvert.
      setOpen(window.innerHeight - vv.height > 150);
    };
    
    vv.addEventListener('resize', onResize);
    return () => vv.removeEventListener('resize', onResize);
  }, []);

  return open;
}

function haptic() {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(6);
    } catch (e) {
      // Ignoré sur les navigateurs qui ne supportent pas encore l'API vibration sans interaction utilisateur
    }
  }
}

export function NavigationDock() {
  const pathname = usePathname() ?? '';
  const reduceMotion = useReducedMotion();
  const keyboardOpen = useKeyboardOpen();

  // On masque le dock si le clavier est ouvert ou si on est sur une page spécifique
  const hidden =
    keyboardOpen || HIDDEN_ON.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const spring = reduceMotion
    ? { duration: 0 }
    : { type: 'spring' as const, stiffness: 420, damping: 34, mass: 0.8 };

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.nav
          aria-label="Navigation principale"
          initial={reduceMotion ? false : { y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { y: 90, opacity: 0 }}
          transition={spring}
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] px-4 pb-[calc(env(safe-area-inset-bottom,0px)+12px)]"
        >
          {/* Voile de lisibilité sous le dock pour garantir le contraste sur tous les fonds */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background via-background/70 to-transparent"
          />

          <div className="pointer-events-auto relative mx-auto flex max-w-[420px] items-center gap-2.5">
            {/* Capsule d'onglets Liquid Glass */}
            <LayoutGroup id="dock">
              <ul className="liquid-glass m-0 flex flex-1 list-none items-center rounded-full p-1.5 overflow-hidden">
                {NAV_ITEMS.map(({ icon: Icon, path, label }) => {
                  const isActive = pathname === path || pathname.startsWith(`${path}/`);

                  return (
                    <li key={path} className="flex-1">
                      <Link
                        href={path}
                        onClick={haptic}
                        aria-current={isActive ? 'page' : undefined}
                        className="press group relative flex h-[50px] w-full flex-col items-center justify-center gap-[3px] rounded-full"
                      >
                        {isActive && (
                          <motion.span
                            layoutId="dock-active"
                            transition={spring}
                            className="absolute inset-0 rounded-full bg-[rgba(120,120,128,0.12)]"
                          />
                        )}

                        <Icon
                          size={22}
                          strokeWidth={isActive ? 2.2 : 1.7}
                          aria-hidden
                          className={cn(
                            'relative z-10 transition-colors duration-200',
                            isActive
                              ? 'text-primary'
                              : 'text-neutral-400 group-active:text-neutral-900 dark:group-active:text-white'
                          )}
                        />
                        <span
                          className={cn(
                            'relative z-10 text-[10px] font-bold leading-none tracking-[0.01em] transition-colors duration-200',
                            isActive
                              ? 'text-primary'
                              : 'text-neutral-400 group-active:text-neutral-900 dark:group-active:text-white'
                          )}
                        >
                          {label}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </LayoutGroup>

            {/* Action principale Elite */}
            <Link
              href="/create"
              onClick={haptic}
              aria-label="Nouveau projet"
              className={cn(
                'press group relative flex h-[58px] w-[58px] shrink-0 items-center justify-center rounded-full',
                'bg-gradient-to-b from-[#2C9BFF] to-[#0A6FE0] text-white',
                'shadow-[0_12px_28px_-8px_rgba(22,143,255,0.7),inset_0_0.5px_0_rgba(255,255,255,0.4)]'
              )}
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
              <Plus
                size={26}
                strokeWidth={2.8}
                aria-hidden
                className="relative z-10 transition-transform duration-300 ease-out group-active:rotate-90"
              />
            </Link>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}