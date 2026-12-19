'use client';

import React, { useCallback, useEffect, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  RefreshCcw,
  ChevronRight,
  ArrowLeft,
  Fingerprint,
  Scan
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useSavingsGoals } from '@/lib/savings-store';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { 
  registerBiometrics 
} from '@/lib/webauthn';

const STORAGE_KEYS = {
  advancedStats: 'app-advanced-stats',
  biometrics: 'app-biometrics',
} as const;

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
  const { currency, setCurrency } = useSavingsGoals();

  const [hydrated, setHydrated] = useState(false);
  const [advancedStats, setAdvancedStats] = useState(true);
  const [isSettingUpBio, setIsSettingUpBio] = useState(false);
  const [setupStep, setSetupStep] = useState<'intro' | 'scanning' | 'success' | 'error'>('intro');

  useEffect(() => {
    setAdvancedStats(readBoolean(STORAGE_KEYS.advancedStats, true));
    setHydrated(true);
  }, []);

  const savePreference = useCallback((key: string, value: any, update: (next: any) => void) => {
    update(value);
    writeValue(key, String(value));
  }, []);

  const handleReenrollBio = () => {
    setIsSettingUpBio(true);
    setSetupStep('intro');
  };

  const startBioSetup = async () => {
    setSetupStep('scanning');
    const success = await registerBiometrics();
    if (success) {
      setSetupStep('success');
      setTimeout(() => {
        setIsSettingUpBio(false);
        writeValue(STORAGE_KEYS.biometrics, 'true');
        toast({ title: "Sécurité mise à jour" });
      }, 1000);
    } else {
      setSetupStep('error');
    }
  };

  if (!hydrated) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll">
      <header className={cn(
        "fixed inset-x-0 top-0 z-50 pt-safe bg-[#F2F2F7]/70 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_0.5px_0_rgba(0,0,0,0.12)]"
      )}>
        <div className="relative flex h-11 items-center justify-between px-4">
          <button onClick={() => router.back()} className="text-[17px] text-primary flex items-center transition-opacity active:opacity-40">
            <ChevronRight size={24} strokeWidth={2.4} className="rotate-180 -ml-1 inline-block" />
            Retour
          </button>
          <h1 className="text-[17px] font-semibold">Préférences</h1>
          <div className="w-14" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <h1 className="pt-2 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Système</h1>

        <Dialog open={isSettingUpBio} onOpenChange={setIsSettingUpBio}>
          <DialogContent className="rounded-[32px] p-8 max-w-[90vw] border-none bg-white flex flex-col items-center text-center [&>button]:hidden">
            <AnimatePresence mode="wait">
              {setupStep === 'intro' && (
                <motion.div key="intro" className="space-y-6 w-full">
                  <div className="h-16 w-16 bg-primary/10 rounded-[20px] flex items-center justify-center mx-auto text-primary">
                    <Fingerprint size={32} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold tracking-tight">Ré-enrôlement</h3>
                    <p className="text-sm text-neutral-400">Mettez à jour votre accès biométrique.</p>
                  </div>
                  <Button onClick={startBioSetup} className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-base">Enrôler à nouveau</Button>
                  <Button variant="ghost" onClick={() => setIsSettingUpBio(false)} className="w-full text-xs font-bold text-neutral-300 uppercase">Plus tard</Button>
                </motion.div>
              )}
              {setupStep === 'scanning' && (
                <div key="scanning" className="space-y-8 py-4 w-full">
                  <div className="relative h-16 w-16 mx-auto">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} className="absolute inset-0 border-2 border-primary/20 border-t-primary rounded-full" />
                    <div className="absolute inset-0 flex items-center justify-center"><Scan size={24} className="text-primary animate-pulse" /></div>
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary animate-pulse">Signature...</p>
                </div>
              )}
            </AnimatePresence>
          </DialogContent>
        </Dialog>

        <div className="mt-8 space-y-7">
          <section>
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em] text-[#8E8E93]">Comptabilité</h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="relative flex min-h-[48px] w-full items-center gap-3 px-4 py-2">
                <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[#34C759] text-white">
                  <Wallet size={17} strokeWidth={2.4} />
                </div>
                <span className="flex-1 truncate text-[17px] tracking-[-0.01em]">Devise principale</span>
                <select 
                  value={currency} 
                  onChange={(e) => setCurrency(e.target.value)}
                  className="bg-transparent text-[17px] text-[#8E8E93] outline-none text-right font-medium"
                >
                  <option value="FCFA">FCFA</option>
                  <option value="EUR">EUR</option>
                  <option value="USD">USD</option>
                </select>
              </div>
            </div>
            <p className="px-4 pt-2 text-[13px] leading-snug text-[#8E8E93]">Toutes les conversions sont basées sur le taux de change fixe du marché.</p>
          </section>

          <section>
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em] text-[#8E8E93]">Intelligence</h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
              <SettingsRow
                icon={TrendingUp}
                iconBg="#5856D6"
                label="Analyses avancées"
                right={<Switch checked={advancedStats} onCheckedChange={(val) => savePreference(STORAGE_KEYS.advancedStats, val, setAdvancedStats)} />}
                isLast
              />
            </div>
            <p className="px-4 pt-2 text-[13px] leading-snug text-[#8E8E93]">Active les graphiques d'évolution et les projections de fin de mois.</p>
          </section>

          <section>
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em] text-[#8E8E93]">Sécurité</h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
              <SettingsRow
                icon={RefreshCcw}
                iconBg="#8E8E93"
                label="Ré-enrôler la biométrie"
                onClick={handleReenrollBio}
                isLast
              />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function SettingsRow({ icon: Icon, iconBg, label, right, value, onClick, isLast = false }: { icon: any; iconBg: string; label: string; right?: ReactNode; value?: string; onClick?: () => void; isLast?: boolean }) {
  const content = (
    <>
      <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] text-white" style={{ backgroundColor: iconBg }}>
        <Icon size={17} strokeWidth={2.4} />
      </div>
      <span className="flex-1 truncate text-[17px] tracking-[-0.01em]">{label}</span>
      {value && <span className="text-[17px] text-[#8E8E93]">{value}</span>}
      {right}
      {onClick && !right && <ChevronRight size={15} strokeWidth={2.6} style={{ color: '#C7C7CC' }} />}
      {!isLast && <span className="absolute bottom-0 left-[58px] right-0 h-[0.5px] bg-black/[0.12]" />}
    </>
  );

  const base = 'relative flex min-h-[48px] w-full items-center gap-3 px-4 py-2 text-left';
  if (onClick) return <button onClick={onClick} className={cn(base, 'transition-colors duration-100 active:bg-black/[0.04]')}>{content}</button>;
  return <div className={base}>{content}</div>;
}
