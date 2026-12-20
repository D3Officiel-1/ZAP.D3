'use client';

import React, { useMemo, useState, useEffect } from 'react';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Search,
  X,
  Inbox,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { format, isToday, isYesterday, subDays, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useRouter } from 'next/navigation';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  IOS_FONT,
  GREEN,
  haptic,
  ActionSheet,
  EmptyState,
  LargeTitle,
  NavBar,
  SegmentedControl,
  useScrolled,
} from '@/components/ios-ui';

/* =========================================================
   HISTORIQUE — iOS 27
   Recherche, filtres par type et par période, groupes par jour.
   ========================================================= */

type FilterType = 'all' | 'deposit' | 'withdraw' | 'transfer' | 'auto';
type PeriodFilter = 'all' | '7d' | '30d' | '12m';

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'deposit', label: 'Dépôts' },
  { id: 'withdraw', label: 'Retraits' },
  { id: 'transfer', label: 'Transferts' },
  { id: 'auto', label: 'Auto' },
];

const PERIOD_OPTIONS = [
  { value: 'all', label: 'Tout' },
  { value: '7d', label: '7 j' },
  { value: '30d', label: '30 j' },
  { value: '12m', label: '12 m' },
] as const;

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

function getDateLabel(timestamp: number) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Date inconnue';
  if (isToday(date)) return "Aujourd'hui";
  if (isYesterday(date)) return 'Hier';
  return format(date, 'EEEE d MMMM', { locale: fr });
}

function getDateKey(timestamp: number) {
  const date = new Date(timestamp);
  return isNaN(date.getTime()) ? 'unknown' : format(date, 'yyyy-MM-dd');
}

