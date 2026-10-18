'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, 
  EyeOff, 
  Trash2, 
  Download,
  Upload,
  Fingerprint,
  Wallet,
  Lock,
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { applyVisualEffects } from '@/lib/theme';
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
} from "@/components/ui/alert-dialog";

export default function SettingsPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // États réels pour les réglages
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(true);
  const [autoLock, setAutoLock] = useState(true);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [totalPrivacy, setTotalPrivacy] = useState(true);
  const [animations, setAnimations] = useState(true);

  // Chargement des préférences au montage
  useEffect(() => {
    setNotifications(localStorage.getItem('app-notifications') !== 'false');
    setBiometrics(localStorage.getItem('app-biometrics') !== 'false');
    setAutoLock(localStorage.getItem('app-autolock') !== 'false');
    setPrivacyMode(localStorage.getItem('app-privacy-mode') === 'true');
    setTotalPrivacy(localStorage.getItem('app-total-privacy') !== 'false');
    
    const visualEffectsSaved = localStorage.getItem('app-visual-effects');
    setAnimations(visualEffectsSaved !== 'false');
  }, []);

  // Gestionnaires de basculement
  const handleTogglePrivacy = (enabled: boolean) => {
    setPrivacyMode(enabled);
    localStorage.setItem('app-privacy-mode', String(enabled));
    if (enabled) {
      document.documentElement.classList.add('privacy-mode-active');
    } else {
      document.documentElement.classList.remove('privacy-mode-active');
    }
    toast({ title: enabled ? "Mode discret activé 👁️" : "Mode discret désactivé 👁️" });
  };

  const handleToggleAnimations = (enabled: boolean) => {
    setAnimations(enabled);
    localStorage.setItem('app-visual-effects', String(enabled));
    applyVisualEffects(enabled);
    toast({ title: enabled ? "Effets visuels activés ✨" : "Effets visuels désactivés ⚡" });
  };

  const handleToggleNotifications = (val: boolean) => {
    setNotifications(val);
    localStorage.setItem('app-notifications', String(val));
  };

  const handleToggleBiometrics = (val: boolean) => {
    setBiometrics(val);
    localStorage.setItem('app-biometrics', String(val));
  };

  const handleToggleAutoLock = (val: boolean) => {
    setAutoLock(val);
    localStorage.setItem('app-autolock', String(val));
  };

  const handleToggleTotalPrivacy = (val: boolean) => {
    setTotalPrivacy(val);
    localStorage.setItem('app-total-privacy', String(val));
    toast({ title: val ? "Confidentialité totale activée 🛡️" : "Confidentialité totale désactivée 🛡️" });
  };

  // Fonction de réinitialisation réelle
  const handleResetData = () => {
    localStorage.removeItem('savings-goals-local');
    localStorage.removeItem('savings-history-local');
    localStorage.removeItem('app-visual-effects');
    localStorage.removeItem('app-privacy-mode');
    localStorage.removeItem('app-total-privacy');
    
    toast({
      variant: "destructive",
      title: "Application réinitialisée 🇨🇮",
      description: "Toutes tes données ont été effacées avec succès."
    });
    
    setTimeout(() => {
      window.location.href = '/';
    }, 1500);
  };

  // Fonction d'exportation réelle
  const handleExport = () => {
    try {
      const goals = localStorage.getItem('savings-goals-local') || '[]';
      const history = localStorage.getItem('savings-history-local') || '[]';
      
      const data = {
        goals: JSON.parse(goals),
        history: JSON.parse(history),
        version: '3.1.0',
        exportedAt: new Date().toISOString(),
      };

      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mes-objectifs-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({ title: "Sauvegarde exportée 🇨🇮" });
    } catch (e) {
      toast({ variant: "destructive", title: "Erreur d'exportation" });
    }
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  // Fonction d'importation réelle
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        
        if (data.goals && Array.isArray(data.goals)) {
          localStorage.setItem('savings-goals-local', JSON.stringify(data.goals));
        }
        if (data.history && Array.isArray(data.history)) {
          localStorage.setItem('savings-history-local', JSON.stringify(data.history));
        }
        
        toast({ 
          title: "Importation réussie 🇨🇮", 
          description: "Ton patrimoine a été restauré avec succès." 
        });
        
        setTimeout(() => window.location.reload(), 1500);
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Erreur d'importation",
          description: "Le fichier de sauvegarde est invalide ou corrompu."
        });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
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
        <section className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 px-5">Préférences</p>
          <div className="ios-glass rounded-[32px] overflow-hidden border-white/60 divide-y divide-neutral-100/50 mx-2">
            <SettingsItem 
              icon={Bell} 
              label="Notifications Push" 
              description="Alertes quotidiennes et objectifs"
              right={<Switch checked={notifications} onCheckedChange={handleToggleNotifications} />}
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
              description="Franc CFA (XOF)"
              right={<span className="text-[10px] font-black text-orange-500 bg-orange-50 px-2.5 py-1 rounded-lg">FCFA</span>}
            />
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 px-5">Sécurité</p>
          <div className="ios-glass rounded-[32px] overflow-hidden border-white/60 divide-y divide-neutral-100/50 mx-2">
            <SettingsItem 
              icon={Fingerprint} 
              label="Verrouillage Bio" 
              description="Accès via Face ID / Touch ID"
              right={<Switch checked={biometrics} onCheckedChange={handleToggleBiometrics} />}
            />
            <SettingsItem 
              icon={Lock} 
              label="Auto-Verrouillage" 
              description="Verrouiller après 1 min d'inactivité"
              right={<Switch checked={autoLock} onCheckedChange={handleToggleAutoLock} />}
            />
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 px-5">Expérience & Confidentialité</p>
          <div className="ios-glass rounded-[32px] overflow-hidden border-white/60 divide-y divide-neutral-100/50 mx-2">
            <SettingsItem 
              icon={ShieldCheck} 
              label="Confidentialité Totale" 
              description="Flouter l'app dans le multitâche"
              right={<Switch checked={totalPrivacy} onCheckedChange={handleToggleTotalPrivacy} />}
            />
            <SettingsItem 
              icon={Sparkles} 
              label="Effets Visuels" 
              description="Animations et flous dynamiques"
              right={<Switch checked={animations} onCheckedChange={handleToggleAnimations} />}
            />
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 px-5">Données & Stockage</p>
          <div className="ios-glass rounded-[32px] overflow-hidden border-white/60 divide-y divide-neutral-100/50 mx-2">
            <SettingsItem 
              icon={Download} 
              label="Exporter mes données" 
              description="Sauvegarder mon patrimoine"
              onClick={handleExport}
            />
            <SettingsItem 
              icon={Upload} 
              label="Importer des données" 
              description="Restaurer depuis un fichier JSON"
              onClick={handleImportClick}
            />
            
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <div className="flex items-center justify-between px-6 py-4 active:bg-neutral-50/50 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-2xl bg-rose-50 flex items-center justify-center transition-transform group-active:scale-90">
                      <Trash2 className="h-5 w-5 text-rose-500" />
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-sm font-bold tracking-tight text-rose-500">Réinitialiser l'application</span>
                      <p className="text-[10px] text-rose-400/70 font-medium">Vider le coffre et l'historique</p>
                    </div>
                  </div>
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
          </div>
        </section>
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
