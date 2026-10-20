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
  Trash2,
  Upload,
  Wallet,
  Scan,
  CheckCircle2,
  AlertCircle,
  Palette,
  Languages,
  ShieldCheck,
  RefreshCcw,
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
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { 
  isWebAuthnAvailable, 
  registerBiometrics, 
  hasRegisteredBiometrics 
} from '@/lib/webauthn';
import { AnimatePresence } from 'framer-motion';
import { getThemeColors, saveThemeColors, applyTheme, defaultColors } from '@/lib/theme';

type SettingItemProps = {
  icon: any;
  label: string;
  description?: string;
  right?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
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
  | 'app-language';

const STORAGE_KEYS = {
  goals: 'savings-goals-local',
  history: 'savings-history-local',
  theme: 'app-theme-colors',
  notifications: 'app-notifications',
  biometrics: 'app-biometrics',
  autoLock: 'app-autolock',
  privacyMode: 'app-privacy-mode',
  language: 'app-language',
} as const;

const THEME_ACCENTS = [
  { name: 'Orange', color: '#FF9500' },
  { name: 'Bleu', color: '#007AFF' },
  { name: 'Vert', color: '#34C759' },
  { name: 'Indigo', color: '#5856D6' },
  { name: 'Rose', color: '#FF2D55' },
];

function readBoolean(key: string, fallback: boolean): boolean {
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

export default function SettingsPage() {
  const { toast } = useToast();
  const { currency, setCurrency, goals, transactions } = useSavingsGoals();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  const [hydrated, setHydrated] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [language, setLanguage] = useState('fr');
  const [isImporting, setIsImporting] = useState(false);
  
  const [themeColor, setThemeColor] = useState(defaultColors.primary);
  const [isSettingUpBio, setIsSettingUpBio] = useState(false);
  const [setupStep, setSetupStep] = useState<'intro' | 'scanning' | 'success' | 'error'>('intro');

  useEffect(() => {
    setNotifications(readBoolean(STORAGE_KEYS.notifications, true));
    setBiometrics(readBoolean(STORAGE_KEYS.biometrics, false) && hasRegisteredBiometrics());
    setAutoLock(readBoolean(STORAGE_KEYS.autoLock, true));
    setPrivacyMode(readBoolean(STORAGE_KEYS.privacyMode, false));
    setLanguage(window.localStorage.getItem(STORAGE_KEYS.language) || 'fr');
    
    const colors = getThemeColors();
    setThemeColor(colors.primary);
    
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('privacy-mode-active', privacyMode);
  }, [hydrated, privacyMode]);

  const savePreference = useCallback(
    (key: PreferenceKey, value: any, update: (next: any) => void) => {
      update(value);
      writeValue(key, String(value));
    },
    [],
  );

  const handleThemeChange = (color: string) => {
    setThemeColor(color);
    const newTheme = { primary: color, background: '#FFFFFF' };
    saveThemeColors(newTheme);
    applyTheme(newTheme);
    toast({ title: "Thème mis à jour", description: `Nouvel accent appliqué.` });
  };

  const handleToggleBio = async (enabled: boolean) => {
    if (enabled) {
      const available = await isWebAuthnAvailable();
      if (!available) {
        toast({
          variant: 'destructive',
          title: "Non supporté",
          description: "Votre appareil ne supporte pas la biométrie."
        });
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
        toast({ title: "Configuration réussie" });
      }, 1500);
    } else {
      setSetupStep('error');
    }
  };

  const handleExport = () => {
    try {
      const backup: BackupData = {
        goals: JSON.parse(window.localStorage.getItem(STORAGE_KEYS.goals) || '[]'),
        history: JSON.parse(window.localStorage.getItem(STORAGE_KEYS.history) || '[]'),
        version: '4.2.0',
        exportedAt: new Date().toISOString(),
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const anchor = document.createElement('a');
      anchor.href = URL.createObjectURL(blob);
      anchor.download = `d3-backup-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      toast({ title: 'Sauvegarde exportée' });
    } catch {
      toast({ variant: 'destructive', title: 'Erreur export' });
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    setIsImporting(true);
    try {
      const parsed = JSON.parse(await file.text());
      writeValue(STORAGE_KEYS.goals, JSON.stringify(parsed.goals || []));
      writeValue(STORAGE_KEYS.history, JSON.stringify(parsed.history || []));
      toast({ title: 'Importation réussie' });
      window.location.reload();
    } catch {
      toast({ variant: 'destructive', title: 'Fichier invalide' });
    } finally {
      setIsImporting(false);
    }
  };

  if (!hydrated) return null;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-8 pb-32 pt-4"
    >
      <input ref={fileInputRef} type="file" onChange={handleFileChange} accept=".json" className="sr-only" />

      {/* Biometric Setup Modal */}
      <Dialog open={isSettingUpBio} onOpenChange={setIsSettingUpBio}>
        <DialogContent className="rounded-[40px] p-8 max-w-[90vw] border-none bg-white shadow-3xl flex flex-col items-center text-center [&>button]:hidden">
          <AnimatePresence mode="wait">
            {setupStep === 'intro' && (
              <motion.div key="intro" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="h-20 w-20 bg-orange-500/10 rounded-[28px] flex items-center justify-center mx-auto">
                  <Fingerprint className="h-10 w-10 text-orange-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-[1000] tracking-tighter">Activer la Sécurité</h3>
                  <p className="text-sm text-neutral-500">Liez votre appareil via FaceID ou TouchID.</p>
                </div>
                <Button onClick={startBioSetup} className="w-full h-14 rounded-2xl orange-gradient font-black">Lancer le scan</Button>
                <Button variant="ghost" onClick={() => setIsSettingUpBio(false)} className="w-full text-xs font-bold text-neutral-400">Annuler</Button>
              </motion.div>
            )}
            {setupStep === 'scanning' && (
              <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 py-4">
                <div className="relative h-24 w-24 mx-auto">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="absolute inset-0 border-4 border-orange-500/20 border-t-orange-500 rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center"><Scan className="h-10 w-10 text-orange-500 animate-pulse" /></div>
                </div>
                <p className="text-sm font-black uppercase tracking-widest text-orange-500 animate-pulse">Vérification...</p>
              </motion.div>
            )}
            {setupStep === 'success' && (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                <div className="h-20 w-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto"><CheckCircle2 className="h-10 w-10 text-emerald-500" /></div>
                <h3 className="text-xl font-[1000] tracking-tighter text-emerald-600">Jeton Lié !</h3>
              </motion.div>
            )}
            {setupStep === 'error' && (
              <motion.div key="error" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                <div className="h-20 w-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto"><AlertCircle className="h-10 w-10 text-rose-500" /></div>
                <h3 className="text-xl font-[1000] tracking-tighter text-rose-600">Échec</h3>
                <Button onClick={() => setIsSettingUpBio(false)} className="w-full h-14 rounded-2xl bg-neutral-100 font-black">Fermer</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      <div className="space-y-6">
        <SettingsSection title="Apparence">
          <SettingsItem 
            icon={Palette} 
            label="Couleur d'accent" 
            description="Personnalise l'ambiance visuelle"
            right={
              <div className="flex gap-1.5 p-1 bg-neutral-50 rounded-xl">
                {THEME_ACCENTS.map((acc) => (
                  <button
                    key={acc.color}
                    onClick={() => handleThemeChange(acc.color)}
                    className={cn(
                      "h-6 w-6 rounded-full border-2 transition-all",
                      themeColor === acc.color ? "border-neutral-900 scale-110" : "border-transparent"
                    )}
                    style={{ backgroundColor: acc.color }}
                  />
                ))}
              </div>
            }
          />
          <SettingsItem 
            icon={EyeOff} 
            label="Mode confidentiel" 
            description="Masque les montants sensibles"
            right={<Switch checked={privacyMode} onCheckedChange={(val) => savePreference(STORAGE_KEYS.privacyMode, val, setPrivacyMode)} />}
          />
        </SettingsSection>

        <SettingsSection title="Préférences Générales">
          <SettingsItem 
            icon={Languages} 
            label="Langue de l'app" 
            right={
              <Select value={language} onValueChange={(val) => savePreference(STORAGE_KEYS.language, val, setLanguage)}>
                <SelectTrigger className="w-[100px] h-8 rounded-xl bg-orange-50 border-orange-100 text-[10px] font-black uppercase tracking-widest text-orange-600">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-2xl">
                  <SelectItem value="fr" className="text-[10px] font-black uppercase">Français</SelectItem>
                  <SelectItem value="en" className="text-[10px] font-black uppercase">English</SelectItem>
                </SelectContent>
              </Select>
            }
          />
          <SettingsItem 
            icon={Wallet} 
            label="Devise" 
            right={
              <Select value={currency} onValueChange={setCurrency}>
                <SelectTrigger className="w-[100px] h-8 rounded-xl bg-orange-50 border-orange-100 text-[10px] font-black uppercase tracking-widest text-orange-600">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-2xl border-none shadow-2xl">
                  <SelectItem value="FCFA" className="text-[10px] font-black uppercase">FCFA</SelectItem>
                  <SelectItem value="EUR" className="text-[10px] font-black uppercase">EUR (€)</SelectItem>
                  <SelectItem value="USD" className="text-[10px] font-black uppercase">USD ($)</SelectItem>
                </SelectContent>
              </Select>
            }
          />
        </SettingsSection>

        <SettingsSection title="Sécurité Élite">
          <SettingsItem 
            icon={ShieldCheck} 
            label="Biométrie Active" 
            description="Verrouillage FaceID / TouchID"
            right={<Switch checked={biometrics} onCheckedChange={handleToggleBio} />}
          />
          <SettingsItem 
            icon={Lock} 
            label="Verrouillage Auto" 
            description="À chaque mise en arrière-plan"
            right={<Switch checked={autoLock} onCheckedChange={(val) => savePreference(STORAGE_KEYS.autoLock, val, setAutoLock)} />}
          />
          <SettingsItem 
            icon={RefreshCcw} 
            label="Ré-enrôler l'appareil" 
            description="Mettre à jour les clés de sécurité"
            onClick={() => { setIsSettingUpBio(true); setSetupStep('intro'); }}
          />
        </SettingsSection>

        <SettingsSection title="Gestion des Données">
          <SettingsItem icon={Download} label="Exporter mes archives" description="Sauvegarde JSON complète" onClick={handleExport} />
          <SettingsItem icon={Upload} label={isImporting ? 'Chargement...' : 'Importer des données'} description="Restaurer une sauvegarde" onClick={() => fileInputRef.current?.click()} disabled={isImporting} />
          
          <div className="px-5 py-4 bg-neutral-50/50 flex justify-between items-center">
             <div className="space-y-0.5">
                <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">Occupation</p>
                <p className="text-[11px] font-bold text-neutral-600">{goals.length} Projets · {transactions.length} Mouvements</p>
             </div>
             <div className="h-8 px-3 rounded-full bg-white border border-neutral-100 flex items-center justify-center">
                <span className="text-[9px] font-black text-neutral-400 uppercase">Local Only</span>
             </div>
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="group flex w-full items-center justify-between px-5 py-4 text-left hover:bg-rose-50/50 transition-colors">
                <span className="flex items-center gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                    <Trash2 className="h-5 w-5" />
                  </span>
                  <span className="space-y-0.5">
                    <span className="block text-sm font-bold text-rose-600">Remise à zéro</span>
                    <span className="block text-[10px] text-neutral-400 font-medium">Effacer définitivement tout le contenu</span>
                  </span>
                </span>
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-[40px] p-8 border-none bg-white shadow-3xl">
              <AlertDialogHeader>
                <div className="mx-auto mb-2 h-14 w-14 rounded-2xl bg-rose-50 flex items-center justify-center"><Trash2 className="h-7 w-7 text-rose-500" /></div>
                <AlertDialogTitle className="text-center text-xl font-[1000] tracking-tighter">Tout effacer ?</AlertDialogTitle>
                <AlertDialogDescription className="text-center font-medium">Cette action est irréversible. Vos archives seront supprimées.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-6 flex flex-col gap-2">
                <AlertDialogAction onClick={() => { localStorage.clear(); window.location.assign('/'); }} className="w-full h-14 rounded-2xl bg-rose-500 font-black">Confirmer</AlertDialogAction>
                <AlertDialogCancel className="w-full h-14 rounded-2xl bg-neutral-100 font-black border-none">Annuler</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SettingsSection>
      </div>

      <footer className="py-8 text-center space-y-2">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-300">D3 OBJECTIF ELITE</p>
        <div className="flex items-center justify-center gap-2">
           <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
           <p className="text-[8px] font-bold text-neutral-400 uppercase tracking-widest">Version 4.2.0 • Local Protected</p>
        </div>
      </footer>
    </motion.div>
  );
}

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="px-5 text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400">{title}</h2>
      <div className="mx-4 overflow-hidden rounded-[28px] border border-neutral-100 bg-white shadow-sm divide-y divide-neutral-50">{children}</div>
    </section>
  );
}

function SettingsItem({ icon: Icon, label, description, right, onClick, disabled = false }: SettingItemProps) {
  const content = (
    <>
      <span className="flex items-center gap-4 min-w-0">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-neutral-50 group-hover:bg-orange-50 transition-colors">
          <Icon className="h-5 w-5 text-neutral-400 group-hover:text-orange-500 transition-colors" />
        </span>
        <span className="min-w-0 space-y-0.5">
          <span className="block text-sm font-bold tracking-tight text-neutral-900">{label}</span>
          {description && <span className="block text-[10px] text-neutral-400 font-medium leading-tight">{description}</span>}
        </span>
      </span>
      {right}
    </>
  );

  const className = cn(
    'group flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-all',
    onClick && !disabled && 'cursor-pointer active:bg-neutral-50',
    disabled && 'opacity-50 cursor-not-allowed'
  );

  if (onClick) return <button type="button" onClick={onClick} disabled={disabled} className={className}>{content}</button>;
  return <div className={className}>{content}</div>;
}