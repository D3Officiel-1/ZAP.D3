'use client';

import React, { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { EyeOff, Lock, Trash2, Download, Upload, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import {
  IOS_FONT,
  NavBar,
  LargeTitle,
  Group,
  SettingsRow,
  IOSSwitch,
  ActionSheet,
  BiometricSheet,
  useScrolled,
  type BioStep,
} from '@/components/SettingsUI';
import { isWebAuthnAvailable, registerBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';

const STORAGE_KEYS = {
  privacyMode: 'app-privacy-mode',
  biometrics: 'app-biometrics',
  autoLock: 'app-autolock',
  goals: 'savings-goals-local',
  history: 'savings-history-local',
  currency: 'app-currency',
} as const;

const ALLOWED_KEYS = new Set<string>(Object.values(STORAGE_KEYS));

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
  const scrolled = useScrolled();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [hydrated, setHydrated] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);

  const [bioOpen, setBioOpen] = useState(false);
  const [bioStep, setBioStep] = useState<BioStep>('intro');

  const [resetOpen, setResetOpen] = useState(false);
  const [pendingImport, setPendingImport] = useState<Record<string, string> | null>(null);

  useEffect(() => {
    setPrivacyMode(readBoolean(STORAGE_KEYS.privacyMode, false));
    setBiometrics(readBoolean(STORAGE_KEYS.biometrics, false) && hasRegisteredBiometrics());
    setAutoLock(readBoolean(STORAGE_KEYS.autoLock, true));
    setHydrated(true);
  }, []);

  const savePreference = useCallback((key: string, value: boolean, update: (next: boolean) => void) => {
    update(value);
    writeValue(key, String(value));
  }, []);

  /* ---------- Biométrie ---------- */
  const handleToggleBio = async (enabled: boolean) => {
    if (!enabled) {
      setBiometrics(false);
      writeValue(STORAGE_KEYS.biometrics, 'false');
      return;
    }

    const available = await isWebAuthnAvailable();
    if (!available) {
      toast({
        variant: 'destructive',
        title: 'Non supporté',
        description: 'Cet appareil ne permet pas la connexion biométrique.',
      });
      return;
    }

    if (hasRegisteredBiometrics()) {
      setBiometrics(true);
      writeValue(STORAGE_KEYS.biometrics, 'true');
    } else {
      setBioStep('intro');
      setBioOpen(true);
    }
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
        setBiometrics(true);
        writeValue(STORAGE_KEYS.biometrics, 'true');
      }, 1100);
    } else {
      setBioStep('error');
    }
  };

  /* ---------- Export ---------- */
  const handleExport = async () => {
    try {
      const backup: Record<string, any> = {
        version: '4.2.0',
        exportedAt: new Date().toISOString(),
        data: {},
      };
      Object.values(STORAGE_KEYS).forEach((key) => {
        const value = window.localStorage.getItem(key);
        if (value !== null) {
          try {
            backup.data[key] = JSON.parse(value);
          } catch {
            backup.data[key] = value;
          }
        }
      });

      const filename = `d3-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const file = new File([JSON.stringify(backup, null, 2)], filename, { type: 'application/json' });

      // iOS (PWA) : la feuille de partage permet « Enregistrer dans Fichiers »
      if (typeof navigator !== 'undefined' && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Sauvegarde D3 Épargne' });
        toast({ title: 'Sauvegarde prête' });
        return;
      }

      const url = URL.createObjectURL(file);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast({ title: 'Sauvegarde exportée' });
    } catch (error) {
      if ((error as DOMException)?.name === 'AbortError') return; // partage annulé
      toast({ variant: 'destructive', title: "Échec de l'export" });
    }
  };

  /* ---------- Import (lecture, puis confirmation avant remplacement) ---------- */
  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;

    try {
      const backup = JSON.parse(await file.text());
      if (!backup || typeof backup.data !== 'object' || backup.data === null) throw new Error('format');

      // Seules les clés connues de l'application sont acceptées
      const entries: Record<string, string> = {};
      Object.entries(backup.data).forEach(([key, value]) => {
        if (!ALLOWED_KEYS.has(key)) return;
        entries[key] = typeof value === 'string' ? value : JSON.stringify(value);
      });

      if (Object.keys(entries).length === 0) throw new Error('vide');
      setPendingImport(entries);
    } catch {
      toast({ variant: 'destructive', title: 'Fichier invalide', description: 'Choisissez une sauvegarde D3 Épargne (.json).' });
    } finally {
      input.value = '';
    }
  };

  const confirmImport = () => {
    if (!pendingImport) return;
    Object.entries(pendingImport).forEach(([key, value]) => writeValue(key, value));
    setPendingImport(null);
    toast({ title: 'Importation réussie' });
    setTimeout(() => window.location.reload(), 900);
  };

  const confirmReset = () => {
    localStorage.clear();
    window.location.assign('/');
  };

  if (!hydrated) return null;

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-16 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Confidentialité" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <LargeTitle>Confidentialité</LargeTitle>

        <input ref={fileInputRef} type="file" onChange={handleFileChange} accept=".json,application/json" className="sr-only" />

        <div className="mt-7 space-y-7">
          <Group title="Visibilité" footer="Le mode discret masque tous les montants dans l’application.">
            <SettingsRow
              icon={EyeOff}
              iconBg="#5856D6"
              label="Mode discret"
              right={
                <IOSSwitch
                  label="Mode discret"
                  checked={privacyMode}
                  onChange={(val) => savePreference(STORAGE_KEYS.privacyMode, val, setPrivacyMode)}
                />
              }
              isLast
            />
          </Group>

          <Group title="Sécurité" footer="Face ID ou Touch ID protègent l’accès à vos coffres.">
            <SettingsRow
              icon={ShieldCheck}
              iconBg="#168FFF"
              label="Biométrie"
              right={<IOSSwitch label="Biométrie" checked={biometrics} onChange={handleToggleBio} />}
            />
            <SettingsRow
              icon={Lock}
              iconBg="#3A3A3C"
              label="Verrouillage automatique"
              right={
                <IOSSwitch
                  label="Verrouillage automatique"
                  checked={autoLock}
                  onChange={(val) => savePreference(STORAGE_KEYS.autoLock, val, setAutoLock)}
                />
              }
              isLast
            />
          </Group>

          <Group title="Maintenance">
            <SettingsRow icon={Download} iconBg="#34C759" label="Exporter mes données" onClick={handleExport} />
            <SettingsRow
              icon={Upload}
              iconBg="#5AC8FA"
              label="Importer une sauvegarde"
              onClick={() => fileInputRef.current?.click()}
            />
            <SettingsRow
              icon={Trash2}
              iconBg="#FF3B30"
              label="Réinitialiser l’application"
              onClick={() => setResetOpen(true)}
              destructive
              isLast
            />
          </Group>
        </div>
      </main>

      {/* ---------- Feuilles ---------- */}
      <BiometricSheet
        open={bioOpen}
        step={bioStep}
        title="Activer la biométrie"
        description="Sécurisez l’accès à l’app avec Face ID ou Touch ID."
        actionLabel="Continuer"
        successTitle="Biométrie activée"
        onStart={startBioSetup}
        onClose={() => setBioOpen(false)}
      />

      <ActionSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        message="Cette action est irréversible. Toutes vos données locales et vos coffres seront effacés définitivement."
        confirmLabel="Effacer toutes les données"
        onConfirm={confirmReset}
      />

      <ActionSheet
        open={pendingImport !== null}
        onClose={() => setPendingImport(null)}
        message="Les données actuelles de cet appareil seront remplacées par celles de la sauvegarde."
        confirmLabel="Remplacer les données"
        onConfirm={confirmImport}
      />
    </div>
  );
}
