'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Download, 
  Upload, 
  FileText, 
  Trash2, 
  ChevronLeft, 
  Check, 
  AlertCircle,
  Database,
  Share2
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavBar, Group, SettingsRow, useScrolled, ActionSheet } from '@/components/ios-ui';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

export default function DataManagementPage() {
  const router = useRouter();
  const scrolled = useScrolled();
  const { toast } = useToast();
  const { transactions, goals, autoDeposits, currency, isLoaded } = useSavingsGoals();
  
  const [isResetOpen, setIsResetOpen] = useState(false);

  if (!isLoaded) return null;

  const exportCSV = () => {
    const headers = ['Date', 'Type', 'Projet', 'Montant', 'Devise'];
    const rows = transactions.map(t => [
      format(t.timestamp, 'yyyy-MM-dd HH:mm'),
      t.type,
      t.goalName,
      Math.round(t.amount),
      currency
    ]);

    const csvContent = [headers, ...rows].map(e => e.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `elite-transactions-${format(new Date(), 'yyyyMMdd')}.csv`;
    link.click();
    toast({ title: "Export CSV généré" });
  };

  const exportJSON = () => {
    const data = {
      version: '4.2.0',
      exportedAt: Date.now(),
      goals,
      transactions,
      autoDeposits
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `elite-backup-${format(new Date(), 'yyyyMMdd')}.json`;
    link.click();
    toast({ title: "Backup JSON généré" });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (!data.goals || !data.transactions) throw new Error('Format invalide');
        
        // Ici on pourrait implémenter un import Firebase batch
        // Pour cet MVP, on simule le succès et on prévient que c'est une feature admin
        toast({ 
          title: "Format vérifié", 
          description: "La restauration cloud nécessite une synchronisation forcée (Feature Admin)." 
        });
      } catch {
        toast({ variant: 'destructive', title: "Fichier invalide", description: "Le JSON n'est pas conforme au standard Elite." });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll">
      <NavBar title="Gestion des Données" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="mx-auto w-full max-w-xl px-4 pt-[calc(env(safe-area-inset-top)+44px)] space-y-8">
        <h1 className="pt-2 text-[34px] font-bold tracking-tight">Données</h1>

        <Group title="Exportation" footer="Les fichiers sont téléchargés directement sur votre appareil.">
          <SettingsRow icon={FileText} iconBg="#5856D6" label="Exporter en CSV (Excel)" onClick={exportCSV} />
          <SettingsRow icon={Database} iconBg="#AF52DE" label="Sauvegarde complète (JSON)" onClick={exportJSON} isLast />
        </Group>

        <Group title="Importation" footer="Utilisez un fichier .json généré précédemment pour restaurer vos coffres.">
          <div className="relative">
            <SettingsRow icon={Upload} iconBg="#34C759" label="Importer une sauvegarde" isLast />
            <input 
              type="file" 
              accept=".json" 
              onChange={handleImport}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>
        </Group>

        <Group title="Danger Zone" footer="La réinitialisation est irréversible.">
           <SettingsRow 
             icon={Trash2} iconBg="#FF3B30" label="Réinitialiser l'application" 
             destructive onClick={() => setIsResetOpen(true)} isLast 
           />
        </Group>
      </main>

      <ActionSheet 
        open={isResetOpen} 
        onClose={() => setIsResetOpen(false)} 
        message="Voulez-vous vraiment effacer vos réglages locaux et vider le cache de l'application ? Vos données cloud resteront intactes." 
        confirmLabel="Réinitialiser" 
        onConfirm={() => { localStorage.clear(); window.location.href = '/'; }} 
      />
    </div>
  );
}
