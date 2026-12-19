'use client';

import React, { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  EyeOff,
  Lock,
  Trash2,
  Download,
  Upload,
  ShieldCheck,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  NavBar,
  LargeTitle,
  Group,
  SettingsRow,
  IOSSwitch,
  ActionSheet,
  BiometricSheet,
  useScrolled,
  IOS_FONT,
  RED
} from '@/components/SettingsUI';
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
} as const;

export default function PrivacyDataPage() {
  const { toast } = useToast();
  const router = useRouter();
  const scrolled = useScrolled();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [hydrated, setHydrated] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  
  const [isSettingUpBio, setIsSettingUpBio] = useState(false);
  const [bioStep, setBioStep] = useState<'intro' | 'scanning' | 'success' | 'error'>('intro');
  const [resetSheetOpen, setResetSheetOpen] = useState(false);

  useEffect(() => {
    const read = (key: string, def: boolean) => localStorage.getItem(key) === null ? def : localStorage.getItem(key) === 'true';
    setPrivacyMode(read(STORAGE_KEYS.privacyMode, false));
    setBiometrics(read(STORAGE_KEYS.biometrics, false) && hasRegisteredBiometrics());
    setAutoLock(read(STORAGE_KEYS.autoLock, true));
    setHydrated(true);
  }, []);

  const save = (key: string, val: boolean, updater: (v: boolean) => void) => {
    updater(val);
    localStorage.setItem(key, String(val));
  };

  const handleToggleBio = async (enabled: boolean) => {
    if (enabled) {
      const avail = await isWebAuthnAvailable();
      if (!avail) {
        toast({ variant: 'destructive', title: "Non supporté" });
        return;
      }
      if (hasRegisteredBiometrics()) {
        save(STORAGE_KEYS.biometrics, true, setBiometrics);
      } else {
        setBioStep('intro');
        setIsSettingUpBio(true);
      }
    } else {
      save(STORAGE_KEYS.biometrics, false, setBiometrics);
    }
  };

  const startBioSetup = async () => {
    setBioStep('scanning');
    const success = await registerBiometrics();
    if (success) {
      setBioStep('success');
      setTimeout(() => {
        setIsSettingUpBio(false);
        save(STORAGE_KEYS.biometrics, true, setBiometrics);
      }, 1000);
    } else {
      setBioStep('error');
    }
  };

  const handleExport = () => {
    try {
      const backup = {
        version: '4.2.0',
        exportedAt: new Date().toISOString(),
        data: Object.fromEntries(Object.values(STORAGE_KEYS).map(k => [k, localStorage.getItem(k)]))
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `d3-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      toast({ title: 'Sauvegarde exportée' });
    } catch {
      toast({ variant: 'destructive', title: 'Erreur export' });
    }
  };

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      Object.entries(backup.data).forEach(([k, v]) => v && localStorage.setItem(k, String(v)));
      toast({ title: 'Importation réussie' });
      setTimeout(() => window.location.reload(), 1000);
    } catch {
      toast({ variant: 'destructive', title: 'Fichier invalide' });
    }
  };

  const handleReset = () => {
    localStorage.clear();
    window.location.assign('/');
  };

  if (!hydrated) return null;

  return (
    <div className="min-h-screen bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: IOS_FONT }}>
      <NavBar title="Confidentialité" onBack={() => router.back()} scrolled={scrolled} />
      
      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <LargeTitle>Données</LargeTitle>

        <input ref={fileInputRef} type="file" onChange={handleImport} accept=".json" className="sr-only" />

        <div className="mt-8 space-y-7">
          <Group title="Visibilité" footer="Le mode discret masque tous les montants dans l’application.">
            <SettingsRow
              icon={EyeOff}
              iconBg="#5856D6"
              label="Mode Discret"
              right={<IOSSwitch checked={privacyMode} onChange={(v) => save(STORAGE_KEYS.privacyMode, v, setPrivacyMode)} label="Mode discret" />}
              isLast
            />
          </Group>

          <Group title="Sécurité">
            <SettingsRow
              icon={ShieldCheck}
              iconBg="#168FFF"
              label="Biométrie"
              right={<IOSSwitch checked={biometrics} onChange={handleToggleBio} label="Biométrie" />}
            />
            <SettingsRow
              icon={Lock}
              iconBg="#3A3A3C"
              label="Verrouillage Auto"
              right={<IOSSwitch checked={autoLock} onChange={(v) => save(STORAGE_KEYS.autoLock, v, setAutoLock)} label="Verrouillage Auto" />}
              isLast
            />
          </Group>

          <Group title="Maintenance">
            <SettingsRow icon={Download} iconBg="#34C759" label="Exporter mes données" onClick={handleExport} />
            <SettingsRow icon={Upload} iconBg="#5AC8FA" label="Importer une sauvegarde" onClick={() => fileInputRef.current?.click()} />
            <SettingsRow 
              icon={Trash2} 
              iconBg={RED} 
              label="Réinitialiser l'application" 
              destructive 
              onClick={() => setResetSheetOpen(true)} 
              isLast 
            />
          </Group>
        </div>
      </main>

      <BiometricSheet
        open={isSettingUpBio}
        step={bioStep}
        title="Biométrie"
        description="Sécurisez l'accès avec FaceID ou TouchID."
        actionLabel="Enrôler"
        successTitle="Signature activée"
        onStart={startBioSetup}
        onClose={() => setIsSettingUpBio(false)}
      />

      <ActionSheet
        open={resetSheetOpen}
        onClose={() => setResetSheetOpen(false)}
        message="Cette action est irréversible. Toutes vos données locales et vos coffres seront effacés définitivement."
        confirmLabel="Réinitialiser"
        onConfirm={handleReset}
      />
    </div>
  );
}
