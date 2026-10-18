'use client';

import { useEffect } from 'react';

/* -------------------------------------------------------------------------- */
/* Types and constants                                                        */
/* -------------------------------------------------------------------------- */

export interface ThemeColors {
  primary: string;
  background: string;
}

interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

const STORAGE_KEYS = {
  theme: 'app-theme-colors',
  visualEffects: 'app-visual-effects',
  privacy: 'app-privacy-mode',
  totalPrivacy: 'app-total-privacy',
} as const;

const CSS = {
  primary: '--primary',
  primaryForeground: '--primary-foreground',
  background: '--background',
  foreground: '--foreground',
  accent: '--accent',
  accentForeground: '--accent-foreground',
  card: '--card',
  cardForeground: '--card-foreground',
  secondary: '--secondary',
  secondaryForeground: '--secondary-foreground',
  muted: '--muted',
  mutedForeground: '--muted-foreground',
  border: '--border',
  input: '--input',
  ring: '--ring',
  popover: '--popover',
  popoverForeground: '--popover-foreground',
  glassBackground: '--glass-background',
  glassBorder: '--glass-border',
  glassShadow: '--glass-shadow',
} as const;

const CLASS_NAMES = {
  reduceMotion: 'reduce-motion',
  privacy: 'privacy-mode-active',
  totalPrivacy: 'total-privacy-blur',
} as const;

export const defaultColors: Readonly<ThemeColors> = {
  primary: '#FF9500',
  background: '#FFFFFF',
};

const FALLBACK_HSL = '0 0% 98%';
const WHITE_HSL = '0 0% 100%';
const BLACK_HSL = '0 0% 0%';

/* -------------------------------------------------------------------------- */
/* Safe storage                                                                */
/* -------------------------------------------------------------------------- */

