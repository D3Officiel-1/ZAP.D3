'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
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
  ChevronRight,
} from 'lucide-react';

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

type BackupData = {
  goals: any[];
  history: any[];
  version: string;
  exportedAt: string;
};

const MAX_BACKUP_SIZE = 5 * 1024 * 1024;

function readBoolean(key: string, fallback: boolean): boolean {
  if (typeof window === 'undefined') return fallback;
  try {
    const value = window.localStorage.getItem(key);
    if (value === null) return fallback;
    return value === 'true';
  } catch {
    return fallback;
  }
}

function writeValue(key: string, value: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function validateBackup(value: unknown): value is BackupData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, any>;
  return Array.isArray(candidate.goals) && Array.isArray(candidate.history);
}

export default function SettingsPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();
  const { currency, setCurrency } = useSavingsGoals();

  const [hydrated, setHydrated] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(true);
  const [autoLock, setAutoLock] = useState(true);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [totalPrivacy, setTotalPrivacy] = useState(true);
  const [isImporting, setIsImporting] = useState(false);

  useEffect(() => {
    setNotifications(readBoolean(STORAGE_KEYS.notifications, true));
    setBiometrics(readBoolean(STORAGE_KEYS.biometrics, true));
    setAutoLock(readBoolean(STORAGE_KEYS.autoLock, true));
    setPrivacyMode(readBoolean(STORAGE_KEYS.privacyMode, false));
    setTotalPrivacy(readBoolean(STORAGE_KEYS.totalPrivacy, true));
    setHydrated(true);
  }, []);

  const savePreference = useCallback(
    (key: PreferenceKey, value: boolean, update: (next: boolean) => void) => {
      update(value);
      writeValue(key, String(value));
    },
    []
  );

  const handleTogglePrivacy = (enabled: boolean) => {
    savePreference(STORAGE_KEYS.privacyMode, enabled, setPrivacyMode);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('privacy-mode-active', enabled);
    }
    toast({
      title: enabled ? 'Mode discret activé 👁️' : 'Mode discret désactivé 👁️',
      description: enabled ? 'Tes soldes sont maintenant floutés sur l\'accueil.' : 'Tes soldes sont à nouveau visibles.',
    });
  };

  const handleToggleTotalPrivacy = (enabled: boolean) => {
    savePreference(STORAGE_KEYS.totalPrivacy, enabled, setTotalPrivacy);
    toast({
      title: enabled ? 'Protection totale activée 🛡️' : 'Protection totale désactivée 🛡️',
      description: enabled ? 'L\'app se floute dans le sélecteur iOS.' : 'La protection visuelle est désactivée.',
    });
  };

  const handleResetData = () => {
    try {
      [
        STORAGE_KEYS.goals,
        STORAGE_KEYS.history,
        STORAGE_KEYS.theme,
        STORAGE_KEYS.privacyMode,
        STORAGE_KEYS.totalPrivacy,
      ].forEach((key) => window.localStorage.removeItem(key));

      toast({
        variant: 'destructive',
        title: 'Application réinitialisée 🇨🇮',
        description: 'Toutes tes données ont été effacées.',
      });

      setTimeout(() => {
        window.location.assign('/');
      }, 1000);
    } catch {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Impossible de supprimer certaines données.',
      });
    }
  };

  const handleExport = () => {
    try {
      const goals = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.goals) || '[]');
      const history = JSON.parse(window.localStorage.getItem(STORAGE_KEYS.history) || '[]');
      
      const backup: BackupData = {
        goals,
        history,
        version: '3.1.0',
        exportedAt: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mes-objectifs-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({ title: 'Sauvegarde exportée 🇨🇮' });
    } catch {
      toast({ variant: 'destructive', title: 'Erreur d\'exportation' });
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      if (file.size > MAX_BACKUP_SIZE) throw new Error('SIZE_LIMIT');
      
      const content = await file.text();
      const data = JSON.parse(content);
      
      if (!validateBackup(data)) throw new Error('INVALID_BACKUP');

      writeValue(STORAGE_KEYS.goals, JSON.stringify(data.goals));
      writeValue(STORAGE_KEYS.history, JSON.stringify(data.history));
      
      toast({ 
        title: 'Importation réussie 🇨🇮', 
        description: 'Ton patrimoine a été restauré avec succès.' 
      });
      
      setTimeout(() => window.location.reload(), 1500);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Importation impossible',
        description: error.message === 'SIZE_LIMIT' ? 'Fichier trop lourd (max 5 Mo).' : 'Fichier corrompu ou invalide.',
      });
    } finally {
      setIsImporting(false);
      event.target.value = '';
    }
  };

  if (!hydrated) return null;

  return (
    <motion.div 
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-32 pt-4"
    >
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".json" 
        className="hidden" 
      />

      <div className="space-y-6">
        <SettingsSection title="Préférences">
          <SettingsItem 
            icon={Bell} 
            label="Notifications Push" 
            description="Alertes quotidiennes et objectifs"
            right={<Switch checked={notifications} onCheckedChange={(val) => savePreference(STORAGE_KEYS.notifications, val, setNotifications)} />}
          />
          <SettingsItem 
            icon={EyeOff} 
            label="Mode Discret" 
            description="Flouter les soldes sur l'accueil"
            right={<Switch checked={privacyMode} onCheckedChange={handleTogglePrivacy} />}
          />
          <SettingsItem 
            icon={Wallet} 
            label="Devise par défaut" 
            description="Sélectionner la devise d'affichage"
            right={
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="w-[100px] h-8 rounded-xl bg-orange-50 border-orange-100 text-[10px] font-black text-orange-600 focus:ring-0">
                  <SelectValue placeholder="Devise" />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-2xl">
                  <SelectItem value="FCFA" className="text-[10px] font-black uppercase">FCFA</SelectItem>
                  <SelectItem value="EUR" className="text-[10px] font-black uppercase">EUR (€)</SelectItem>
                  <SelectItem value="USD" className="text-[10px] font-black uppercase">USD ($)</SelectItem>
                  <SelectItem value="CAD" className="text-[10px] font-black uppercase">CAD ($)</SelectItem>
                  <SelectItem value="GBP" className="text-[10px] font-black uppercase">GBP (£)</SelectItem>
                </SelectContent>
              </Select>
            }
          />
        </SettingsSection>

        <SettingsSection title="Sécurité">
          <SettingsItem 
            icon={Fingerprint} 
            label="Verrouillage Bio" 
            description="Demander Face ID / Touch ID à l'ouverture"
            right={<Switch checked={biometrics} onCheckedChange={(val) => savePreference(STORAGE_KEYS.biometrics, val, setBiometrics)} />}
          />
          <SettingsItem 
            icon={Lock} 
            label="Verrouillage Auto" 
            description="Verrouiller dès que l'app est fermée"
            right={<Switch checked={autoLock} onCheckedChange={(val) => savePreference(STORAGE_KEYS.autoLock, val, setAutoLock)} />}
          />
        </SettingsSection>

        <SettingsSection title="Confidentialité">
          <SettingsItem 
            icon={ShieldCheck} 
            label="Protection Multitâche" 
            description="Flouter l'app dans le sélecteur iOS"
            right={<Switch checked={totalPrivacy} onCheckedChange={handleToggleTotalPrivacy} />}
          />
        </SettingsSection>

        <SettingsSection title="Données & Stockage">
          <SettingsItem 
            icon={Download} 
            label="Exporter mes données" 
            description="Sauvegarder mon patrimoine (JSON)"
            onClick={handleExport}
          />
          <SettingsItem 
            icon={Upload} 
            label={isImporting ? 'Importation...' : 'Importer des données'} 
            description="Restaurer depuis une sauvegarde"
            onClick={() => fileInputRef.current?.click()}
          />
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <div className="flex items-center justify-between px-6 py-4 active:bg-rose-50/50 transition-colors cursor-pointer group">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-2xl bg-rose-50 flex items-center justify-center transition-transform group-active:scale-90">
                    <Trash2 className="h-5 w-5 text-rose-500" />
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold tracking-tight text-rose-500">Réinitialiser l'application</span>
                    <p className="text-[10px] text-rose-400/70 font-medium">Vider le coffre et l'historique</p>
                  </div>
                </div>
                <ChevronRight className="h-4 w-4 text-rose-200" />
              </div>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-[40px] border-none p-8 max-w-[90vw] mx-auto bg-white/95 backdrop-blur-2xl shadow-3xl">
              <AlertDialogHeader className="space-y-3">
                <div className="h-16 w-16 bg-rose-50 rounded-[24px] flex items-center justify-center mx-auto mb-2">
                  <Trash2 className="h-8 w-8 text-rose-500" />
                </div>
                <AlertDialogTitle className="text-2xl font-[1000] tracking-tighter text-center">Effacement total ?</AlertDialogTitle>
                <AlertDialogDescription className="text-sm font-medium leading-relaxed text-center text-neutral-500">
                  Cette action est irréversible. Tous tes projets d'épargne et ton historique seront définitivement supprimés.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-8 flex flex-col gap-3 sm:flex-col">
                <AlertDialogAction 
                  onClick={handleResetData} 
                  className="w-full rounded-[20px] bg-rose-500 hover:bg-rose-600 text-white font-black h-14 border-none shadow-xl shadow-rose-500/20 text-sm uppercase tracking-widest"
                >
                  Confirmer la suppression
                </AlertDialogAction>
                <AlertDialogCancel className="w-full rounded-[20px] border-none bg-neutral-100 font-bold h-12 text-[10px] uppercase tracking-widest text-neutral-500">
                  Annuler
                </AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SettingsSection>
      </div>
      
      <div className="text-center space-y-1 py-8">
        <p className="text-[9px] font-black text-neutral-300 uppercase tracking-[0.4em]">
          Mes Objectifs 🇨🇮
        </p>
        <p className="text-[8px] font-bold text-neutral-200 uppercase tracking-widest">
          Version 3.1.0 • Coffre-fort Personnel
        </p>
      </div>
    </motion.div>
  );
}

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <p className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 px-5">{title}</p>
      <div className="ios-glass rounded-[32px] overflow-hidden border-white/60 divide-y divide-neutral-100/50 mx-2">
        {children}
      </div>
    </section>
  );
}

function SettingsItem({ icon: Icon, label, description, right, onClick }: any) {
  return (
    <div 
      onClick={onClick}
      className={cn(
        "flex items-center justify-between px-6 py-4 active:bg-neutral-50/50 transition-colors group",
        onClick && "cursor-pointer"
      )}
    >
      <div className="flex items-center gap-4">
        <div className="h-10 w-10 rounded-2xl bg-neutral-50 flex items-center justify-center transition-transform group-active:scale-90">
          <Icon className="h-5 w-5 text-neutral-400 group-hover:text-orange-500 transition-colors" />
        </div>
        <div className="space-y-0.5">
          <span className="text-sm font-bold tracking-tight text-neutral-900">{label}</span>
          {description && <p className="text-[10px] text-neutral-400 font-medium">{description}</p>}
        </div>
      </div>
      {right}
    </div>
  );
}
