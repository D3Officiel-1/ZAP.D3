'use client';

import React, { useEffect, useState } from 'react';
import { Wallet, TrendingUp, RefreshCcw, ChevronsUpDown, Check } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';
import {
  IOS_FONT,
  haptic,
  NavBar,
  LargeTitle,
  Group,
  SettingsRow,
  IOSSwitch,
  BiometricSheet,
  useScrolled,
  type BioStep,
} from '@/components/ios-ui';
import { registerBiometrics } from '@/lib/webauthn';
import {
  applyTheme,
  getSavedAppearance,
  getSavedAccentColor,
  ELITE_COLORS,
  type AppearanceMode,
} from '@/lib/theme';
import { cn } from '@/lib/utils';

/* =========================================================
   PRÉFÉRENCES SYSTÈME — iOS 27
   ========================================================= */

const STORAGE_KEYS = {
  advancedStats: 'app-advanced-stats',
  biometrics: 'app-biometrics',
} as const;

const CURRENCIES = ['FCFA', 'EUR', 'USD'];

const APPEARANCES: { id: AppearanceMode; label: string }[] = [
  { id: 'light', label: 'Clair' },
  { id: 'dark', label: 'Sombre' },
  { id: 'system', label: 'Auto' },
];

const PALETTES = {
  light: { bg: '#F2F2F7', card: '#FFFFFF' },
  dark: { bg: '#000000', card: '#1C1C1E' },
} as const;

/** Mini-aperçu d'un écran dans le mode choisi. */
function ThemePreview({ mode }: { mode: AppearanceMode }) {
  const Pane = ({ c }: { c: (typeof PALETTES)['light'] }) => (
    <div className="h-full w-full space-y-1.5 p-2" style={{ backgroundColor: c.bg }}>
      <div className="h-1.5 w-7 rounded-full" style={{ backgroundColor: 'hsl(var(--primary))' }} />
      <div className="h-4 rounded-[5px]" style={{ backgroundColor: c.card }} />
      <div className="h-4 rounded-[5px]" style={{ backgroundColor: c.card }} />
      <div className="h-4 rounded-[5px]" style={{ backgroundColor: c.card }} />
    </div>
  );

  if (mode === 'system') {
    return (
      <div className="flex h-full w-full">
        <div className="h-full w-1/2 overflow-hidden">
          <Pane c={PALETTES.light} />
        </div>
        <div className="h-full w-1/2 overflow-hidden">
          <div className="h-full w-[200%] -translate-x-1/2">
            <Pane c={PALETTES.dark} />
          </div>
        </div>
      </div>
    );
  }
  return <Pane c={PALETTES[mode]} />;
}

