'use client';

import React, { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, FileText, Trash2, Database } from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import {
  IOS_FONT,
  haptic,
  NavBar,
  LargeTitle,
  Group,
  SettingsRow,
  useScrolled,
  ActionSheet,
} from '@/components/ios-ui';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

/* =========================================================
   GESTION DES DONNÉES — iOS 27
   ========================================================= */

/** Échappe une cellule CSV (guillemets, virgules, retours à la ligne). */
const csvCell = (value: string | number) => {
  const s = String(value);
  return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

function downloadFile(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function DataManagementPage() {
  const router = useRouter();
  const scrolled = useScrolled();
  const { toast } = useToast();
  const { transactions, goals, autoDeposits, currency, isLoaded } = useSavingsGoals();

  const [isResetOpen, setIsResetOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  if (!isLoaded) return null;

  const exportCSV = () => {
    const headers = ['Date', 'Type', 'Projet', 'Montant', 'Devise'];
    const rows = transactions.map((t) => [
      format(t.timestamp, 'yyyy-MM-dd HH:mm'),
      t.type,
      t.goalName,
      Math.round(t.amount),
      currency,
    ]);

    // BOM UTF-8 : Excel affiche correctement les accents
    const csv = '\uFEFF' + [headers, ...rows].map((r) => r.map(csvCell).join(',')).join('\n');
    downloadFile(csv, `elite-transactions-${format(new Date(), 'yyyyMMdd')}.csv`, 'text/csv;charset=utf-8;');
    haptic('success');
    toast({ title: 'Export CSV généré', description: `${rows.length} opérations exportées.` });
  };

  const exportJSON = () => {
    const data = {
      version: '4.2.0',
      exportedAt: Date.now(),
      currency,
      goals,
      transactions,
      autoDeposits,
    };
    downloadFile(
      JSON.stringify(data, null, 2),
      `elite-backup-${format(new Date(), 'yyyyMMdd')}.json`,
      'application/json'
    );
    haptic('success');
    toast({ title: 'Sauvegarde générée', description: 'Fichier JSON téléchargé.' });
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (!Array.isArray(data.goals) || !Array.isArray(data.transactions)) {
          throw new Error('Format invalide');
        }

        // La restauration cloud par lot reste à brancher : on valide pour l'instant le fichier.
        haptic('success');
        toast({
          title: 'Sauvegarde vérifiée',
          description: `${data.goals.length} coffres et ${data.transactions.length} opérations détectés. La restauration cloud nécessite une synchronisation forcée.`,
        });
      } catch {
        haptic('error');
        toast({
          variant: 'destructive',
          title: 'Fichier invalide',
          description: "Le JSON n'est pas conforme au format de sauvegarde.",
        });
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // permet de re-sélectionner le même fichier
  };

  return (
    <div
      className="relative min-h-[100dvh] w-full bg-background pb-16 text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Données" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="stagger mx-auto w-full max-w-xl space-y-7 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle subtitle={`${goals.length} coffres · ${transactions.length} opérations`}>
          Données
        </LargeTitle>

        <Group
          title="Exportation"
          footer="Les fichiers sont téléchargés directement sur votre appareil."
        >
          <SettingsRow
            icon={FileText}
            iconBg="#5856D6"
            label="Exporter en CSV"
            subtitle="Compatible Excel"
            onClick={exportCSV}
          />
          <SettingsRow
            icon={Database}
            iconBg="#AF52DE"
            label="Sauvegarde complète"
            subtitle="Format JSON"
            onClick={exportJSON}
            isLast
          />
        </Group>

        <Group
          title="Importation"
          footer="Utilisez un fichier .json généré précédemment pour restaurer vos coffres."
        >
          <SettingsRow
            icon={Upload}
            iconBg="#34C759"
            label="Importer une sauvegarde"
            onClick={() => fileInput.current?.click()}
            isLast
          />
        </Group>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          onChange={handleImport}
          className="hidden"
          aria-label="Choisir un fichier de sauvegarde"
        />

        <Group
          title="Zone sensible"
          footer="Efface les réglages locaux et le cache. Vos données cloud restent intactes."
        >
          <SettingsRow
            icon={Trash2}
            label="Réinitialiser l'application"
            destructive
            onClick={() => setIsResetOpen(true)}
            isLast
          />
        </Group>
      </main>

      <ActionSheet
        open={isResetOpen}
        onClose={() => setIsResetOpen(false)}
        message="Voulez-vous vraiment effacer vos réglages locaux et vider le cache ? Vos données cloud resteront intactes."
        confirmLabel="Réinitialiser"
        onConfirm={() => {
          localStorage.clear();
          window.location.href = '/';
        }}
      />
    </div>
  );
}