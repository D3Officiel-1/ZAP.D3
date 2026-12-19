'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Wallet, TrendingUp, RefreshCcw, ChevronsUpDown } from 'lucide-react';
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
} from '@/components/ios-ui';
import { registerBiometrics } from '@/lib/webauthn';

const STORAGE_KEYS = {
  advancedStats: 'app-advanced-stats',
  biometrics: 'app-biometrics',
} as const;

const CURRENCIES = ['FCFA', 'EUR', 'USD'];

function readBoolean(key: string, fallback: boolean): boolean {
  try {
    if (typeof window === 'undefined') return fallback;
    const value = window.localStorage.getItem(key);
    if (value === null) return fallback;
    return value === 'true';
  } catch {
    return fallback;
  }
}

function writeValue(key: string, value: string): boolean {
  try {
    if (typeof window === 'undefined') return false;
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export default function SystemPreferencesPage() {
  const { toast } = useToast();
  const router = useRouter();
  const scrolled = useScrolled();
  const { currency, setCurrency } = useSavingsGoals();

  const [hydrated, setHydrated] = useState(false);
  const [advancedStats, setAdvancedStats] = useState(true);
  const [bioOpen, setBioOpen] = useState(false);
  const [bioStep, setBioStep] = useState<BioStep>('intro');

  useEffect(() => {
    setAdvancedStats(readBoolean(STORAGE_KEYS.advancedStats, true));
    setHydrated(true);
  }, []);

  const savePreference = useCallback((key: string, value: boolean, update: (next: boolean) => void) => {
    update(value);
    writeValue(key, String(value));
  }, []);

  const handleReenrollBio = () => {
    setBioStep('intro');
    setBioOpen(true);
  };

  const startBioSetup = async () => {
    setBioStep('scanning');
    let success = false;
    try {
      success = await registerBiometrics();
    } catch {
      success = false;
    }

    if (success) {
      setBioStep('success');
      setTimeout(() => {
        setBioOpen(false);
        writeValue(STORAGE_KEYS.biometrics, 'true');
        toast({ title: 'Sécurité mise à jour' });
      }, 1100);
    } else {
      setBioStep('error');
    }
  };

  if (!hydrated) return null;

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-16 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Système" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <LargeTitle>Système</LargeTitle>

        <div className="mt-7 space-y-7">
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
                /* Menu déroulant natif iOS, présenté comme un bouton « pop-up » */
                <span className="relative flex items-center gap-1" style={{ color: SECONDARY }}>
                  <span className="text-[17px]">{currency}</span>
                  <ChevronsUpDown size={15} strokeWidth={2.4} />
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    aria-label="Devise principale"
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
                  onChange={(val) => savePreference(STORAGE_KEYS.advancedStats, val, setAdvancedStats)}
                />
              }
              isLast
            />
          </Group>

          <Group title="Sécurité">
            <SettingsRow
              icon={RefreshCcw}
              iconBg="#8E8E93"
              label="Ré-enrôler la biométrie"
              onClick={handleReenrollBio}
              isLast
            />
          </Group>
        </div>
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
