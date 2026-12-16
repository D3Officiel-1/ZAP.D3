'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  EyeOff,
  Fingerprint,
  Lock,
  Trash2,
  Download,
  Upload,
  Wallet,
  Scan,
  CheckCircle2,
  AlertCircle,
  Palette,
  ShieldCheck,
  RefreshCcw,
  ChevronRight,
  TrendingUp,
  ArrowLeft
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
import { useSavingsGoals } from '@/lib/savings-store';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { 
  isWebAuthnAvailable, 
  registerBiometrics, 
  hasRegisteredBiometrics 
} from '@/lib/webauthn';
import { getThemeColors, saveThemeColors, applyTheme, defaultColors } from '@/lib/theme';
import { useRouter } from 'next/navigation';

type SettingItemProps = {
  icon: any;
  label: string;
  description?: string;
  right?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
};

const STORAGE_KEYS = {
  goals: 'savings-goals-local',
  history: 'savings-history-local',
  theme: 'app-theme-colors',
  currency: 'app-currency',
  biometrics: 'app-biometrics',
  autoLock: 'app-autolock',
  privacyMode: 'app-privacy-mode',
  advancedStats: 'app-advanced-stats',
  balanceHidden: 'app-balance-hidden',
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

export default function SettingsPage() {
  const { toast } = useToast();
  const router = useRouter();
  const { currency, setCurrency } = useSavingsGoals();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const reduceMotion = useReducedMotion();

  const [hydrated, setHydrated] = useState(false);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [biometrics, setBiometrics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [advancedStats, setAdvancedStats] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  
  const [themeColor, setThemeColor] = useState(defaultColors.primary);
  const [isSettingUpBio, setIsSettingUpBio] = useState(false);
  const [setupStep, setSetupStep] = useState<'intro' | 'scanning' | 'success' | 'error'>('intro');

  useEffect(() => {
    setPrivacyMode(readBoolean(STORAGE_KEYS.privacyMode, false));
    setBiometrics(readBoolean(STORAGE_KEYS.biometrics, false) && hasRegisteredBiometrics());
    setAutoLock(readBoolean(STORAGE_KEYS.autoLock, true));
    setAdvancedStats(readBoolean(STORAGE_KEYS.advancedStats, true));
    
    const colors = getThemeColors();
    setThemeColor(colors.primary);
    
    setHydrated(true);
  }, []);

  const savePreference = useCallback((key: string, value: any, update: (next: any) => void) => {
    update(value);
    writeValue(key, String(value));
  }, []);

  const handleThemeChange = (color: string) => {
    setThemeColor(color);
    const newTheme = { primary: color, background: '#FFFFFF' };
    saveThemeColors(newTheme);
    applyTheme(newTheme);
    toast({ title: "Thème mis à jour" });
  };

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
      Object.entries(STORAGE_KEYS).forEach(([_, key]) => {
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
    setIsImporting(true);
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
    } finally {
      setIsImporting(false);
    }
  };

  if (!hydrated) return null;

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-2xl space-y-8 pb-32 pt-6 px-4"
    >
      <header className="flex items-center gap-4 px-2">
        <button onClick={() => router.push('/home')} className="h-10 w-10 flex items-center justify-center rounded-2xl bg-neutral-50 active:scale-90 transition-all">
          <ArrowLeft size={18} className="text-neutral-400" />
        </button>
        <div>
          <h1 className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">Réglages<span className="text-primary">.</span></h1>
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Préférences système</p>
        </div>
      </header>

      <input ref={fileInputRef} type="file" onChange={handleFileChange} accept=".json" className="sr-only" />

      {/* Bio Dialog - Cleaner */}
      <Dialog open={isSettingUpBio} onOpenChange={setIsSettingUpBio}>
        <DialogContent className="rounded-[32px] p-8 max-w-[90vw] border-none bg-white flex flex-col items-center text-center [&>button]:hidden">
          <AnimatePresence mode="wait">
            {setupStep === 'intro' && (
              <motion.div key="intro" className="space-y-6 w-full">
                <div className="h-16 w-16 bg-primary/10 rounded-[20px] flex items-center justify-center mx-auto text-primary">
                  <Fingerprint size={32} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-[1000] tracking-tighter">Biométrie</h3>
                  <p className="text-xs text-neutral-400">Sécurisez l'accès avec FaceID ou TouchID.</p>
                </div>
                <Button onClick={startBioSetup} className="w-full h-14 rounded-2xl bg-primary text-white font-black uppercase tracking-widest text-[11px]">Enrôler</Button>
                <Button variant="ghost" onClick={() => setIsSettingUpBio(false)} className="w-full text-[10px] font-bold text-neutral-300 uppercase">Plus tard</Button>
              </motion.div>
            )}
            {setupStep === 'scanning' && (
              <div key="scanning" className="space-y-8 py-4 w-full">
                <div className="relative h-16 w-16 mx-auto">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }} className="absolute inset-0 border-2 border-primary/20 border-t-primary rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center"><Scan size={24} className="text-primary animate-pulse" /></div>
                </div>
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-primary animate-pulse">Signature...</p>
              </div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      <div className="space-y-6">
        <SettingsSection title="Visuel">
          <SettingsItem 
            icon={Palette} 
            label="Accent" 
            right={
              <div className="flex gap-1.5 p-1 bg-neutral-50 rounded-xl">
                {THEME_ACCENTS.map((acc) => (
                  <button
                    key={acc.color}
                    onClick={() => handleThemeChange(acc.color)}
                    className={cn(
                      "h-5 w-5 rounded-full border-2 transition-all",
                      themeColor === acc.color ? "border-neutral-900 scale-110 shadow-sm" : "border-transparent"
                    )}
                    style={{ backgroundColor: acc.color }}
                  />
                ))}
              </div>
            }
          />
          <SettingsItem 
            icon={EyeOff} 
            label="Confidentialité" 
            description="Masquer les montants"
            right={<Switch checked={privacyMode} onCheckedChange={(val) => savePreference(STORAGE_KEYS.privacyMode, val, setPrivacyMode)} />}
          />
        </SettingsSection>

        <SettingsSection title="Intelligence">
          <SettingsItem 
            icon={TrendingUp} 
            label="Analyses" 
            description="Calculs prédictifs locaux"
            right={<Switch checked={advancedStats} onCheckedChange={(val) => savePreference(STORAGE_KEYS.advancedStats, val, setAdvancedStats)} />}
          />
          <SettingsItem 
            icon={Wallet} 
            label="Devise" 
            right={
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
                className="h-8 rounded-lg bg-primary/10 text-[9px] font-black uppercase tracking-widest text-primary px-2 outline-none"
              >
                <option value="FCFA">FCFA</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
              </select>
            }
          />
        </SettingsSection>

        <SettingsSection title="Sécurité">
          <SettingsItem 
            icon={ShieldCheck} 
            label="Biométrie" 
            right={<Switch checked={biometrics} onCheckedChange={handleToggleBio} />}
          />
          <SettingsItem 
            icon={Lock} 
            label="Verrouillage Auto" 
            right={<Switch checked={autoLock} onCheckedChange={(val) => savePreference(STORAGE_KEYS.autoLock, val, setAutoLock)} />}
          />
          <SettingsItem 
            icon={RefreshCcw} 
            label="Ré-enrôler" 
            onClick={() => { setIsSettingUpBio(true); setSetupStep('intro'); }}
          />
        </SettingsSection>

        <SettingsSection title="Maintenance">
          <SettingsItem icon={Download} label="Exporter" onClick={handleExport} />
          <SettingsItem icon={Upload} label="Importer" onClick={() => fileInputRef.current?.click()} />
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="flex w-full items-center justify-between px-5 py-4 active:bg-rose-50/50 transition-colors">
                <span className="flex items-center gap-4">
                  <div className="h-9 w-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                    <Trash2 size={18} />
                  </div>
                  <span className="text-[13px] font-bold text-rose-600 uppercase tracking-tight">Réinitialiser</span>
                </span>
                <ChevronRight size={14} className="text-rose-200" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-[32px] p-8 border-none bg-white">
              <AlertDialogHeader>
                <h3 className="text-center text-xl font-[1000] tracking-tighter">Confirmation</h3>
                <p className="text-center text-xs text-neutral-400 leading-relaxed uppercase tracking-wider">Toutes les données seront supprimées.</p>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-8 flex flex-col gap-3">
                <AlertDialogAction onClick={() => { localStorage.clear(); window.location.assign('/'); }} className="w-full h-14 rounded-2xl bg-rose-500 font-black text-white text-[11px] uppercase tracking-widest">Confirmer</AlertDialogAction>
                <AlertDialogCancel className="w-full h-12 rounded-2xl bg-neutral-100 font-bold border-none text-[10px] uppercase tracking-widest">Annuler</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SettingsSection>
      </div>
      
      <footer className="py-12 text-center">
        <p className="text-[8px] font-black uppercase tracking-[0.4em] text-neutral-200">Elite Financial Core v4.2</p>
      </footer>
    </motion.main>
  );
}

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <h2 className="px-4 text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300">{title}</h2>
      <div className="overflow-hidden rounded-[28px] border border-neutral-100 bg-white divide-y divide-neutral-50">{children}</div>
    </div>
  );
}

function SettingsItem({ icon: Icon, label, description, right, onClick, disabled = false }: SettingItemProps) {
  const content = (
    <>
      <div className="flex items-center gap-4 min-w-0">
        <div className="h-9 w-9 flex items-center justify-center rounded-xl bg-neutral-50 group-active:bg-primary/5 transition-colors">
          <Icon size={18} className="text-neutral-400 group-active:text-primary transition-colors" />
        </div>
        <div className="space-y-0.5">
          <p className="text-[13px] font-bold tracking-tight text-neutral-900">{label}</p>
          {description && <p className="text-[9px] text-neutral-300 font-bold uppercase tracking-widest">{description}</p>}
        </div>
      </div>
      <div className="flex items-center gap-2">
        {right}
        {onClick && !right && <ChevronRight size={14} className="text-neutral-200" />}
      </div>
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
