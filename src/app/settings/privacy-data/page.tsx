'use client';

import React, { useEffect, useState } from 'react';
import { EyeOff, Lock, Trash2, ShieldCheck, History } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import {
  IOS_FONT,
  haptic,
  NavBar,
  LargeTitle,
  Group,
  SettingsRow,
  IOSSwitch,
  ActionSheet,
  BiometricSheet,
  useScrolled,
  type BioStep,
} from '@/components/ios-ui';
import { isWebAuthnAvailable, registerBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';
import { firestore } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';

/* =========================================================
   CONFIDENTIALITÉ & SÉCURITÉ — iOS 27
   ========================================================= */

const STORAGE_KEYS = {
  privacyMode: 'app-privacy-mode',
  biometrics: 'app-biometrics',
  autoLock: 'app-autolock',
} as const;

type LogEntry = { platform?: string; timestamp?: { toDate?: () => Date } };

export default function PrivacyDataPage() {
  const { toast } = useToast();
  const { user } = useUser();
  const router = useRouter();
  const scrolled = useScrolled();

  const [hydrated, setHydrated] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [logsLoading, setLogsLoading] = useState(true);

  const [bioOpen, setBioOpen] = useState(false);
  const [bioStep, setBioStep] = useState<BioStep>('intro');
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    setPrivacyMode(localStorage.getItem(STORAGE_KEYS.privacyMode) === 'true');
    setBiometrics(localStorage.getItem(STORAGE_KEYS.biometrics) === 'true' && hasRegisteredBiometrics());
    setAutoLock(localStorage.getItem(STORAGE_KEYS.autoLock) !== 'false');
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!user || !firestore) {
      setLogsLoading(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const q = query(collection(firestore, 'users', user.uid, 'logs'), orderBy('timestamp', 'desc'), limit(5));
        const snap = await getDocs(q);
        if (!cancelled) setLogs(snap.docs.map((d) => d.data() as LogEntry));
      } catch {
        /* journal indisponible : on affiche l'état vide */
      } finally {
        if (!cancelled) setLogsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const savePref = (key: string, val: boolean) => localStorage.setItem(key, String(val));

  const handleToggleBio = async (enabled: boolean) => {
    if (!enabled) {
      setBiometrics(false);
      savePref(STORAGE_KEYS.biometrics, false);
      return;
    }

    const available = await isWebAuthnAvailable();
    if (!available) {
      haptic('error');
      toast({
        variant: 'destructive',
        title: 'Non supporté',
        description: 'Cet appareil ne permet pas la connexion biométrique.',
      });
      return;
    }

    if (hasRegisteredBiometrics()) {
      setBiometrics(true);
      savePref(STORAGE_KEYS.biometrics, true);
    } else {
      setBioStep('intro');
      setBioOpen(true);
    }
  };

  const startBioSetup = async () => {
    setBioStep('scanning');
    const success = await registerBiometrics();
    if (success) {
      haptic('success');
      setBioStep('success');
      setTimeout(() => {
        setBioOpen(false);
        setBiometrics(true);
        savePref(STORAGE_KEYS.biometrics, true);
      }, 1000);
    } else {
      haptic('error');
      setBioStep('error');
    }
  };

  const handleResetAccess = () => {
    localStorage.removeItem('app-webauthn-credential-id');
    savePref(STORAGE_KEYS.biometrics, false);
    setBiometrics(false);
    setResetOpen(false);
    haptic('success');
    toast({ title: 'Accès biométriques supprimés' });
  };

  if (!hydrated) return null;

  return (
    <div
      className="relative min-h-[100dvh] w-full bg-background pb-16 text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Sécurité" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="stagger mx-auto w-full max-w-[640px] space-y-7 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle>Confidentialité</LargeTitle>

        <Group
          title="Accès biométrique"
          footer="Face ID ou Touch ID protègent l'ouverture de l'app et valident vos retraits."
        >
          <SettingsRow
            icon={ShieldCheck}
            iconBg="#168FFF"
            label="Sécurité biométrique"
            right={<IOSSwitch checked={biometrics} onChange={handleToggleBio} label="Sécurité biométrique" />}
          />
          <SettingsRow
            icon={Lock}
            iconBg="#3A3A3C"
            label="Verrouillage automatique"
            isLast
            right={
              <IOSSwitch
                checked={autoLock}
                onChange={(v) => {
                  setAutoLock(v);
                  savePref(STORAGE_KEYS.autoLock, v);
                }}
                label="Verrouillage automatique"
              />
            }
          />
        </Group>

        <Group title="Affichage" footer="Masque tous les montants et transactions pour plus de discrétion.">
          <SettingsRow
            icon={EyeOff}
            iconBg="#5856D6"
            label="Mode discret global"
            isLast
            right={
              <IOSSwitch
                checked={privacyMode}
                onChange={(v) => {
                  setPrivacyMode(v);
                  savePref(STORAGE_KEYS.privacyMode, v);
                }}
                label="Mode discret global"
              />
            }
          />
        </Group>

        <Group title="Historique de sécurité" footer="Dernières connexions détectées sur ce compte.">
          {logsLoading ? (
            <div className="space-y-3 p-4">
              <div className="skeleton h-5 w-2/3" />
              <div className="skeleton h-5 w-1/2" />
            </div>
          ) : logs.length === 0 ? (
            <p className="px-4 py-5 text-center text-[15px] text-muted-foreground">Aucune connexion récente</p>
          ) : (
            logs.map((log, i) => (
              <div key={i} className="relative flex items-center gap-3 px-4 py-3">
                <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] bg-[var(--fill)] text-muted-foreground">
                  <History size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[17px] leading-tight tracking-[-0.01em]">
                    {log.platform || 'Appareil inconnu'}
                  </p>
                  <p className="text-[13px] text-muted-foreground">
                    {log.timestamp?.toDate
                      ? format(log.timestamp.toDate(), 'd MMM, HH:mm', { locale: fr })
                      : 'Date indisponible'}
                  </p>
                </div>
                {i < logs.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute bottom-0 left-[58px] right-0 h-[0.5px] bg-[var(--separator)]"
                  />
                )}
              </div>
            ))
          )}
        </Group>

        <Group title="Zone sensible">
          <SettingsRow
            icon={Trash2}
            label="Réinitialiser les accès"
            destructive
            isLast
            onClick={() => setResetOpen(true)}
          />
        </Group>
      </main>

      <BiometricSheet
        open={bioOpen}
        step={bioStep}
        title="Activer Face ID"
        description="Sécurisez l'accès à vos coffres avec la reconnaissance biométrique."
        actionLabel="Configurer maintenant"
        successTitle="Configuration réussie"
        onStart={startBioSetup}
        onClose={() => setBioOpen(false)}
      />

      <ActionSheet
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        message="Supprimer les empreintes biométriques enregistrées sur cet appareil ?"
        confirmLabel="Supprimer les accès"
        onConfirm={handleResetAccess}
      />
    </div>
  );
}