const safeGetItem = (key: string): string | null => {
  if (typeof window === 'undefined') return null;

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const safeSetItem = (key: string, value: string): boolean => {
  if (typeof window === 'undefined') return false;

  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

/**
 * Persists a theme without trusting caller-provided data.
 * Returns false when storage is unavailable.
 */
export const saveThemeColors = (colors: ThemeColors): boolean => {
  const normalized = normalizeThemeColors(colors);

  if (!normalized) return false;

  return safeSetItem(STORAGE_KEYS.theme, JSON.stringify(normalized));
};

/* -------------------------------------------------------------------------- */
/* Color parsing                                                               */
/* -------------------------------------------------------------------------- */

/**
 * Accepts #RGB, #RRGGBB and #RRGGBBAA.
 * Alpha is ignored because theme tokens use opaque colors.
 */
const normalizeHex = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;

  const hex = value.trim().replace(/^#/, '');

  if (/^[0-9a-fA-F]{3}$/.test(hex)) {
    return (
      '#' +
      hex
        .split('')
        .map((character) => character + character)
        .join('')
        .toUpperCase()
    );
  }

  if (/^[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?$/.test(hex)) {
    return `#${hex.slice(0, 6).toUpperCase()}`;
  }

  return null;
};

const normalizeThemeColors = (
  value: unknown,
): ThemeColors | null => {
  if (!value || typeof value !== 'object') return null;

  const candidate = value as Record<string, unknown>;
  const primary = normalizeHex(candidate.primary);
  const background = normalizeHex(candidate.background);

  if (!primary || !background) return null;

  return { primary, background };
};

const hexToRgb = (hex: string): RGB => {
  const normalized = normalizeHex(hex);

  if (!normalized) {
    throw new TypeError('Invalid HEX color.');
  }

  const value = normalized.slice(1);

  return {
    r: parseInt(value.slice(0, 2), 16),
    g: parseInt(value.slice(2, 4), 16),
    b: parseInt(value.slice(4, 6), 16),
  };
};

const rgbToHsl = ({ r, g, b }: RGB): HSL => {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;

  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = delta / (1 - Math.abs(2 * l - 1));

    switch (max) {
      case red:
        h = 60 * (((green - blue) / delta) % 6);
        break;
      case green:
        h = 60 * ((blue - red) / delta + 2);
        break;
      default:
        h = 60 * ((red - green) / delta + 4);
    }
  }

  return {
    h: ((h % 360) + 360) % 360,
    s: s * 100,
    l: l * 100,
  };
};

const hslToRgb = ({ h, s, l }: HSL): RGB => {
  const hue = ((h % 360) + 360) % 360;
  const saturation = Math.max(0, Math.min(100, s)) / 100;
  const lightness = Math.max(0, Math.min(100, l)) / 100;

  const chroma =
    (1 - Math.abs(2 * lightness - 1)) * saturation;

  const x =
    chroma * (1 - Math.abs(((hue / 60) % 2) - 1));

  const m = lightness - chroma / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (hue < 60) [r, g, b] = [chroma, x, 0];
  else if (hue < 120) [r, g, b] = [x, chroma, 0];
  else if (hue < 180) [r, g, b] = [0, chroma, x];
  else if (hue < 240) [r, g, b] = [0, x, chroma];
  else if (hue < 300) [r, g, b] = [x, 0, chroma];
  else [r, g, b] = [chroma, 0, x];

  return {
    r: Math.round((r + m) * 255),
    g: Math.round((g + m) * 255),
    b: Math.round((b + m) * 255),
  };
};

/**
 * Returns the HSL notation expected by standard shadcn/ui CSS variables:
 * "24 100% 50%", not "hsl(24 100% 50%)".
 */
export const hexToHsl = (hex: string): string => {
  const { h, s, l } = rgbToHsl(hexToRgb(hex));

  return `${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%`;
};

export const hslToHex = (hsl: string): string => {
  const match = hsl.trim().match(
    /^(-?\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%$/,
  );

  if (!match) {
    throw new TypeError('Invalid HSL value.');
  }

  const [, hue, saturation, lightness] = match;

  const rgb = hslToRgb({
    h: Number(hue),
    s: Number(saturation),
    l: Number(lightness),
  });

  return (
    '#' +
    [rgb.r, rgb.g, rgb.b]
      .map((channel) => channel.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
};

/* -------------------------------------------------------------------------- */
/* Color adjustment and accessibility                                         */
/* -------------------------------------------------------------------------- */

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export const adjustColor = (
  hex: string,
  amount: number,
): string => {
  const hsl = rgbToHsl(hexToRgb(hex));

  return hslToHex(
    `${Math.round(hsl.h)} ${Math.round(hsl.s)}% ${Math.round(
      clamp(hsl.l + amount, 0, 100),
    )}%`,
  );
};

const relativeLuminance = (hex: string): number => {
  const { r, g, b } = hexToRgb(hex);

  const linearize = (channel: number) => {
    const value = channel / 255;

    return value <= 0.04045
      ? value / 12.92
      : ((value + 0.055) / 1.055) ** 2.4;
  };

  return (
    0.2126 * linearize(r) +
    0.7152 * linearize(g) +
    0.0722 * linearize(b)
  );
};

const contrastRatio = (first: string, second: string): number => {
  const a = relativeLuminance(first);
  const b = relativeLuminance(second);

  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

/**
 * Selects whichever of black and white offers better WCAG contrast.
 */
const getContrastingTextColor = (backgroundHex: string): string => {
  const blackContrast = contrastRatio(backgroundHex, '#000000');
  const whiteContrast = contrastRatio(backgroundHex, '#FFFFFF');

  return blackContrast >= whiteContrast ? BLACK_HSL : WHITE_HSL;
};

/* -------------------------------------------------------------------------- */
/* CSS utilities                                                               */
/* -------------------------------------------------------------------------- */

const setCssVar = (
  root: HTMLElement,
  name: string,
  value: string,
): void => {
  if (root.style.getPropertyValue(name) !== value) {
    root.style.setProperty(name, value);
  }
};

const setRootClass = (
  root: HTMLElement,
  name: string,
  enabled: boolean,
): void => {
  if (root.classList.contains(name) !== enabled) {
    root.classList.toggle(name, enabled);
  }
};

/* -------------------------------------------------------------------------- */
/* Theme application                                                           */
/* -------------------------------------------------------------------------- */

export const applyTheme = (themeColors: ThemeColors): void => {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const colors = normalizeThemeColors(themeColors);

  const safeColors = colors ?? { ...defaultColors };

  const primary = safeColors.primary;
  const background = safeColors.background;

  const primaryHsl = hexToHsl(primary);
  const backgroundHsl = hexToHsl(background);

  const backgroundLuminance = relativeLuminance(background);
  const isDarkBackground = backgroundLuminance < 0.179;

  const surfaceOffset = isDarkBackground ? 5 : -5;

  const accent = adjustColor(background, surfaceOffset);
  const card = adjustColor(background, isDarkBackground ? 3 : -3);
  const secondary = adjustColor(background, isDarkBackground ? 7 : -7);
  const muted = adjustColor(background, isDarkBackground ? 7 : -7);
  const border = adjustColor(background, isDarkBackground ? 12 : -12);

  const tokens: Record<string, string> = {
    [CSS.primary]: primaryHsl,
    [CSS.primaryForeground]: getContrastingTextColor(primary),
    [CSS.background]: backgroundHsl,
    [CSS.foreground]: getContrastingTextColor(background),
    [CSS.accent]: hexToHsl(accent),
    [CSS.accentForeground]: getContrastingTextColor(accent),
    [CSS.card]: hexToHsl(card),
    [CSS.cardForeground]: getContrastingTextColor(card),
    [CSS.secondary]: hexToHsl(secondary),
    [CSS.secondaryForeground]: getContrastingTextColor(secondary),
    [CSS.muted]: hexToHsl(muted),
    [CSS.mutedForeground]: getContrastingTextColor(muted),
    [CSS.border]: hexToHsl(border),
    [CSS.input]: hexToHsl(border),
    [CSS.ring]: primaryHsl,
    [CSS.popover]: hexToHsl(card),
    [CSS.popoverForeground]: getContrastingTextColor(card),
  };

  Object.entries(tokens).forEach(([name, value]) => {
    setCssVar(root, name, value);
  });

  /*
   * Liquid Glass tokens.
   */
  const foreground = getContrastingTextColor(background);
  const foregroundHex =
    foreground === BLACK_HSL ? '#000000' : '#FFFFFF';

  const { r, g, b } = hexToRgb(background);
  const fg = hexToRgb(foregroundHex);

  setCssVar(
    root,
    CSS.glassBackground,
    `rgba(${r}, ${g}, ${b}, 0.72)`,
  );

  setCssVar(
    root,
    CSS.glassBorder,
    `rgba(${fg.r}, ${fg.g}, ${fg.b}, 0.14)`,
  );

  setCssVar(
    root,
    CSS.glassShadow,
    isDarkBackground
      ? '0 8px 32px rgba(0, 0, 0, 0.28)'
      : '0 8px 32px rgba(0, 0, 0, 0.08)',
  );
};

/* -------------------------------------------------------------------------- */
/* Theme loading                                                               */
/* -------------------------------------------------------------------------- */

export const getThemeColors = (): ThemeColors => {
  const stored = safeGetItem(STORAGE_KEYS.theme);

  if (!stored) return { ...defaultColors };

  try {
    const parsed: unknown = JSON.parse(stored);
    const colors = normalizeThemeColors(parsed);

    return colors ?? { ...defaultColors };
  } catch {
    return { ...defaultColors };
  }
};

/* -------------------------------------------------------------------------- */
/* Visual effects                                                              */
/* -------------------------------------------------------------------------- */

export const applyVisualEffects = (enabled: boolean): void => {
  if (typeof document === 'undefined') return;

  setRootClass(
    document.documentElement,
    CLASS_NAMES.reduceMotion,
    !enabled,
  );
};

/* -------------------------------------------------------------------------- */
/* Privacy settings                                                            */
/* -------------------------------------------------------------------------- */

const applyPrivacyMode = (): void => {
  if (typeof document === 'undefined') return;

  const enabled = safeGetItem(STORAGE_KEYS.privacy) === 'true';

  setRootClass(
    document.documentElement,
    CLASS_NAMES.privacy,
    enabled,
  );
};

const isTotalPrivacyEnabled = (): boolean =>
  safeGetItem(STORAGE_KEYS.totalPrivacy) === 'true';

const applyTotalPrivacy = (shouldBlur: boolean): void => {
  if (typeof document === 'undefined') return;

  setRootClass(
    document.documentElement,
    CLASS_NAMES.totalPrivacy,
    shouldBlur && isTotalPrivacyEnabled(),
  );
};

/* -------------------------------------------------------------------------- */
/* Theme updater                                                               */
/* -------------------------------------------------------------------------- */

export function ThemeUpdater() {
  useEffect(() => {
    const root = document.documentElement;

    const updateTheme = () => {
      applyTheme(getThemeColors());
    };

    const updateVisualEffects = () => {
      const enabled = safeGetItem(STORAGE_KEYS.visualEffects) !== 'false';

      applyVisualEffects(enabled);
    };

    const updatePrivacy = () => {
      applyPrivacyMode();
    };

    const handleBlur = () => {
      applyTotalPrivacy(true);
    };

    const handleFocus = () => {
      applyTotalPrivacy(false);
    };

    const handleVisibilityChange = () => {
      applyTotalPrivacy(document.visibilityState === 'hidden');
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === STORAGE_KEYS.theme) {
        updateTheme();
      }

      if (
        event.key === null ||
        event.key === STORAGE_KEYS.visualEffects
      ) {
        updateVisualEffects();
      }

      if (
        event.key === null ||
        event.key === STORAGE_KEYS.privacy
      ) {
        updatePrivacy();
      }

      if (
        event.key === null ||
        event.key === STORAGE_KEYS.totalPrivacy
      ) {
        if (!isTotalPrivacyEnabled()) {
          applyTotalPrivacy(false);
        } else {
          applyTotalPrivacy(
            document.visibilityState === 'hidden',
          );
        }
      }
    };

    // Initialize preferences.
    updateTheme();
    updateVisualEffects();
    updatePrivacy();

    applyTotalPrivacy(document.visibilityState === 'hidden');

    // Register listeners once and clean them up on unmount.
    window.addEventListener('blur', handleBlur);
    window.addEventListener('focus', handleFocus);
    window.addEventListener('storage', handleStorage);

    document.addEventListener(
      'visibilitychange',
      handleVisibilityChange,
    );

    return () => {
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('storage', handleStorage);

      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );

      setRootClass(root, CLASS_NAMES.totalPrivacy, false);
    };
  }, []);

  return null;
}
