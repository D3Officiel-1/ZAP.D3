'use client';

/**
 * Gestionnaire de Thème Statique Elite.
 * Ce fichier ne manipule plus directement le document pour éviter les conflits d'immersion iOS.
 */

export interface ThemeColors {
  primary: string;
  background: string;
}

export const defaultColors: Readonly<ThemeColors> = {
  primary: '#168FFF',
  background: '#FFFFFF',
};

export const getThemeColors = (): ThemeColors => defaultColors;
export const applyTheme = () => {}; // Laissé vide pour maintenir la compatibilité des imports
export const saveThemeColors = () => {};
