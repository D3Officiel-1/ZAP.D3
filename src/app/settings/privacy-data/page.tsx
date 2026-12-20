'use client';

import React, { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { EyeOff, Lock, Trash2, Download, Upload, ShieldCheck, History } from 'lucide-react';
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
} from '@/components/ios-ui';
import { isWebAuthnAvailable, registerBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const STORAGE_KEYS = {
  privacyMode: 'app-privacy-mode',
  biometrics: 'app-biometrics',
  autoLock: 'app-autolock',
} as const;

export default function PrivacyDataPage() {
  const { toast } = useToast();
  const { user } = useUser();
  const router = useRouter();
  const scrolled = useScrolled();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [hydrated, setHydrated] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);

  const [bioOpen, setBioOpen] = useState(false);
  const [bioStep, setBioStep] = useState<BioStep>('intro');
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setPrivacyMode(localStorage.getItem(STORAGE_KEYS.privacyMode) === 'true');
      setBiometrics(localStorage.getItem(STORAGE_KEYS.biometrics) === 'true' && hasRegisteredBiometrics());
      setAutoLock(localStorage.getItem(STORAGE_KEYS.autoLock) !== 'false');
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (user && firestore) {
      const fetchLogs = async () => {
        const q = query(collection(firestore, 'users', user.uid, 'logs'), orderBy('timestamp', 'desc'), limit(5));
        const snap = await getDocs(q);
        setLogs(snap.docs.map(d => d.data()));
      };
      fetchLogs();
    }
  }, [user]);

  const savePref = (key: string, val: boolean) => {
    localStorage.setItem(key, String(val));
  };

  const handleToggleBio = async (enabled: boolean) => {
    if (!enabled) {
      setBiometrics(false);
      savePref(STORAGE_KEYS.biometrics, false);
      return;
    }

    const available = await isWebAuthnAvailable();
    if (!available) {
      toast({ variant: 'destructive', title: 'Non supporté', description: 'Cet appareil ne permet pas la connexion biométrique.' });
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
      setBioStep('success');
      setTimeout(() => {
        setBioOpen(false);
        setBiometrics(true);
        savePref(STORAGE_KEYS.biometrics, true);
      }, 1000);
    } else {
      setBioStep('error');
    }
  };

  if (!hydrated) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: IOS_FONT }}>
      <NavBar title="Sécurité" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)] space-y-8">
        <LargeTitle>Confidentialité</LargeTitle>

        <Group title="Accès Biométrique" footer="Face ID ou Touch ID protègent l'ouverture de l'app et valident vos retraits.">
          <SettingsRow 
            icon={ShieldCheck} iconBg="#168FFF" label="Sécurité Biométrique" 
            right={<IOSSwitch checked={biometrics} onChange={handleToggleBio} label="Biométrie" />} 
          />
          <SettingsRow 
            icon={Lock} iconBg="#3A3A3C" label="Verrouillage Auto" isLast
            right={<IOSSwitch checked={autoLock} onChange={(v) => { setAutoLock(v); savePref(STORAGE_KEYS.autoLock, v); }} label="AutoLock" />} 
          />
        </Group>

        <Group title="Affichage" footer="Masque tous les montants et transactions pour plus de discrétion.">
          <SettingsRow 
            icon={EyeOff} iconBg="#5856D6" label="Mode Discret Global" isLast
            right={<IOSSwitch checked={privacyMode} onChange={(v) => { setPrivacyMode(v); savePref(STORAGE_KEYS.privacyMode, v); }} label="Discret" />} 
          />
        </Group>

        <Group title="Historique de Sécurité" footer="Dernières connexions détectées sur ce compte.">
           {logs.length === 0 ? (
             <div className="p-4 text-center text-xs text-neutral-400 font-bold uppercase tracking-widest">Aucun log récent</div>
           ) : (
             logs.map((log, i) => (
               <div key={i} className="flex items-center gap-3 px-4 py-3 relative">
                  <div className="h-8 w-8 rounded-full bg-neutral-50 flex items-center justify-center text-neutral-400"><History size={16} /></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[14px] font-bold truncate">{log.platform || 'Appareil inconnu'}</p>
                    <p className="text-[10px] font-black uppercase text-neutral-300">
                      {log.timestamp?.toDate ? format(log.timestamp.toDate(), "d MMM, HH:mm", { locale: fr }) : 'Instant T'}
                    </p>
                  </div>
                  {i < logs.length - 1 && <div className="absolute bottom-0 left-[60px] right-0 h-[0.5px] bg-black/[0.05]" />}
               </div>
             ))
           )}
        </Group>

        <Group title="Danger Zone">
          <SettingsRow 
            icon={Trash2} iconBg="#FF3B30" label="Réinitialiser les accès" destructive isLast
            onClick={() => setResetOpen(true)} 
          />
        </Group>
      </main>

      <BiometricSheet open={bioOpen} step={bioStep} title="Activer Face ID" description="Sécurisez l'accès à vos coffres avec la reconnaissance biométrique." actionLabel="Configurer maintenant" successTitle="Configuration réussie" onStart={startBioSetup} onClose={() => setBioOpen(false)} />
      
      <ActionSheet open={resetOpen} onClose={() => setResetOpen(false)} message="Voulez-vous supprimer les empreintes biométriques enregistrées sur cet appareil ?" confirmLabel="Supprimer les accès" onConfirm={() => { localStorage.removeItem('app-webauthn-credential-id'); setBiometrics(false); setResetOpen(false); }} />
    </div>
  );
}
