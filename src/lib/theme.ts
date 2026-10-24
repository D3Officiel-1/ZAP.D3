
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

// Simplified for the new Math context
export function ThemeUpdater() {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--primary', '30 100% 50%');
    root.style.setProperty('--background', '0 0% 100%');
  }, []);

  return null;
}

export const getThemeColors = () => defaultColors;
export const saveThemeColors = () => true;
export const applyTheme = () => {};
