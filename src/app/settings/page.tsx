'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ComponentType,
  type ReactNode,
} from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  Download,
  EyeOff,
  Fingerprint,
  Lock,
  ShieldCheck,
  Trash2,
  Upload,
  Wallet,
  Scan,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { LucideProps } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSavingsGoals } from '@/lib/savings-store';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { 
  isWebAuthnAvailable, 
  registerBiometrics, 
  hasRegisteredBiometrics 
} from '@/lib/webauthn';
import { AnimatePresence } from 'framer-motion';

type SettingIcon = ComponentType<LucideProps>;
type SettingItemProps = {
  icon: SettingIcon;
  label: string;
  description?: string;
  right?: ReactNode;
  onClick?: () => void;
  destructive?: boolean;
};

type BackupData = {
  goals?: unknown[];
  history?: unknown[];
  version?: string;
  exportedAt?: string;
};

type PreferenceKey =
  | 'app-notifications'
  | 'app-biometrics'
  | 'app-autolock'
  | 'app-privacy-mode'
  | 'app-total-privacy';

const STORAGE_KEYS = {
  goals: 'savings-goals-local',
  history: 'savings-history-local',
  theme: 'app-theme-colors',
  notifications: 'app-notifications',
  biometrics: 'app-biometrics',
  autoLock: 'app-autolock',
  privacyMode: 'app-privacy-mode',
  totalPrivacy: 'app-total-privacy',
} as const;

const DEFAULT_PREFERENCES: Record<PreferenceKey, boolean> = {
  'app-notifications': true,
  'app-biometrics': false,
  'app-autolock': true,
  'app-privacy-mode': false,
  'app-total-privacy': true,
};

const MAX_BACKUP_SIZE = 5 * 1024 * 1024;

function readBoolean(key: PreferenceKey, fallback: boolean): boolean {
  try {
    const value = window.localStorage.getItem(key);
    if (value === null) return fallback;
    return value === 'true';
  } catch {
    return fallback;
  }
}

