
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, 
  ShieldCheck, 
  ChevronRight, 
  User, 
  Globe, 
  Moon, 
  Database, 
  LogOut, 
  Trash2, 
  Info, 
  Mail, 
  Download,
  Fingerprint,
  Wallet,
  Smartphone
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
  const [notifications, setNotifications] = useState(true);
  const [biometrics, setBiometrics] = useState(true);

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

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      className="space-y-8 pb-32"
    >
      {/* Profile Header */}
      <section className="flex flex-col items-center text-center space-y-4 px-1 pt-4">
        <div className="relative">
          <div className="h-24 w-24 rounded-[32px] orange-gradient p-1 shadow-2xl">
            <div className="h-full w-full rounded-[28px] bg-white flex items-center justify-center">
              <User className="h-10 w-10 text-orange-500" />
            </div>
          </div>
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-emerald-500 border-4 border-neutral-50 flex items-center justify-center"
          >
            <ShieldCheck className="h-4 w-4 text-white" />
          </motion.div>
        </div>
        <div>
          <h2 className="text-2xl font-[1000] tracking-tighter">Épargnant Ivoirien</h2>
          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest mt-1">Membre Premium • Abidjan, CI</p>
        </div>
      </section>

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
              icon={Wallet} 
              label="Devise par défaut" 
              description="Franc CFA (XOF)"
              right={<span className="text-[10px] font-black text-orange-500 bg-orange-50 px-2.5 py-1 rounded-lg">FCFA</span>}
            />
            <SettingsItem 
              icon={Globe} 
              label="Langue" 
              description="Français (Côte d'Ivoire)"
              right={<ChevronRight className="h-4 w-4 text-neutral-300" />}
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
              icon={Smartphone} 
              label="Appareils" 
              description="Gérer les sessions actives"
              right={<ChevronRight className="h-4 w-4 text-neutral-300" />}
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
                  <AlertDialogTitle className="text-2xl font-[1000] tracking-tighter">Es-tu vraiment sûr ?</AlertDialogTitle>
                  <AlertDialogDescription className="text-sm font-medium leading-relaxed">
                    Cette action supprimera définitivement tous tes projets d'épargne et ton historique de transactions. C'est irréversible.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="mt-6">
                  <AlertDialogCancel className="rounded-2xl border-none bg-neutral-100 font-bold">Annuler</AlertDialogCancel>
                  <AlertDialogAction onClick={handleResetData} className="rounded-2xl bg-rose-500 hover:bg-rose-600 text-white font-bold border-none">
                    Tout effacer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>

        <section className="space-y-2">
          <p className="text-[10px] font-black uppercase tracking-[0.25em] text-neutral-400 px-5">Assistance</p>
          <div className="ios-glass rounded-[32px] overflow-hidden border-white/60 divide-y divide-neutral-100/50 mx-2">
            <SettingsItem 
              icon={Mail} 
              label="Contacter le Support" 
              description="Aide et suggestions"
              right={<ChevronRight className="h-4 w-4 text-neutral-300" />}
            />
            <SettingsItem 
              icon={Info} 
              label="À propos" 
              description="Version 3.1.0 (Abidjan Build)"
              right={<ChevronRight className="h-4 w-4 text-neutral-300" />}
            />
          </div>
        </section>
      </div>
      
      <div className="text-center space-y-1 py-8">
        <p className="text-[9px] font-black text-neutral-300 uppercase tracking-[0.4em]">
          Mes Objectifs 🇨🇮
        </p>
        <p className="text-[8px] font-bold text-neutral-200 uppercase tracking-widest">
          Fait avec passion pour les créateurs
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