export default function HistoryPage() {
  const { transactions, currency, isLoaded, deleteTransaction } = useSavingsGoals();
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useScrolled(48);

  const [filter, setFilter] = useState<FilterType>('all');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);

  const [txToDelete, setTxToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  const filteredTransactions = useMemo(() => {
    let list = transactions;

    if (filter === 'deposit') list = list.filter((t) => t.amount > 0 && t.type === 'deposit');
    else if (filter === 'withdraw') list = list.filter((t) => t.amount < 0 && t.type === 'withdraw');
    else if (filter === 'transfer') list = list.filter((t) => t.type === 'transfer');
    else if (filter === 'auto') list = list.filter((t) => t.type === 'auto');

    if (period !== 'all') {
      const now = new Date();
      const since =
        period === '7d' ? subDays(now, 7) : period === '30d' ? subDays(now, 30) : subMonths(now, 12);
      list = list.filter((t) => t.timestamp >= since.getTime());
    }

    const q = normalize(searchQuery.trim());
    if (q) {
      list = list.filter(
        (t) =>
          normalize(t.goalName).includes(q) ||
          (t.otherGoalName && normalize(t.otherGoalName).includes(q)) ||
          Math.abs(t.amount).toString().includes(q.replace(/\s/g, ''))
      );
    }

    return list;
  }, [transactions, filter, period, searchQuery]);

  const groupedData = useMemo(() => {
    const groups = new Map<string, { label: string; items: typeof filteredTransactions }>();
    for (const item of filteredTransactions) {
      const key = getDateKey(item.timestamp);
      const group = groups.get(key) ?? { label: getDateLabel(item.timestamp), items: [] };
      group.items.push(item);
      groups.set(key, group);
    }
    return Array.from(groups.entries());
  }, [filteredTransactions]);

  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.amount > 0 && t.type !== 'transfer')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = filteredTransactions
      .filter((t) => t.amount < 0 && t.type !== 'transfer')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    return { income, expense };
  }, [filteredTransactions]);

  const pendingTx = transactions.find((t) => t.id === txToDelete);

  const handleDelete = async () => {
    if (!txToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(txToDelete);
      haptic('success');
      toast({ title: "Opération retirée de l'historique" });
      setTxToDelete(null);
    } catch {
      haptic('error');
      toast({ variant: 'destructive', title: 'Suppression impossible' });
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isLoaded) return null;

  return (
    <div
      className="relative min-h-[100dvh] w-full bg-background pb-16 text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Activités" backLabel="Retour" onBack={() => router.back()} scrolled={scrolled} />

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle subtitle={`${filteredTransactions.length} opération${filteredTransactions.length > 1 ? 's' : ''}`}>
          Activités
        </LargeTitle>

        {/* ---------- RECHERCHE ---------- */}
        <div className="mt-4 flex h-[40px] items-center rounded-[12px] bg-[var(--fill)] px-3">
          <Search size={17} strokeWidth={2.2} className="shrink-0 text-muted-foreground" />
          <input
            type="search"
            placeholder="Nom, coffre ou montant"
            aria-label="Rechercher une opération"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-2 w-full bg-transparent text-[17px] outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Effacer la recherche"
              onClick={() => setSearchQuery('')}
              className="ml-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-muted-foreground/60 text-background"
            >
              <X size={11} strokeWidth={3.5} />
            </button>
          )}
        </div>

        {/* ---------- FILTRES ---------- */}
        <div className="hide-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  haptic('selection');
                  setFilter(f.id);
                }}
                className={cn(
                  'press h-8 shrink-0 rounded-full px-4 text-[14px] font-medium transition-colors duration-200',
                  active ? 'bg-foreground text-background' : 'bg-[var(--fill)] text-foreground'
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="mt-3">
          <SegmentedControl label="Période" options={PERIOD_OPTIONS} value={period} onChange={setPeriod} />
        </div>

        {/* ---------- RÉSUMÉ ---------- */}
        <div className="card-apple mt-5 grid grid-cols-2">
          <div className="space-y-1 p-4">
            <p className="flex items-center gap-1.5 text-[13px] font-medium" style={{ color: GREEN }}>
              <TrendingUp size={14} strokeWidth={2.4} /> Entrées
            </p>
            <p className="text-[22px] font-bold leading-none tracking-[-0.02em] tabular-nums">
              {mask(fmt(stats.income))}{' '}
              <span className="text-[13px] font-medium text-muted-foreground">{currency}</span>
            </p>
          </div>
          <div className="relative space-y-1 p-4">
            <span aria-hidden className="absolute bottom-3 left-0 top-3 w-[0.5px] bg-[var(--separator)]" />
            <p className="flex items-center gap-1.5 text-[13px] font-medium text-destructive">
              <TrendingDown size={14} strokeWidth={2.4} /> Sorties
            </p>
            <p className="text-[22px] font-bold leading-none tracking-[-0.02em] tabular-nums">
              {mask(fmt(stats.expense))}{' '}
              <span className="text-[13px] font-medium text-muted-foreground">{currency}</span>
            </p>
          </div>
        </div>

        {/* ---------- LISTE ---------- */}
        <div className="mt-6 space-y-5">
          {groupedData.length === 0 ? (
            <div className="card-apple">
              <EmptyState
                icon={Inbox}
                title="Aucun mouvement"
                description="Ajustez vos filtres ou effectuez un versement."
              />
            </div>
          ) : (
            groupedData.map(([key, { label, items }]) => (
              <section key={key}>
                <h2 className="sticky top-[calc(env(safe-area-inset-top,0px)+52px)] z-10 -mx-4 bg-background/80 px-5 py-1.5 text-[13px] font-medium capitalize text-muted-foreground backdrop-blur-xl">
                  {label}
                </h2>

                <div className="card-apple mt-1.5">
                  {items.map((t, i) => {
                    const isPositive = t.amount > 0;
                    const isTransfer = t.type === 'transfer';
                    const isAuto = t.type === 'auto';

                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          haptic('light');
                          setTxToDelete(t.id);
                        }}
                        className="row-press relative flex w-full items-center gap-3 px-4 py-3 text-left"
                      >
                        <span
                          className={cn(
                            'flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-white',
                            isTransfer ? 'bg-primary' : isAuto ? 'bg-[#5856D6]' : isPositive ? 'bg-[#34C759]' : 'bg-destructive'
                          )}
                        >
                          {isTransfer ? (
                            <ArrowLeftRight size={17} strokeWidth={2.2} />
                          ) : isPositive ? (
                            <ArrowUpRight size={17} strokeWidth={2.2} />
                          ) : (
                            <ArrowDownRight size={17} strokeWidth={2.2} />
                          )}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[17px] leading-tight tracking-[-0.01em]">
                            {isTransfer && t.otherGoalName
                              ? isPositive
                                ? `De ${t.otherGoalName}`
                                : `Vers ${t.otherGoalName}`
                              : t.goalName}
                          </p>
                          <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                            {isTransfer ? 'Transfert' : isAuto ? 'Automatique' : isPositive ? 'Dépôt' : 'Retrait'} ·{' '}
                            {format(t.timestamp, 'HH:mm')}
                            {isTransfer ? ` · ${t.goalName}` : ''}
                          </p>
                        </div>

                        <p
                          className={cn(
                            'text-[17px] font-semibold tabular-nums tracking-[-0.01em]',
                            !isTransfer && isPositive ? 'text-[#34C759]' : 'text-foreground'
                          )}
                        >
                          {mask(`${isTransfer ? '' : isPositive ? '+' : '−'}${fmt(Math.abs(t.amount))}`)}
                        </p>

                        {i < items.length - 1 && (
                          <span
                            aria-hidden
                            className="absolute bottom-0 left-[64px] right-0 h-[0.5px] bg-[var(--separator)]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>

        {groupedData.length > 0 && (
          <p className="mt-6 text-center text-[13px] text-muted-foreground">
            Touchez une opération pour la retirer de l'historique.
          </p>
        )}
      </main>

      <ActionSheet
        open={!!txToDelete}
        onClose={() => setTxToDelete(null)}
        message={
          pendingTx
            ? `Retirer « ${pendingTx.goalName} · ${mask(fmt(Math.abs(pendingTx.amount)))} ${currency} » de l'historique ? Le solde du coffre n'est pas recalculé.`
            : "Retirer cette opération de l'historique ?"
        }
        confirmLabel="Retirer de l'historique"
        busy={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}