export default function SystemPreferencesPage() {
  const { toast } = useToast();
  const router = useRouter();
  const scrolled = useScrolled();
  const { currency, setCurrency } = useSavingsGoals();

  const [hydrated, setHydrated] = useState(false);
  const [advancedStats, setAdvancedStats] = useState(true);
  const [appearance, setAppearance] = useState<AppearanceMode>('system');
  const [accentColor, setAccentColor] = useState('');

  const [bioOpen, setBioOpen] = useState(false);
  const [bioStep, setBioStep] = useState<BioStep>('intro');

  useEffect(() => {
    setAdvancedStats(localStorage.getItem(STORAGE_KEYS.advancedStats) !== 'false');
    setAppearance(getSavedAppearance());
    setAccentColor(getSavedAccentColor());
    setHydrated(true);
  }, []);

  const handleThemeChange = (mode: AppearanceMode) => {
    if (mode === appearance) return;
    haptic('selection');
    setAppearance(mode);
    applyTheme(mode, accentColor);
  };

  const handleColorChange = (hsl: string) => {
    haptic('selection');
    setAccentColor(hsl);
    applyTheme(appearance, hsl);
  };

  const handleToggleStats = (val: boolean) => {
    setAdvancedStats(val);
    localStorage.setItem(STORAGE_KEYS.advancedStats, String(val));
  };

  const handleReenrollBio = () => {
    setBioStep('intro');
    setBioOpen(true);
  };

  const startBioSetup = async () => {
    setBioStep('scanning');
    const success = await registerBiometrics();
    if (success) {
      haptic('success');
      setBioStep('success');
      setTimeout(() => {
        setBioOpen(false);
        localStorage.setItem(STORAGE_KEYS.biometrics, 'true');
        toast({ title: 'Sécurité mise à jour' });
      }, 1100);
    } else {
      haptic('error');
      setBioStep('error');
    }
  };

  if (!hydrated) return null;

  const accentName = ELITE_COLORS.find((c) => c.hsl === accentColor)?.name ?? ELITE_COLORS[0].name;

  return (
    <div
      className="relative min-h-[100dvh] w-full bg-background pb-16 text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Système" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="stagger mx-auto w-full max-w-[640px] space-y-7 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle>Système</LargeTitle>

        {/* ---------- APPARENCE ---------- */}
        <Group
          title="Apparence"
          footer="Le mode automatique suit les réglages de votre appareil."
        >
          <div className="grid grid-cols-3 gap-3 px-4 pb-3 pt-4" role="radiogroup" aria-label="Apparence">
            {APPEARANCES.map(({ id, label }) => {
              const selected = appearance === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => handleThemeChange(id)}
                  className="press flex flex-col items-center gap-2"
                >
                  <span
                    className={cn(
                      'block h-[88px] w-full max-w-[72px] overflow-hidden rounded-[14px] border-2 transition-colors duration-200',
                      selected ? 'border-primary' : 'border-[var(--separator)]'
                    )}
                  >
                    <ThemePreview mode={id} />
                  </span>
                  <span
                    className={cn(
                      'flex items-center gap-1 text-[13px]',
                      selected ? 'font-semibold text-primary' : 'text-muted-foreground'
                    )}
                  >
                    {selected && <Check size={13} strokeWidth={3} />}
                    {label}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative px-4 pb-4 pt-3">
            <span
              aria-hidden
              className="absolute left-4 right-0 top-0 h-[0.5px] bg-[var(--separator)]"
            />
            <div className="mb-3 flex items-baseline justify-between">
              <p className="text-[17px] tracking-[-0.01em]">Couleur d'accent</p>
              <p className="text-[15px] text-muted-foreground">{accentName}</p>
            </div>
            <div className="flex items-center gap-3 overflow-x-auto hide-scrollbar py-1">
              {ELITE_COLORS.map((c) => {
                const selected = accentColor === c.hsl;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleColorChange(c.hsl)}
                    aria-label={c.name}
                    aria-pressed={selected}
                    className={cn(
                      'press flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-shadow duration-200',
                      selected && 'shadow-[0_0_0_2px_hsl(var(--card)),0_0_0_4px_var(--label-tertiary)]'
                    )}
                    style={{ backgroundColor: `hsl(${c.hsl})` }}
                  >
                    {selected && <Check size={16} className="text-white" strokeWidth={3} />}
                  </button>
                );
              })}
            </div>
          </div>
        </Group>

        {/* ---------- COMPTABILITÉ ---------- */}
        <Group
          title="Comptabilité"
          footer="Les conversions utilisent un taux de change fixe."
        >
          <SettingsRow
            icon={Wallet}
            iconBg="#34C759"
            label="Devise principale"
            isLast
            right={
              <span className="relative flex items-center gap-1 text-muted-foreground">
                <span className="text-[17px]">{currency}</span>
                <ChevronsUpDown size={15} strokeWidth={2.4} />
                <select
                  aria-label="Devise principale"
                  value={currency}
                  onChange={(e) => {
                    haptic('selection');
                    setCurrency(e.target.value);
                  }}
                  className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </span>
            }
          />
        </Group>

        {/* ---------- INTELLIGENCE ---------- */}
        <Group
          title="Intelligence"
          footer="Active les graphiques d'évolution et les projections de fin de mois."
        >
          <SettingsRow
            icon={TrendingUp}
            iconBg="#5856D6"
            label="Analyses avancées"
            right={<IOSSwitch label="Analyses avancées" checked={advancedStats} onChange={handleToggleStats} />}
            isLast
          />
        </Group>

        {/* ---------- SÉCURITÉ ---------- */}
        <Group title="Sécurité">
          <SettingsRow
            icon={RefreshCcw}
            iconBg="#8E8E93"
            label="Ré-enrôler la biométrie"
            onClick={handleReenrollBio}
            isLast
          />
        </Group>
      </main>

      <BiometricSheet
        open={bioOpen}
        step={bioStep}
        title="Ré-enrôlement"
        description="Mettez à jour votre accès biométrique avec Face ID ou Touch ID."
        actionLabel="Enrôler à nouveau"
        successTitle="Biométrie mise à jour"
        onStart={startBioSetup}
        onClose={() => setBioOpen(false)}
      />
    </div>
  );
}