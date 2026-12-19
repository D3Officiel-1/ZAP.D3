'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Wallet, TrendingUp, RefreshCcw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';
import {
  NavBar,
  LargeTitle,
  Group,
  SettingsRow,
  IOSSwitch,
  BiometricSheet,
  useScrolled,
  IOS_FONT,
  SECONDARY
} from '@/components/SettingsUI';
import { registerBiometrics } from '@/lib/webauthn';

export default function SystemPreferencesPage() {
  const { toast } = useToast();
  const router = useRouter();
  const scrolled = useScrolled();
  const { currency, setCurrency } = useSavingsGoals();

  const [hydrated, setHydrated] = useState(false);
  const [advancedStats, setAdvancedStats] = useState(true);
  const [isSettingUpBio, setIsSettingUpBio] = useState(false);
  const [bioStep, setBioStep] = useState<'intro' | 'scanning' | 'success' | 'error'>('intro');

  useEffect(() => {
    setAdvancedStats(localStorage.getItem('app-advanced-stats') !== 'false');
    setHydrated(true);
  }, []);

  const saveAdvancedStats = (val: boolean) => {
    setAdvancedStats(val);
    localStorage.setItem('app-advanced-stats', String(val));
  };

  const startBioSetup = async () => {
    setBioStep('scanning');
    const success = await registerBiometrics();
    if (success) {
      setBioStep('success');
      setTimeout(() => {
        setIsSettingUpBio(false);
        toast({ title: "Sécurité mise à jour" });
      }, 1000);
    } else {
      setBioStep('error');
    }
  };

  if (!hydrated) return null;

  return (
    <div className="min-h-screen bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: IOS_FONT }}>
      <NavBar title="Préférences" onBack={() => router.back()} scrolled={scrolled} />
      
      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <LargeTitle>Système</LargeTitle>

        <div className="mt-8 space-y-7">
          <Group title="Comptabilité" footer="Toutes les conversions sont basées sur le taux de change fixe du marché.">
            <div className="relative flex min-h-[48px] w-full items-center gap-3 px-4 py-2">
              <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[#34C759] text-white">
                <Wallet size={17} strokeWidth={2.4} />
              </div>
              <span className="flex-1 truncate text-[17px] tracking-[-0.01em]">Devise principale</span>
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
                className="bg-transparent text-[17px] outline-none text-right font-medium"
                style={{ color: SECONDARY }}
              >
                <option value="FCFA">FCFA</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </Group>

          <Group title="Intelligence" footer="Active les graphiques d'évolution et les projections de fin de mois.">
            <SettingsRow
              icon={TrendingUp}
              iconBg="#5856D6"
              label="Analyses avancées"
              right={<IOSSwitch checked={advancedStats} onChange={saveAdvancedStats} label="Analyses avancées" />}
              isLast
            />
          </Group>

          <Group title="Sécurité">
            <SettingsRow
              icon={RefreshCcw}
              iconBg="#8E8E93"
              label="Ré-enrôler la biométrie"
              onClick={() => { setBioStep('intro'); setIsSettingUpBio(true); }}
              isLast
            />
          </Group>
        </div>
      </main>

      <BiometricSheet
        open={isSettingUpBio}
        step={bioStep}
        title="Ré-enrôlement"
        description="Mettez à jour votre accès biométrique sécurisé."
        actionLabel="Enrôler à nouveau"
        successTitle="Signature mise à jour"
        onStart={startBioSetup}
        onClose={() => setIsSettingUpBio(false)}
      />
    </div>
  );
}
