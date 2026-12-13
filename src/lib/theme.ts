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

/**
 * Convertit une couleur hexadécimale en composantes HSL pour CSS Variables.
 */
function hexToHsl(hex: string) {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  } else {
    return null;
  }
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s, l = (max + min) / 2;
  if (max === min) {
    h = s = 0;
  } else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { 
    h: Math.round(h * 360), 
    s: Math.round(s * 100), 
    l: Math.round(l * 100) 
  };
}

export const applyTheme = (colors: ThemeColors) => {
  if (typeof window === 'undefined') return;
  const root = document.documentElement;
  const hsl = hexToHsl(colors.primary);
  
  if (hsl) {
    const hslString = `${hsl.h} ${hsl.s}% ${hsl.l}%`;
    root.style.setProperty('--primary', hslString);
    root.style.setProperty('--ring', hslString);
    
    // Ajout d'une classe pour les styles spécifiques si nécessaire
    root.setAttribute('data-theme-color', colors.primary);
  }
};

export function ThemeUpdater() {
  useEffect(() => {
    const stored = localStorage.getItem('app-theme-colors');
    if (stored) {
      try {
        const colors = JSON.parse(stored);
        applyTheme(colors);
      } catch (e) {
        applyTheme(defaultColors);
      }
    } else {
      applyTheme(defaultColors);
    }
  }, []);

  return null;
}

export const getThemeColors = (): ThemeColors => {
  if (typeof window === 'undefined') return defaultColors;
  const stored = localStorage.getItem('app-theme-colors');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      return defaultColors;
    }
  }
  return defaultColors;
};

export const saveThemeColors = (colors: ThemeColors) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('app-theme-colors', JSON.stringify(colors));
  }
};
