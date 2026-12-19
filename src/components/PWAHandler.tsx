'use client';

import { useEffect } from 'react';

/**
 * PWAHandler — Gardien de l'expérience native.
 * Gère l'enregistrement du Service Worker et les interactions système PWA.
 */
export function PWAHandler() {
  useEffect(() => {
    if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
      // Enregistrement silencieux du Service Worker
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            console.log('D3 ServiceWorker ready:', registration.scope);
          })
          .catch((error) => {
            console.error('D3 ServiceWorker error:', error);
          });
      });
    }

    // Gestion du mode "Standalone" (PWA installée)
    const handleDisplayModeChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        console.log('D3 Mode: Standalone (App)');
        // On peut ici déclencher des comportements spécifiques au mode application
      }
    };

    const mediaQuery = window.matchMedia('(display-mode: standalone)');
    mediaQuery.addEventListener('change', handleDisplayModeChange);

    return () => {
      mediaQuery.removeEventListener('change', handleDisplayModeChange);
    };
  }, []);

  return null;
}