function writeValue(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function validateBackup(value: unknown): value is BackupData {
  if (!isRecord(value)) return false;

  const hasGoals = Array.isArray(value.goals);
  const hasHistory = Array.isArray(value.history);

  return (hasGoals || hasHistory)
    && (!('goals' in value) || hasGoals)
    && (!('history' in value) || hasHistory);
}

export default function SettingsPage() {
  const { toast } = useToast();
  const { currency, setCurrency } = useSavingsGoals();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  const [hydrated, setHydrated] = useState(false);
  const [notifications, setNotifications] = useState(DEFAULT_PREFERENCES['app-notifications']);
  const [biometrics, setBiometrics] = useState(DEFAULT_PREFERENCES['app-biometrics']);
  const [autoLock, setAutoLock] = useState(DEFAULT_PREFERENCES['app-autolock']);
  const [privacyMode, setPrivacyMode] = useState(DEFAULT_PREFERENCES['app-privacy-mode']);
  const [totalPrivacy, setTotalPrivacy] = useState(DEFAULT_PREFERENCES['app-total-privacy']);
  const [isImporting, setIsImporting] = useState(false);

  const [isSettingUpBio, setIsSettingUpBio] = useState(false);
  const [setupStep, setSetupStep] = useState<'intro' | 'scanning' | 'success' | 'error'>('intro');

  useEffect(() => {
    setNotifications(readBoolean(STORAGE_KEYS.notifications, true));
    
    // On vérifie si la bio est activée ET si un jeton existe réellement
    const bioPref = readBoolean(STORAGE_KEYS.biometrics, false);
    const tokenExists = hasRegisteredBiometrics();
    setBiometrics(bioPref && tokenExists);

    setAutoLock(readBoolean(STORAGE_KEYS.autoLock, true));
    setPrivacyMode(readBoolean(STORAGE_KEYS.privacyMode, false));
    setTotalPrivacy(readBoolean(STORAGE_KEYS.totalPrivacy, true));
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('privacy-mode-active', privacyMode);
  }, [hydrated, privacyMode]);

  const savePreference = useCallback(
    (key: PreferenceKey, value: boolean, update: (next: boolean) => void) => {
      update(value);
      writeValue(key, String(value));
    },
    [],
  );

  const handleToggleBio = async (enabled: boolean) => {
    if (enabled) {
      const available = await isWebAuthnAvailable();
      if (!available) {
        toast({
          variant: 'destructive',
          title: "Non supporté",
          description: "Votre appareil ne supporte pas l'authentification biométrique WebAuthn."
        });
        return;
      }

      if (hasRegisteredBiometrics()) {
        setBiometrics(true);
        writeValue(STORAGE_KEYS.biometrics, 'true');
        toast({ title: "Sécurité réactivée", description: "Le verrouillage biométrique est actif." });
      } else {
        setIsSettingUpBio(true);
        setSetupStep('intro');
      }
    } else {
      setBiometrics(false);
      writeValue(STORAGE_KEYS.biometrics, 'false');
      toast({ title: "Sécurité suspendue", description: "Le verrouillage ne sera plus demandé." });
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
        toast({ title: "Biométrie configurée ✅", description: "Votre identité a été enregistrée." });
      }, 1500);
    } else {
      setSetupStep('error');
    }
  };

  const handleResetData = () => {
    try {
      localStorage.clear();
      toast({
        title: 'Données réinitialisées',
        description: 'L\'application a été remise à zéro.',
      });
      window.location.assign('/');
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Impossible d\'effacer toutes les données.',
      });
    }
  };

  const handleExport = () => {
    try {
      const goalsRaw = window.localStorage.getItem(STORAGE_KEYS.goals) ?? '[]';
      const historyRaw = window.localStorage.getItem(STORAGE_KEYS.history) ?? '[]';
      const backup: BackupData = {
        goals: JSON.parse(goalsRaw),
        history: JSON.parse(historyRaw),
        version: '4.0.0',
        exportedAt: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = `d3-objectif-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      toast({ title: 'Sauvegarde exportée', description: 'Le fichier JSON a été téléchargé.' });
    } catch {
      toast({ variant: 'destructive', title: 'Exportation impossible' });
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (!validateBackup(parsed)) throw new Error('INVALID_BACKUP');

      writeValue(STORAGE_KEYS.goals, JSON.stringify(parsed.goals ?? []));
      writeValue(STORAGE_KEYS.history, JSON.stringify(parsed.history ?? []));

      toast({ title: 'Importation réussie' });
      window.location.reload();
    } catch {
      toast({ variant: 'destructive', title: 'Fichier invalide' });
    } finally {
      setIsImporting(false);
      event.currentTarget.value = '';
    }
  };

  if (!hydrated) return null;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.28, ease: [0.23, 1, 0.32, 1] }}
      className="space-y-8 pb-32 pt-4"
    >
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        accept="application/json,.json"
        className="sr-only"
      />

      {/* Bio Setup Dialog */}
      <Dialog open={isSettingUpBio} onOpenChange={setIsSettingUpBio}>
        <DialogContent className="rounded-[40px] p-8 max-w-[90vw] border-none bg-white shadow-3xl flex flex-col items-center text-center [&>button]:hidden">
          <AnimatePresence mode="wait">
            {setupStep === 'intro' && (
              <motion.div 
                key="intro"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="space-y-6"
              >
                <div className="h-20 w-20 bg-orange-500/10 rounded-[28px] flex items-center justify-center mx-auto border border-orange-500/20">
                  <Fingerprint className="h-10 w-10 text-orange-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-[1000] tracking-tighter text-neutral-900">Activer FaceID / TouchID</h3>
                  <p className="text-sm text-neutral-500 font-medium">Liez votre appareil de façon sécurisée via WebAuthn pour verrouiller votre coffre.</p>
                </div>
                <Button onClick={startBioSetup} className="w-full h-14 rounded-2xl orange-gradient font-black">
                  Lancer le scan
                </Button>
                <Button variant="ghost" onClick={() => setIsSettingUpBio(false)} className="w-full text-xs font-bold text-neutral-400">
                  Plus tard
                </Button>
              </motion.div>
            )}

            {setupStep === 'scanning' && (
              <motion.div 
                key="scanning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-8 py-4"
              >
                <div className="relative h-24 w-24 mx-auto">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-orange-500/20 border-t-orange-500 rounded-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Scan className="h-10 w-10 text-orange-500 animate-pulse" />
                  </div>
                </div>
                <p className="text-sm font-black uppercase tracking-widest text-orange-500 animate-pulse">Vérification système...</p>
              </motion.div>
            )}

            {setupStep === 'success' && (
              <motion.div 
                key="success"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="h-20 w-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto border border-emerald-500/20">
                  <CheckCircle2 className="h-10 w-10 text-emerald-500" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-[1000] tracking-tighter text-emerald-600">Jeton Enregistré !</h3>
                  <p className="text-sm text-neutral-500 font-medium">Votre appareil est lié de façon sécurisée.</p>
                </div>
              </motion.div>
            )}

            {setupStep === 'error' && (
              <motion.div 
                key="error"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-6"
              >
                <div className="h-20 w-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto border border-rose-500/20">
                  <AlertCircle className="h-10 w-10 text-rose-500" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-[1000] tracking-tighter text-rose-600">Échec</h3>
                  <p className="text-sm text-neutral-500 font-medium">La configuration a été annulée ou l'accès a été refusé.</p>
                </div>
                <Button onClick={() => setIsSettingUpBio(false)} className="w-full h-14 rounded-2xl bg-neutral-100 font-black text-neutral-900">
                  Fermer
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      <div className="space-y-6">
        <SettingsSection title="Préférences">
          <SettingsItem 
            icon={Bell} 
            label="Notifications" 
            description="Alertes quotidiennes et rappels"
            right={<Switch checked={notifications} onCheckedChange={(val) => savePreference(STORAGE_KEYS.notifications, val, setNotifications)} />}
          />
          <SettingsItem 
            icon={EyeOff} 
            label="Mode discret" 
            description="Flouter les montants sur l'accueil"
            right={<Switch checked={privacyMode} onCheckedChange={(val) => savePreference(STORAGE_KEYS.privacyMode, val, setPrivacyMode)} />}
          />
          <SettingsItem 
            icon={Wallet} 
            label="Devise par défaut" 
            description="Monnaie utilisée pour tous les calculs"
            right={
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="w-[110px] h-8 rounded-xl bg-orange-50 border-orange-100 text-[10px] font-black text-orange-600 focus:ring-0">
                  <SelectValue placeholder="Devise" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-2xl">
                  <SelectItem value="FCFA" className="text-[10px] font-black uppercase">FCFA</SelectItem>
                  <SelectItem value="EUR" className="text-[10px] font-black uppercase">EUR (€)</SelectItem>
                  <SelectItem value="USD" className="text-[10px] font-black uppercase">USD ($)</SelectItem>
                  <SelectItem value="CAD" className="text-[10px] font-black uppercase">CAD ($)</SelectItem>
                </SelectContent>
              </Select>
            }
          />
        </SettingsSection>

        <SettingsSection title="Sécurité">
          <SettingsItem 
            icon={Fingerprint} 
            label="Accès Biométrique Matériel" 
            description="FaceID / TouchID via WebAuthn"
            right={<Switch checked={biometrics} onCheckedChange={handleToggleBio} />}
          />
          <SettingsItem 
            icon={Lock} 
            label="Verrouillage Auto" 
            description="Verrouiller à chaque sortie d'app"
            right={<Switch checked={autoLock} onCheckedChange={(val) => savePreference(STORAGE_KEYS.autoLock, val, setAutoLock)} />}
          />
        </SettingsSection>

        <SettingsSection title="Confidentialité">
          <SettingsItem 
            icon={ShieldCheck} 
            label="Protection Multitâche" 
            description="Flouter l'aperçu de l'app sur iOS"
            right={<Switch checked={totalPrivacy} onCheckedChange={(val) => savePreference(STORAGE_KEYS.totalPrivacy, val, setTotalPrivacy)} />}
          />
        </SettingsSection>

        <SettingsSection title="Données et stockage">
          <SettingsItem
            icon={Download}
            label="Exporter mes données"
            description="Télécharger une sauvegarde JSON"
            onClick={handleExport}
          />
          <SettingsItem
            icon={Upload}
            label={isImporting ? 'Importation…' : 'Importer des données'}
            description="Restaurer une sauvegarde (5 Mo max)"
            onClick={() => fileInputRef.current?.click()}
            disabled={isImporting}
          />

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button
                type="button"
                className="group flex w-full items-center justify-between px-5 py-4 text-left transition-colors hover:bg-rose-50/70 dark:hover:bg-rose-950/20 sm:px-6"
              >
                <span className="flex min-w-0 items-center gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-100 dark:bg-rose-950/50">
                    <Trash2 className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                  </span>
                  <span className="min-w-0 space-y-0.5">
                    <span className="block text-sm font-semibold text-rose-700 dark:text-rose-400">
                      Réinitialiser l'application
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      Effacer tout définitivement de cet appareil
                    </span>
                  </span>
                </span>
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="mx-auto w-[calc(100%-2rem)] max-w-md rounded-[40px] p-8 border-none bg-white shadow-3xl">
              <AlertDialogHeader>
                <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100">
                  <Trash2 className="h-7 w-7 text-rose-600" />
                </div>
                <AlertDialogTitle className="text-center text-xl font-[1000] tracking-tighter">
                  Tout effacer ?
                </AlertDialogTitle>
                <AlertDialogDescription className="text-center font-medium">
                  Cette action est irréversible. Vos objectifs, votre historique et vos réglages seront supprimés.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-6 flex flex-col gap-2">
                <AlertDialogAction
                  onClick={handleResetData}
                  className="w-full h-14 rounded-2xl bg-rose-500 font-black text-white hover:bg-rose-600"
                >
                  Confirmer la suppression
                </AlertDialogAction>
                <AlertDialogCancel className="w-full h-14 rounded-2xl bg-neutral-100 font-black border-none">
                  Annuler
                </AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SettingsSection>
      </div>

      <footer className="space-y-1 py-6 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-muted-foreground">
          D3 OBJECTIF
        </p>
        <p className="text-xs text-muted-foreground opacity-50 font-bold tracking-tighter">Version 4.0.0 · PWA Élite</p>
      </footer>
    </motion.div>
  );
}

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="px-5 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </h2>
      <div className="mx-2 divide-y divide-border/60 overflow-hidden rounded-[32px] border border-border/60 bg-background/75 shadow-sm backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
        {children}
      </div>
    </section>
  );
}

function SettingsItem({
  icon: Icon,
  label,
  description,
  right,
  onClick,
  disabled = false,
}: SettingItemProps & { disabled?: boolean }) {
  const content = (
    <>
      <span className="flex min-w-0 items-center gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-muted transition-colors group-hover:bg-orange-100">
          <Icon
            className="h-5 w-5 text-muted-foreground transition-colors group-hover:text-orange-600"
          />
        </span>
        <span className="min-w-0 space-y-0.5">
          <span className="block text-sm font-bold tracking-tight text-foreground">{label}</span>
          {description && (
            <span className="block text-[10px] leading-relaxed text-muted-foreground font-medium">{description}</span>
          )}
        </span>
      </span>
      {right}
    </>
  );

  const className = cn(
    'group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors sm:px-6',
    onClick && 'cursor-pointer hover:bg-muted/60',
    disabled && 'cursor-not-allowed opacity-60',
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} disabled={disabled} className={className}>
        {content}
      </button>
    );
  }

  return <div className={className}>{content}</div>;
}
