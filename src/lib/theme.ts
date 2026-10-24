'use client';

import { useEffect } from 'react';

export interface ThemeColors {
  primary: string;
  background: string;
}

export const defaultColors: Readonly<ThemeColors> = {
  primary: '#FF9500',
  background: '#FFFFFF',
};

export function ThemeUpdater() {
  useEffect(() => {
    const root = document.documentElement;
    // Orange Apple Theme (HSL)
    root.style.setProperty('--primary', '30 100% 50%');
    root.style.setProperty('--background', '0 0% 100%');
  }, []);

  return null;
}

export const getThemeColors = () => defaultColors;
export const saveThemeColors = (colors: ThemeColors) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('app-theme-colors', JSON.stringify(colors));
  }
};

export const applyTheme = (colors: ThemeColors) => {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  // Dynamic application would require more complex HSL calculation
  // For now, we stick to the primary orange Lab Lab theme.
};
