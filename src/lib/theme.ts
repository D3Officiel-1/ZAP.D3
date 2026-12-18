'use client';

import { useEffect } from 'react';

export interface ThemeColors {
  primary: string;
  background: string;
}

export const defaultColors: Readonly<ThemeColors> = {
  primary: '#168FFF',
  background: '#FFFFFF',
};

/**
 * Thème fixe Bleu, Blanc, Jaune.
 * La personnalisation a été supprimée à la demande de l'utilisateur.
 */
export const applyTheme = () => {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  
  // Force les valeurs Bleu D3
  root.style.setProperty('--primary', '209 100% 54%');
  root.style.setProperty('--ring', '209 100% 54%');
  root.style.setProperty('--accent', '56 100% 50%'); // Jaune
};

export function ThemeUpdater() {
  useEffect(() => {
    applyTheme();
  }, []);

  return null;
}

export const getThemeColors = (): ThemeColors => defaultColors;
export const saveThemeColors = () => {};