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
  mathHistory: 'd3-math-history',
  theme: 'app-theme-colors',
  currency: 'app-currency',
  biometrics: 'app-biometrics',
  autoLock: 'app-autolock',
  privacyMode: 'app-privacy-mode',
  advancedStats: 'app-advanced-stats',
  balanceHidden: 'app-balance-hidden',
  webauthnId: 'app-webauthn-credential-id'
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

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('privacy-mode-active', privacyMode);
  }, [hydrated, privacyMode]);

  const savePreference = useCallback(
    (key: string, value: any, update: (next: any) => void) => {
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
        toast({ variant: 'destructive', title: "Non supporté", description: "Votre appareil ne supporte pas la biométrie." });
        return;
      }
      if (hasRegisteredBiometrics()) {
        setBiometrics(true);
        writeValue(STORAGE_KEYS.biometrics, 'true');
        toast({ title: "Biométrie activée", description: "Votre coffre est désormais sécurisé." });
      } else {
        setIsSettingUpBio(true);
        setSetupStep('intro');
      }
    } else {
      setBiometrics(false);
      writeValue(STORAGE_KEYS.biometrics, 'false');
      toast({ title: "Biométrie désactivée" });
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
        toast({ title: "Enrôlement réussi", description: "Sécurité biométrique active." });
      }, 1500);
    } else {
      setSetupStep('error');
      toast({ variant: 'destructive', title: "Échec de l'enrôlement" });
    }
  };

  const handleExport = () => {
    try {
      const backup: Record<string, any> = {
        version: '4.2.0',
        exportedAt: new Date().toISOString(),
        data: {}
      };

      // Collect all relevant data from localStorage
      Object.entries(STORAGE_KEYS).forEach(([_, key]) => {
        const value = window.localStorage.getItem(key);
        if (value !== null) {
          try {
            backup.data[key] = JSON.parse(value);
          } catch {
            backup.data[key] = value;
          }
        }
      });

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const anchor = document.createElement('a');
      anchor.href = URL.createObjectURL(blob);
      anchor.download = `d3-elite-backup-${new Date().toISOString().slice(0, 10)}.json`;
      anchor.click();
      
      toast({ 
        title: 'Sauvegarde exportée', 
        description: 'Vos données ont été téléchargées avec succès.' 
      });
    } catch (error) {
      console.error('Export error:', error);
      toast({ 
        variant: 'destructive', 
        title: 'Erreur export', 
        description: 'Une erreur est survenue lors de la création du fichier.' 
      });
    }
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    
    setIsImporting(true);
    try {
      const text = await file.text();
      const backup = JSON.parse(text);

      if (!backup.data || typeof backup.data !== 'object') {
        throw new Error('Format de fichier invalide');
      }

      // Restore each key
      Object.entries(backup.data).forEach(([key, value]) => {
        const stringValue = typeof value === 'string' ? value : JSON.stringify(value);
        window.localStorage.setItem(key, stringValue);
      });

      toast({ 
        title: 'Importation réussie', 
        description: 'L\'application va redémarrer pour appliquer les changements.' 
      });

      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      console.error('Import error:', error);
      toast({ 
        variant: 'destructive', 
        title: 'Échec de l\'importation', 
        description: 'Le fichier est corrompu ou invalide.' 
      });
    } finally {
      setIsImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClearAll = () => {
    localStorage.clear();
    toast({ title: 'Coffre réinitialisé' });
    setTimeout(() => {
      window.location.assign('/');
    }, 500);
  };

  if (!hydrated) return null;

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-2xl space-y-8 pb-32 pt-6 px-4"
    >
      <header className="flex items-center gap-4 px-1">
        <button onClick={() => router.push('/')} className="h-10 w-10 flex items-center justify-center rounded-2xl bg-neutral-50 active:scale-90 transition-all">
          <ArrowLeft size={20} className="text-neutral-400" />
        </button>
        <div>
          <h1 className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">RÉGLAGES<span className="text-primary">.</span></h1>
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Préférences système</p>
        </div>
      </header>

      <input ref={fileInputRef} type="file" onChange={handleFileChange} accept=".json" className="sr-only" />

      {/* Biometric Setup Modal */}
      <Dialog open={isSettingUpBio} onOpenChange={setIsSettingUpBio}>
        <DialogContent className="rounded-[40px] p-8 max-w-[90vw] border-none bg-white shadow-3xl flex flex-col items-center text-center [&>button]:hidden">
          <AnimatePresence mode="wait">
            {setupStep === 'intro' && (
              <motion.div key="intro" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-6 w-full">
                <div className="h-20 w-20 bg-primary/10 rounded-[28px] flex items-center justify-center mx-auto">
                  <Fingerprint className="h-10 w-10 text-primary" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-[1000] tracking-tighter">Sécurité Biométrique</h3>
                  <p className="text-sm text-neutral-500">Activez FaceID ou TouchID pour protéger votre coffre.</p>
                </div>
                <Button onClick={startBioSetup} className="w-full h-14 rounded-2xl bg-primary text-white font-black">Lancer l'enrôlement</Button>
                <Button variant="ghost" onClick={() => setIsSettingUpBio(false)} className="w-full text-xs font-bold text-neutral-400">Plus tard</Button>
              </motion.div>
            )}
            {setupStep === 'scanning' && (
              <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 py-4 w-full">
                <div className="relative h-24 w-24 mx-auto">
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="absolute inset-0 border-4 border-primary/20 border-t-primary rounded-full" />
                  <div className="absolute inset-0 flex items-center justify-center"><Scan className="h-10 w-10 text-primary animate-pulse" /></div>
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-primary animate-pulse">Signature en cours...</p>
              </motion.div>
            )}
            {setupStep === 'success' && (
              <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6 w-full">
                <div className="h-20 w-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto"><CheckCircle2 className="h-10 w-10 text-emerald-500" /></div>
                <h3 className="text-xl font-[1000] tracking-tighter text-emerald-600">Dispositif lié !</h3>
              </motion.div>
            )}
            {setupStep === 'error' && (
              <motion.div key="error" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6 w-full">
                <div className="h-20 w-20 bg-rose-500/10 rounded-full flex items-center justify-center mx-auto"><AlertCircle className="h-10 w-10 text-rose-500" /></div>
                <h3 className="text-xl font-[1000] tracking-tighter text-rose-600">Erreur</h3>
                <Button onClick={() => setIsSettingUpBio(false)} className="w-full h-14 rounded-2xl bg-neutral-100 font-black">Fermer</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      <div className="space-y-7">
        <SettingsSection title="Apparence">
          <SettingsItem 
            icon={Palette} 
            label="Accent" 
            description="Personnalisation visuelle"
            right={
              <div className="flex gap-1.5 p-1 bg-neutral-50 rounded-xl border border-neutral-100/50">
                {THEME_ACCENTS.map((acc) => (
                  <button
                    key={acc.color}
                    onClick={() => handleThemeChange(acc.color)}
                    className={cn(
                      "h-5 w-5 rounded-full border-2 transition-all active:scale-90",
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
            description="Masquer tous les montants"
            right={<Switch checked={privacyMode} onCheckedChange={(val) => savePreference(STORAGE_KEYS.privacyMode, val, setPrivacyMode)} />}
          />
        </SettingsSection>

        <SettingsSection title="Intelligence Locale">
          <SettingsItem 
            icon={TrendingUp} 
            label="Analyses Avancées" 
            description="Tendances et prévisions locales"
            right={<Switch checked={advancedStats} onCheckedChange={(val) => savePreference(STORAGE_KEYS.advancedStats, val, setAdvancedStats)} />}
          />
          <SettingsItem 
            icon={Wallet} 
            label="Devise" 
            right={
              <select 
                value={currency} 
                onChange={(e) => setCurrency(e.target.value)}
                className="h-9 rounded-xl bg-primary/10 border-none text-[10px] font-black uppercase tracking-widest text-primary px-3 outline-none"
              >
                <option value="FCFA">FCFA</option>
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
              </select>
            }
          />
        </SettingsSection>

        <SettingsSection title="Sécurité">
          <SettingsItem 
            icon={ShieldCheck} 
            label="FaceID / TouchID" 
            description="Accès sécurisé"
            right={<Switch checked={biometrics} onCheckedChange={handleToggleBio} />}
          />
          <SettingsItem 
            icon={Lock} 
            label="Verrouillage Auto" 
            description="Dès la mise en arrière-plan"
            right={<Switch checked={autoLock} onCheckedChange={(val) => savePreference(STORAGE_KEYS.autoLock, val, setAutoLock)} />}
          />
          <SettingsItem 
            icon={RefreshCcw} 
            label="Ré-enrôler" 
            description="Mettre à jour les clés"
            onClick={() => { setIsSettingUpBio(true); setSetupStep('intro'); }}
          />
        </SettingsSection>

        <SettingsSection title="Données">
          <SettingsItem icon={Download} label="Exporter" description="Sauvegarde JSON" onClick={handleExport} />
          <SettingsItem icon={Upload} label={isImporting ? 'Import...' : 'Importer'} description="Restaurer" onClick={() => fileInputRef.current?.click()} disabled={isImporting} />
          
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button className="group flex w-full items-center justify-between px-5 py-4 text-left hover:bg-rose-50/50 transition-colors active:bg-rose-100/30">
                <span className="flex items-center gap-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                    <Trash2 className="h-5 w-5" />
                  </span>
                  <span className="space-y-0.5">
                    <span className="block text-sm font-bold text-rose-600">Tout effacer</span>
                    <span className="block text-[10px] text-neutral-400 font-medium">Réinitialiser le coffre</span>
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 text-rose-200" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent className="rounded-[40px] p-8 border-none bg-white shadow-3xl">
              <AlertDialogHeader>
                <div className="mx-auto mb-4 h-16 w-16 rounded-3xl bg-rose-50 flex items-center justify-center"><Trash2 className="h-8 w-8 text-rose-500" /></div>
                <AlertDialogTitle className="text-center text-xl font-[1000] tracking-tighter">Confirmation</AlertDialogTitle>
                <AlertDialogDescription className="text-center font-medium leading-relaxed">
                  Cette action supprimera définitivement vos archives, vos objectifs et vos préférences.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter className="mt-8 flex flex-col gap-3">
                <AlertDialogAction onClick={handleClearAll} className="w-full h-14 rounded-2xl bg-rose-500 font-black text-white hover:bg-rose-600 shadow-xl shadow-rose-500/20">Confirmer</AlertDialogAction>
                <AlertDialogCancel className="w-full h-12 rounded-2xl bg-neutral-100 font-black border-none text-neutral-400">Annuler</AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </SettingsSection>
      </div>

      <footer className="py-8 text-center space-y-2">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-300">D3 OBJECTIF ELITE</p>
        <div className="flex items-center justify-center gap-2">
           <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
           <p className="text-[8px] font-bold text-neutral-400 uppercase tracking-widest">Version 4.2.0 • Stockage Local Protégé</p>
        </div>
      </footer>
    </motion.main>
  );
}

function SettingsSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2.5">
      <h2 className="px-5 text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400">{title}</h2>
      <div className="mx-4 overflow-hidden rounded-[28px] border border-neutral-100 bg-white shadow-sm divide-y divide-neutral-50">{children}</div>
    </section>
  );
}

function SettingsItem({ icon: Icon, label, description, right, onClick, disabled = false }: SettingItemProps) {
  const content = (
    <>
      <span className="flex items-center gap-4 min-w-0">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-neutral-50 group-active:bg-primary/10 transition-colors">
          <Icon className="h-5 w-5 text-neutral-400 group-active:text-primary transition-colors" />
        </span>
        <span className="min-w-0 space-y-0.5">
          <span className="block text-sm font-bold tracking-tight text-neutral-900">{label}</span>
          {description && <span className="block text-[10px] text-neutral-400 font-medium leading-tight">{description}</span>}
        </span>
      </span>
      <div className="flex items-center gap-2">
        {right}
        {onClick && !right && <ChevronRight className="h-4 w-4 text-neutral-200" />}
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
