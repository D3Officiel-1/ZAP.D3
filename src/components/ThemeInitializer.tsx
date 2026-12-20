'use client';

import { useEffect } from 'react';
import { getSavedAppearance, getSavedAccentColor, applyTheme } from '@/lib/theme';

/**
 * Initialise le thème et la couleur d'accent au chargement de l'application
 * pour éviter les flashs visuels.
 */
export function ThemeInitializer() {
  useEffect(() => {
    const mode = getSavedAppearance();
    const accent = getSavedAccentColor();
    applyTheme(mode, accent);

    // Écouter les changements de préférence système si mode 'system'
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      if (getSavedAppearance() === 'system') {
        applyTheme('system', getSavedAccentColor());
      }
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return null;
}
