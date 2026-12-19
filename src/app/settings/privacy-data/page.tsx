'use client';

import React, { useCallback, useEffect, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  EyeOff,
  Fingerprint,
  Lock,
  Trash2,
  Download,
  Upload,
  ShieldCheck,
  ChevronRight,
  ArrowLeft,
  Scan
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { Switch } from '@/components/ui/switch';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { 
  isWebAuthnAvailable, 
  registerBiometrics, 
  hasRegisteredBiometrics 
} from '@/lib/webauthn';

const STORAGE_KEYS = {
  privacyMode: 'app-privacy-mode',
  biometrics: 'app-biometrics',
  autoLock: 'app-autolock',
  goals: 'savings-goals-local',
  history: 'savings-history-local',
  currency: 'app-currency',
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

export default function PrivacyDataPage() {
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  const [hydrated, setHydrated] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  
  const [isSettingUpBio, setIsSettingUpBio] = useState(false);
  const [setupStep, setSetupStep] = useState<'intro' | 'scanning' | 'success' | 'error'>('intro');

  useEffect(() => {
    setPrivacyMode(readBoolean(STORAGE_KEYS.privacyMode, false));
    setBiometrics(readBoolean(STORAGE_KEYS.biometrics, false) && hasRegisteredBiometrics());
    setAutoLock(readBoolean(STORAGE_KEYS.autoLock, true));
    setHydrated(true);
  }, []);

  const savePreference = useCallback((key: string, value: any, update: (next: any) => void) => {
    update(value);
    writeValue(key, String(value));
  }, []);

  const handleToggleBio = async (enabled: boolean) => {
    if (enabled) {
      const available = await isWebAuthnAvailable();
      if (!available) {
        toast({ variant: 'destructive', title: "Non supporté" });
        return;
      }
      if (hasRegisteredBiometrics()) {
        setBiometrics(true);
        writeValue(STORAGE_KEYS.biometrics, 'true');
      } else {
        setIsSettingUpBio(true);
        setSetupStep('intro');
      }
    } else {
      setBiometrics(false);
      writeValue(STORAGE_KEYS.biometrics, 'false');
    }
  };

  const startBioSetup = async () => {
    setSetupStep('scanning');
    const success = await registerBiometrics();
    if (success) {
      setSetupStep('success');
      setTimeout(() => {
        setIsSettingUpBio(false);
        setBiometrics(true);
        writeValue(STORAGE_KEYS.biometrics, 'true');
      }, 1000);
    } else {
      setSetupStep('error');
    }
  };

  const handleExport = () => {
    try {
      const backup: Record<string, any> = {
        version: '4.2.0',
        exportedAt: new Date().toISOString(),
        data: {}
      };
      Object.values(STORAGE_KEYS).forEach((key) => {
        const value = window.localStorage.getItem(key);
        if (value !== null) {
          try { backup.data[key] = JSON.parse(value); } catch { backup.data[key] = value; }
        }
      });
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const anchor = document.createElement('a');
      anchor.href = URL.createObjectURL(blob);
      anchor.download = `d3-backup-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      toast({ title: 'Sauvegarde exportée' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Erreur export' });
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const backup = JSON.parse(text);
      Object.entries(backup.data).forEach(([key, value]) => {
        const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
        window.localStorage.setItem(key, stringValue);
      });
      toast({ title: 'Importation réussie' });
      setTimeout(() => window.location.reload(), 1000);
    } catch (error) {
      toast({ variant: 'destructive', title: 'Fichier invalide' });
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
          <h1 className="text-[17px] font-semibold">Confidentialité</h1>
          <div className="w-14" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <h1 className="pt-2 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Données</h1>

        <input ref={fileInputRef} type="file" onChange={handleFileChange} accept=".json" className="sr-only" />

        <Dialog open={isSettingUpBio} onOpenChange={setIsSettingUpBio}>
          <DialogContent className="rounded-[32px] p-8 max-w-[90vw] border-none bg-white flex flex-col items-center text-center [&>button]:hidden">
            <AnimatePresence mode="wait">
              {setupStep === 'intro' && (
                <motion.div key="intro" className="space-y-6 w-full">
                  <div className="h-16 w-16 bg-primary/10 rounded-[20px] flex items-center justify-center mx-auto text-primary">
                    <Fingerprint size={32} />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-xl font-bold tracking-tight">Biométrie</h3>
                    <p className="text-sm text-neutral-400">Sécurisez l'accès avec FaceID ou TouchID.</p>
                  </div>
                  <Button onClick={startBioSetup} className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-base">Enrôler</Button>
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
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em] text-[#8E8E93]">Visibilité</h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
              <SettingsRow
                icon={EyeOff}
                iconBg="#5856D6"
                label="Mode Discret"
                right={<Switch checked={privacyMode} onCheckedChange={(val) => savePreference(STORAGE_KEYS.privacyMode, val, setPrivacyMode)} />}
                isLast
              />
            </div>
            <p className="px-4 pt-2 text-[13px] leading-snug text-[#8E8E93]">Le mode discret masque tous les montants dans l’application.</p>
          </section>

          <section>
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em] text-[#8E8E93]">Sécurité</h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
              <SettingsRow
                icon={ShieldCheck}
                iconBg="#168FFF"
                label="Biométrie"
                right={<Switch checked={biometrics} onCheckedChange={handleToggleBio} />}
              />
              <SettingsRow
                icon={Lock}
                iconBg="#3A3A3C"
                label="Verrouillage Auto"
                right={<Switch checked={autoLock} onCheckedChange={(val) => savePreference(STORAGE_KEYS.autoLock, val, setAutoLock)} />}
                isLast
              />
            </div>
          </section>

          <section>
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em] text-[#8E8E93]">Maintenance</h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
              <SettingsRow icon={Download} iconBg="#34C759" label="Exporter mes données" onClick={handleExport} />
              <SettingsRow icon={Upload} iconBg="#5AC8FA" label="Importer une sauvegarde" onClick={() => fileInputRef.current?.click()} />
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <button className="flex w-full items-center justify-between px-4 py-3 active:bg-rose-50/50 transition-colors">
                    <span className="flex items-center gap-3">
                      <div className="h-[30px] w-[30px] rounded-lg bg-[#FF3B30] text-white flex items-center justify-center">
                        <Trash2 size={17} strokeWidth={2.4} />
                      </div>
                      <span className="text-[17px] font-medium text-[#FF3B30] tracking-[-0.01em]">Réinitialiser l'application</span>
                    </span>
                    <ChevronRight size={15} strokeWidth={2.6} className="text-[#C7C7CC]" />
                  </button>
                </AlertDialogTrigger>
                <AlertDialogContent className="rounded-[32px] p-8 border-none bg-white">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-center text-xl font-bold tracking-tight">Supprimer tout ?</AlertDialogTitle>
                    <AlertDialogDescription className="text-center text-sm text-neutral-400 leading-relaxed">Cette action est irréversible. Toutes vos données locales et vos coffres seront effacés définitivement.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter className="mt-8 flex flex-col gap-3">
                    <AlertDialogAction onClick={() => { localStorage.clear(); window.location.assign('/'); }} className="w-full h-14 rounded-2xl bg-[#FF3B30] font-bold text-white text-base">Effacer les données</AlertDialogAction>
                    <AlertDialogCancel className="w-full h-12 rounded-2xl bg-neutral-100 font-bold border-none text-sm text-neutral-400">Annuler</AlertDialogCancel>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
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
