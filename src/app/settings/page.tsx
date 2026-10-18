'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
  CheckCircle2,
  Scan,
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

export default function SettingsPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { currency, setCurrency } = useSavingsGoals();

  const [hydrated, setHydrated] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(false);
  const [autoLock, setAutoLock] = useState(true);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [totalPrivacy, setTotalPrivacy] = useState(true);
  const [isImporting, setIsImporting] = useState(false);
  const [isSettingUpBio, setIsSettingUpBio] = useState(false);
  const [setupStep, setSetupStep] = useState<'intro' | 'scanning' | 'success'>('intro');

  useEffect(() => {
    setNotifications(readBoolean(STORAGE_KEYS.notifications, true));
    setBiometrics(readBoolean(STORAGE_KEYS.biometrics, false));
    setAutoLock(readBoolean(STORAGE_KEYS.autoLock, true));
    setPrivacyMode(readBoolean(STORAGE_KEYS.privacyMode, false));
    setTotalPrivacy(readBoolean(STORAGE_KEYS.totalPrivacy, true));
    setHydrated(true);
  }, []);

  const handleToggleBio = (enabled: boolean) => {
    if (enabled) {
      setIsSettingUpBio(true);
      setSetupStep('intro');
    } else {
      setBiometrics(false);
      writeValue(STORAGE_KEYS.biometrics, 'false');
      toast({ title: "Sécurité désactivée", description: "Le verrouillage bio est suspendu." });
    }
  };

  const startBioSetup = () => {
    setSetupStep('scanning');
    setTimeout(() => {
      setSetupStep('success');
      setTimeout(() => {
        setIsSettingUpBio(false);
        setBiometrics(true);
        writeValue(STORAGE_KEYS.biometrics, 'true');
        toast({ title: "Face ID configuré ✅" });
      }, 1500);
    }, 2500);
  };

  const savePreference = (key: string, value: boolean, update: (next: boolean) => void) => {
    update(value);
    writeValue(key, String(value));
  };

  if (!hydrated) return null;

  return (
    <div className="space-y-8 pb-32 pt-4">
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
                  <h3 className="text-xl font-[1000] tracking-tighter">Configurer Face ID</h3>
                  <p className="text-sm text-neutral-500 font-medium">Sécurisez votre coffre-fort avec la biométrie iOS.</p>
                </div>
                <Button onClick={startBioSetup} className="w-full h-14 rounded-2xl orange-gradient font-black">
                  Démarrer le scan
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
                <p className="text-sm font-black uppercase tracking-widest text-orange-500 animate-pulse">Analyse en cours...</p>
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
                  <h3 className="text-xl font-[1000] tracking-tighter text-emerald-600">Enregistré !</h3>
                  <p className="text-sm text-neutral-500 font-medium">Votre accès est maintenant protégé.</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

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
            right={<Switch checked={privacyMode} onCheckedChange={(val) => savePreference(STORAGE_KEYS.privacyMode, val, setPrivacyMode)} />}
          />
          <SettingsItem 
            icon={Wallet} 
            label="Devise par défaut" 
            description="Sélectionner la devise d'affichage"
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
            label="Accès Biométrique" 
            description="Activer Face ID / Touch ID"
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
            description="Flouter l'app dans le sélecteur iOS"
            right={<Switch checked={totalPrivacy} onCheckedChange={(val) => savePreference(STORAGE_KEYS.totalPrivacy, val, setTotalPrivacy)} />}
          />
        </SettingsSection>
      </div>
    </div>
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
