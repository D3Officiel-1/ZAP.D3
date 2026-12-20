'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { 
  Wallet, 
  TrendingUp, 
  RefreshCcw, 
  ChevronsUpDown, 
  Sun, 
  Moon, 
  Laptop, 
  Palette,
  Check
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';
import {
  IOS_FONT,
  SECONDARY,
  NavBar,
  LargeTitle,
  Group,
  SettingsRow,
  IOSSwitch,
  BiometricSheet,
  useScrolled,
  type BioStep,
  haptic
} from '@/components/ios-ui';
import { registerBiometrics } from '@/lib/webauthn';
import { 
  applyTheme, 
  getSavedAppearance, 
  getSavedAccentColor, 
  ELITE_COLORS, 
  type AppearanceMode 
} from '@/lib/theme';
import { cn } from '@/lib/utils';

const STORAGE_KEYS = {
  advancedStats: 'app-advanced-stats',
  biometrics: 'app-biometrics',
} as const;

const CURRENCIES = ['FCFA', 'EUR', 'USD'];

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
    const savedStats = localStorage.getItem(STORAGE_KEYS.advancedStats) !== 'false';
    setAdvancedStats(savedStats);
    setAppearance(getSavedAppearance());
    setAccentColor(getSavedAccentColor());
    setHydrated(true);
  }, []);

  const handleThemeChange = (mode: AppearanceMode) => {
    haptic('selection');
    setAppearance(mode);
    applyTheme(mode, accentColor);
    toast({ title: `Mode ${mode === 'light' ? 'clair' : mode === 'dark' ? 'sombre' : 'automatique'} activé` });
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
      setBioStep('success');
      setTimeout(() => {
        setBioOpen(false);
        localStorage.setItem(STORAGE_KEYS.biometrics, 'true');
        toast({ title: 'Sécurité mise à jour' });
      }, 1100);
    } else {
      setBioStep('error');
    }
  };

  if (!hydrated) return null;

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Système" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)] space-y-8">
        <LargeTitle>Système</LargeTitle>

        {/* ---------- APPARENCE ---------- */}
        <Group title="Apparence" footer="Le mode automatique synchronise l'application avec les réglages de votre iPhone.">
          <div className="p-4 bg-white">
            <div className="grid grid-cols-3 gap-3">
              {[
                { id: 'light', label: 'Clair', icon: Sun },
                { id: 'dark', label: 'Sombre', icon: Moon },
                { id: 'system', label: 'Auto', icon: Laptop },
              ].map((t) => (
                <button
                  key={t.id}
                  onClick={() => handleThemeChange(t.id as AppearanceMode)}
                  className={cn(
                    "flex flex-col items-center gap-2 p-3 rounded-2xl border-2 transition-all",
                    appearance === t.id 
                      ? "border-primary bg-primary/5" 
                      : "border-transparent bg-neutral-50 text-neutral-400"
                  )}
                >
                  <t.icon size={22} className={appearance === t.id ? "text-primary" : ""} />
                  <span className={cn("text-[13px] font-bold", appearance === t.id ? "text-primary" : "")}>
                    {t.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="px-4 py-3 border-t border-black/[0.05]">
            <p className="text-[13px] font-bold text-neutral-400 uppercase tracking-widest mb-3 flex items-center gap-2">
              <Palette size={14} /> Accent de couleur
            </p>
            <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 hide-scrollbar">
              {ELITE_COLORS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => handleColorChange(c.hsl)}
                  className={cn(
                    "h-10 w-10 shrink-0 rounded-full flex items-center justify-center transition-transform active:scale-90 shadow-sm",
                    accentColor === c.hsl && "ring-2 ring-offset-2 ring-neutral-300 scale-110"
                  )}
                  style={{ backgroundColor: `hsl(${c.hsl})` }}
                  aria-label={c.name}
                >
                  {accentColor === c.hsl && <Check size={18} className="text-white" strokeWidth={3} />}
                </button>
              ))}
            </div>
          </div>
        </Group>

        {/* ---------- COMPTABILITÉ ---------- */}
        <Group
          title="Comptabilité"
          footer="Toutes les conversions sont basées sur le taux de change fixe du marché."
        >
          <SettingsRow
            icon={Wallet}
            iconBg="#34C759"
            label="Devise principale"
            isLast
            right={
              <span className="relative flex items-center gap-1" style={{ color: SECONDARY }}>
                <span className="text-[17px] font-medium">{currency}</span>
                <ChevronsUpDown size={15} strokeWidth={2.4} />
                <select
                  value={currency}
                  onChange={(e) => { haptic('selection'); setCurrency(e.target.value); }}
                  className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
                >
                  {CURRENCIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </span>
            }
          />
        </Group>

        {/* ---------- INTELLIGENCE ---------- */}
        <Group
          title="Intelligence"
          footer="Active les graphiques d’évolution et les projections de fin de mois."
        >
          <SettingsRow
            icon={TrendingUp}
            iconBg="#5856D6"
            label="Analyses avancées"
            right={
              <IOSSwitch
                label="Analyses avancées"
                checked={advancedStats}
                onChange={handleToggleStats}
              />
            }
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
