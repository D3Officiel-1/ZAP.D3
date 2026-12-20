'use client';

import { useEffect } from 'react';

/**
 * PWAHandler — Gardien de l'expérience native.
 * Enregistre le Service Worker et signale le mode « application installée ».
 *
 * Correction : l'événement `load` est souvent déjà passé quand ce composant
 * se monte (navigation côté client). L'ancienne version attendait un `load`
 * qui n'arrivait jamais et le Service Worker n'était alors pas enregistré.
 */
export function PWAHandler() {
  useEffect(() => {
    // 1. Service Worker
    let cleanupLoad: (() => void) | undefined;

    if ('serviceWorker' in navigator) {
      const register = () => {
        navigator.serviceWorker.register('/sw.js').catch((error) => {
          console.error('D3 ServiceWorker error:', error);
        });
      };

      if (document.readyState === 'complete') {
        register();
      } else {
        window.addEventListener('load', register, { once: true });
        cleanupLoad = () => window.removeEventListener('load', register);
      }
    }

    // 2. Mode « standalone » : exposé en attribut pour pouvoir styler (data-standalone="true")
    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    const apply = () => {
      document.documentElement.dataset.standalone = String(
        mediaQuery.matches || (navigator as any).standalone === true
      );
    };
    apply();
    mediaQuery.addEventListener('change', apply);

    return () => {
      cleanupLoad?.();
      mediaQuery.removeEventListener('change', apply);
    };
  }, []);

  return null;
}