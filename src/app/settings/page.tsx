
'use client';

import React, { useState, useRef } from 'react';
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
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(true);
  const [autoLock, setAutoLock] = useState(true);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [totalPrivacy, setTotalPrivacy] = useState(true);
  const [animations, setAnimations] = useState(true);

  const handleResetData = () => {
    localStorage.clear();
    toast({
      variant: "destructive",
      title: "Données réinitialisées",
      description: "Toutes vos données locales ont été effacées."
    });
    setTimeout(() => window.location.reload(), 1000);
  };

  const handleExport = () => {
    const data = {
      goals: localStorage.getItem('savings-goals-local'),
      history: localStorage.getItem('savings-history-local')
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mes-objectifs-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    toast({ title: "Exportation réussie 🇨🇮" });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        
        if (data.goals) localStorage.setItem('savings-goals-local', data.goals);
        if (data.history) localStorage.setItem('savings-history-local', data.history);
        
        toast({ 
          title: "Importation réussie", 
          description: "Vos données ont été restaurées avec succès." 
        });
        
        // Refresh the app state
        setTimeout(() => window.location.reload(), 1000);
      } catch (error) {
        toast({
          variant: "destructive",
          title: "Erreur d'importation",
          description: "Le fichier sélectionné est invalide."
        });
      }
    };
    reader.readAsText(file);
    // Reset input
    event.target.value = '';
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="space-y-8 pb-32 pt-4"
    >
      {/* Hidden File Input for Import */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept=".json" 
        className="hidden" 
      />

      {/* App Configuration */}
      <div className="space-y-6">
        <section className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 px-5">Préférences</p>
          <div className="ios-glass rounded-[32px] overflow-hidden border-white/60 divide-y divide-neutral-100/50 mx-2">
            <SettingsItem 
              icon={Bell} 
              label="Notifications Push" 
              description="Alertes quotidiennes et objectifs"
              right={<Switch checked={notifications} onCheckedChange={setNotifications} />}
            />
            <SettingsItem 
              icon={EyeOff} 
              label="Mode Discret" 
              description="Masquer les soldes sur l'accueil"
              right={<Switch checked={privacyMode} onCheckedChange={setPrivacyMode} />}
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
              right={<Switch checked={biometrics} onCheckedChange={setBiometrics} />}
            />
            <SettingsItem 
              icon={Lock} 
              label="Auto-Verrouillage" 
              description="Verrouiller après 1 min d'inactivité"
              right={<Switch checked={autoLock} onCheckedChange={setAutoLock} />}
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
              right={<Switch checked={totalPrivacy} onCheckedChange={setTotalPrivacy} />}
            />
            <SettingsItem 
              icon={Sparkles} 
              label="Effets Avancés" 
              description="Animations et flous dynamiques"
              right={<Switch checked={animations} onCheckedChange={setAnimations} />}
            />
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 px-5">Données & Stockage</p>
          <div className="ios-glass rounded-[32px] overflow-hidden border-white/60 divide-y divide-neutral-100/50 mx-2">
            <SettingsItem 
              icon={Download} 
              label="Exporter mes données" 
              description="Télécharger au format JSON"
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
                      <p className="text-[10px] text-rose-400/70 font-medium">Effacer tous les projets et l'historique</p>
                    </div>
                  </div>
                </div>
              </AlertDialogTrigger>
              <AlertDialogContent className="rounded-[40px] border-none p-8">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-2xl font-[1000] tracking-tighter">Effacement total ?</AlertDialogTitle>
                  <AlertDialogDescription className="text-sm font-medium leading-relaxed">
                    Cette action supprimera définitivement tous tes projets et ton historique. C'est irréversible.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="mt-6">
                  <AlertDialogCancel className="rounded-2xl border-none bg-neutral-100 font-bold">Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetData} className="rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold border-none">
                    Tout supprimer
                  </AlertDialogAction>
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
