'use client';

/**
 * Gestionnaire de Thème Dynamique Elite.
 * Gère les accents de couleur et les modes d'apparence.
 */

export type AppearanceMode = 'light' | 'dark' | 'system';

export interface EliteColor {
  id: string;
  name: string;
  hsl: string; // Format: "H S% L%"
}

export const ELITE_COLORS: EliteColor[] = [
  { id: 'blue', name: 'Bleu Elite', hsl: '209 100% 54%' },
  { id: 'emerald', name: 'Émeraude', hsl: '142 70% 45%' },
  { id: 'orange', name: 'Sunset', hsl: '24 95% 53%' },
  { id: 'rose', name: 'Passion', hsl: '346 84% 61%' },
  { id: 'purple', name: 'Royal', hsl: '262 83% 58%' },
];

const THEME_STORAGE_KEY = 'elite-appearance-mode';
const COLOR_STORAGE_KEY = 'elite-accent-color';

export function getSavedAppearance(): AppearanceMode {
  if (typeof window === 'undefined') return 'system';
  return (localStorage.getItem(THEME_STORAGE_KEY) as AppearanceMode) || 'system';
}

export function getSavedAccentColor(): string {
  if (typeof window === 'undefined') return ELITE_COLORS[0].hsl;
  const savedId = localStorage.getItem(COLOR_STORAGE_KEY);
  const color = ELITE_COLORS.find(c => c.id === savedId);
  return color ? color.hsl : ELITE_COLORS[0].hsl;
}

export function applyTheme(mode: AppearanceMode, accentHsl: string) {
  if (typeof window === 'undefined') return;

  const root = document.documentElement;
  
  // 1. Appliquer le mode (Clair / Sombre)
  if (mode === 'system') {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.toggle('dark', isDark);
  } else {
    root.classList.toggle('dark', mode === 'dark');
  }

  // 2. Appliquer l'accent de couleur
  root.style.setProperty('--primary', accentHsl);
  
  // Sauvegarder
  localStorage.setItem(THEME_STORAGE_KEY, mode);
  const colorId = ELITE_COLORS.find(c => c.hsl === accentHsl)?.id || 'blue';
  localStorage.setItem(COLOR_STORAGE_KEY, colorId);
}
