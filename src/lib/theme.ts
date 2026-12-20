/**
 * Gestionnaire de thème D3 Épargne.
 * Modes d'apparence (clair / sombre / auto) et couleur d'accent.
 *
 * Fichier volontairement SANS 'use client' : il est importé à la fois par
 * le layout (serveur) et par les composants (client).
 */

export type AppearanceMode = 'light' | 'dark' | 'system';

export interface EliteColor {
  id: string;
  name: string;
  hsl: string; // Format : "H S% L%"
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
  const color = ELITE_COLORS.find((c) => c.id === savedId);
  return color ? color.hsl : ELITE_COLORS[0].hsl;
}

export function applyTheme(mode: AppearanceMode, accentHsl: string) {
  if (typeof window === 'undefined') return;

  const root = document.documentElement;

  // 1. Mode clair / sombre.
  //    On pose TOUJOURS l'une des deux classes : sans `.light`, le CSS sombre automatique
  //    (prefers-color-scheme) reprenait le dessus quand l'appareil est en sombre.
  const isDark =
    mode === 'system' ? window.matchMedia('(prefers-color-scheme: dark)').matches : mode === 'dark';
  root.classList.toggle('dark', isDark);
  root.classList.toggle('light', !isDark);

  // 2. Couleur d'accent (suit aussi l'anneau de focus)
  root.style.setProperty('--primary', accentHsl);
  root.style.setProperty('--ring', accentHsl);

  // 3. Sauvegarde
  localStorage.setItem(THEME_STORAGE_KEY, mode);
  const colorId = ELITE_COLORS.find((c) => c.hsl === accentHsl)?.id || 'blue';
  localStorage.setItem(COLOR_STORAGE_KEY, colorId);
}

/**
 * Script inline exécuté AVANT le premier affichage : plus aucun flash
 * de mauvais thème ou de mauvaise couleur au chargement.
 */
export const themeInitScript = `(function(){try{
var m=localStorage.getItem('${THEME_STORAGE_KEY}')||'system';
var d=m==='dark'||(m==='system'&&window.matchMedia('(prefers-color-scheme: dark)').matches);
var r=document.documentElement;
r.classList.toggle('dark',d);r.classList.toggle('light',!d);
var map=${JSON.stringify(Object.fromEntries(ELITE_COLORS.map((c) => [c.id, c.hsl])))};
var c=map[localStorage.getItem('${COLOR_STORAGE_KEY}')];
if(c){r.style.setProperty('--primary',c);r.style.setProperty('--ring',c);}
}catch(e){}})();`;