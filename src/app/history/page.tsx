'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  History as HistoryIcon,
  Search,
  Trash2,
  TrendingDown,
  TrendingUp,
  X,
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';

import {
  useSavingsGoals,
  type Transaction,
} from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type FilterType = 'all' | 'in' | 'out';

const money = (amount: number, currency: string) =>
  `${Math.round(Math.abs(Number.isFinite(amount) ? amount : 0)).toLocaleString('fr-FR')} ${currency}`;

function getDateLabel(timestamp: number) {
  const date = new Date(timestamp);

  if (isNaN(date.getTime())) return 'Date inconnue';
  if (isToday(date)) return "Aujourd'hui";
  if (isYesterday(date)) return 'Hier';

  return format(date, 'd MMMM yyyy', { locale: fr });
}

function SummaryCard({
  title,
  amount,
  type,
  currency,
}: {
  title: string;
  amount: number;
  type: 'in' | 'out';
  currency: string;
}) {
  const positive = type === 'in';
  const Icon = positive ? TrendingUp : TrendingDown;

  return (
    <div className="ios-glass min-w-0 rounded-3xl border border-white/50 p-4 shadow-sm dark:border-white/[0.08] sm:p-5">
      <div className="mb-3 flex items-center gap-2">
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl',
            positive
              ? 'bg-emerald-500/10 text-emerald-600'
              : 'bg-rose-500/10 text-rose-600',
          )}
        >
          <Icon size={18} aria-hidden="true" />
        </span>
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {title}
        </p>
      </div>

      <p
        className={cn(
          'break-words text-xl font-black tracking-tight tabular-nums sm:text-2xl',
          positive ? 'text-emerald-600' : 'text-rose-600',
        )}
      >
        {positive ? '+' : '−'}
        {money(amount, currency)}
      </p>
    </div>
  );
}

export default function HistoryPage() {
  const {
    transactions,
    deleteTransaction,
    currency,
    isLoaded,
  } = useSavingsGoals();

  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  const [filter, setFilter] = useState<FilterType>('all');
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  const filteredTransactions = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('fr');

    return transactions
      .filter((transaction) => {
        if (!Number.isFinite(transaction.amount)) return false;

        if (filter === 'in' && transaction.amount <= 0) return false;
        if (filter === 'out' && transaction.amount >= 0) return false;

        if (normalizedQuery) {
          return (transaction.goalName ?? '')
            .toLocaleLowerCase('fr')
            .includes(normalizedQuery);
        }

        return true;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [transactions, filter, query]);

  const groupedTransactions = useMemo(() => {
    const groups = new Map<string, Transaction[]>();

    for (const transaction of filteredTransactions) {
      const label = getDateLabel(transaction.timestamp);
      const group = groups.get(label) ?? [];
      group.push(transaction);
      groups.set(label, group);
    }

    return Array.from(groups.entries());
  }, [filteredTransactions]);

  const summary = useMemo(() => {
    return transactions.reduce(
      (result, transaction) => {
        if (!Number.isFinite(transaction.amount)) return result;

        if (transaction.amount > 0) {
          result.in += transaction.amount;
        } else if (transaction.amount < 0) {
          result.out += Math.abs(transaction.amount);
        }

        return result;
      },
      { in: 0, out: 0 },
    );
  }, [transactions]);

  const visibleTotals = useMemo(() => {
    return filteredTransactions.reduce(
      (result, transaction) => {
        if (transaction.amount > 0) result.in += transaction.amount;
        if (transaction.amount < 0) result.out += Math.abs(transaction.amount);
        return result;
      },
      { in: 0, out: 0 },
    );
  }, [filteredTransactions]);

  const confirmDelete = () => {
    if (!pendingDelete) return;

    const transaction = pendingDelete;

    try {
      deleteTransaction(transaction.id);
      setPendingDelete(null);

      toast({
        title: 'Transaction supprimée',
        description: "La suppression a été effectuée et le solde a été ajusté.",
      });
    } catch {
      toast({
        title: 'Suppression impossible',
        description: 'Une erreur est survenue. Réessaie.',
        variant: 'destructive',
      });
    }
  };

  if (!isLoaded) {
    return (
      <div
        className="space-y-4 animate-pulse pt-4"
        aria-label="Chargement de l’historique"
      >
        <div className="h-28 rounded-3xl bg-muted" />
        <div className="h-14 rounded-2xl bg-muted" />
        <div className="h-24 rounded-3xl bg-muted" />
        <div className="h-24 rounded-3xl bg-muted" />
      </div>
    );
  }

  const animationProps = reduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.25 },
      };

  return (
    <motion.main
      {...animationProps}
      className="mx-auto w-full max-w-4xl space-y-6 pb-28"
    >
      <section className="grid grid-cols-2 gap-3" aria-label="Résumé financier">
        <SummaryCard
          title="Total Versements"
          amount={summary.in}
          type="in"
          currency={currency}
        />
        <SummaryCard
          title="Total Retraits"
          amount={summary.out}
          type="out"
          currency={currency}
        />
      </section>

      <section
        className="ios-glass rounded-3xl border border-white/40 p-4 dark:border-white/[0.08]"
        aria-label="Filtres de l’historique"
      >
        <div className="flex items-center gap-2 rounded-2xl border border-border/70 bg-background/60 px-3">
          <Search
            size={17}
            className="shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <input
            id="history-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Rechercher un projet..."
            className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground placeholder:text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Effacer la recherche"
              className="rounded-full p-1 text-muted-foreground hover:bg-muted"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {(
            [
              ['all', 'Tout'],
              ['in', 'Entrées'],
              ['out', 'Sorties'],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              aria-pressed={filter === value}
              className={cn(
                'min-h-10 rounded-xl px-2 text-[10px] font-black uppercase tracking-widest transition-all active:scale-95',
                filter === value
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'bg-muted/70 text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-border/60 pt-3">
          <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">
            {filteredTransactions.length}{' '}
            {filteredTransactions.length > 1 ? 'mouvements' : 'mouvement'}
          </p>
          <div className="text-right text-[10px] font-black tabular-nums tracking-tighter">
            <span className="text-emerald-600">
              +{money(visibleTotals.in, currency)}
            </span>
            <span className="mx-1 text-muted-foreground">·</span>
            <span className="text-rose-600">
              −{money(visibleTotals.out, currency)}
            </span>
          </div>
        </div>
      </section>

      <section className="space-y-6" aria-label="Liste des transactions">
        {groupedTransactions.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-neutral-50 border border-neutral-100 text-neutral-300">
              {query || filter !== 'all' ? (
                <Search size={27} strokeWidth={1.6} />
              ) : (
                <HistoryIcon size={27} strokeWidth={1.6} />
              )}
            </div>

            <h2 className="text-sm font-black uppercase tracking-widest text-neutral-900">
              {query || filter !== 'all'
                ? 'Aucun résultat'
                : 'Aucune activité'}
            </h2>

            <p className="mt-2 max-w-xs text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-relaxed">
              {query || filter !== 'all'
                ? 'Essaie une autre recherche ou change le filtre.'
                : 'Tes versements et retraits apparaîtront ici.'}
            </p>
          </div>
        ) : (
          groupedTransactions.map(([date, items]) => (
            <div key={date} className="space-y-3">
              <div className="flex items-center gap-2 px-1">
                <CalendarDays
                  size={12}
                  className="text-orange-500"
                  aria-hidden="true"
                />
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500/70">
                  {date}
                </h2>
                <span className="rounded-full bg-orange-500/10 px-2 py-0.5 text-[8px] font-black text-orange-500 uppercase">
                  {items.length}
                </span>
              </div>

              <div className="space-y-2">
                <AnimatePresence initial={false} mode="popLayout">
                  {items.map((transaction) => {
                    const isDeposit = transaction.amount > 0;
                    const timestamp = new Date(transaction.timestamp);
                    const validDate = !isNaN(timestamp.getTime());

                    return (
                      <motion.article
                        key={transaction.id}
                        layout={!reduceMotion}
                        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduceMotion ? undefined : { opacity: 0, x: -16 }}
                        transition={{ duration: 0.18 }}
                        className="ios-glass flex items-center gap-3 rounded-2xl border border-white/40 p-3.5 dark:border-white/[0.08] sm:gap-4 sm:p-4 group"
                      >
                        <div
                          className={cn(
                            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform group-active:scale-90',
                            isDeposit
                              ? 'bg-emerald-50 text-emerald-600'
                              : 'bg-rose-50 text-rose-600',
                          )}
                        >
                          {isDeposit ? (
                            <ArrowDownRight size={18} aria-hidden="true" />
                          ) : (
                            <ArrowUpRight size={18} aria-hidden="true" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[11px] font-[1000] uppercase tracking-tight text-neutral-900">
                            {transaction.goalName || 'Objectif sans nom'}
                          </p>
                          <p className="mt-0.5 text-[8px] font-bold text-neutral-400 uppercase tracking-widest">
                            {validDate
                              ? format(timestamp, 'HH:mm', { locale: fr })
                              : 'Heure inconnue'}
                            {' · '}
                            {isDeposit ? 'Versement' : 'Retrait'}
                          </p>
                        </div>

                        <div className="shrink-0 text-right">
                          <p
                            className={cn(
                              'text-sm font-[1000] tracking-tighter tabular-nums',
                              isDeposit ? 'text-emerald-600' : 'text-rose-600',
                            )}
                          >
                            {isDeposit ? '+' : '-'}{money(transaction.amount, currency)}
                          </p>

                          <button
                            type="button"
                            onClick={() => setPendingDelete(transaction)}
                            className="mt-1 inline-flex items-center gap-1 text-[8px] font-black text-rose-300 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all hover:text-rose-500"
                            aria-label={`Supprimer`}
                          >
                            <Trash2 size={10} aria-hidden="true" />
                            Supprimer
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          ))
        )}
      </section>

      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPendingDelete(null)}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              className="ios-glass-strong w-full max-w-sm rounded-[2.5rem] border border-white/30 p-8 shadow-3xl text-center"
              initial={reduceMotion ? false : { opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
            >
              <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-50 text-rose-500">
                <Trash2 size={28} strokeWidth={1.5} />
              </div>

              <h2 className="text-xl font-[1000] tracking-tighter text-neutral-900">
                Supprimer ?
              </h2>

              <p className="mt-3 text-sm font-medium text-neutral-500 leading-relaxed">
                Veux-tu vraiment retirer ce mouvement de <span className="font-bold text-neutral-900">{money(pendingDelete.amount, currency)}</span> pour <span className="font-bold text-neutral-900">{pendingDelete.goalName}</span> ?
              </p>
              <p className="mt-1 text-[10px] font-black uppercase text-rose-400 tracking-widest">
                Cela ajustera ton solde actuel.
              </p>

              <div className="mt-8 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="h-14 w-full rounded-2xl bg-rose-500 font-black text-white text-sm uppercase tracking-widest shadow-xl shadow-rose-500/20 active:scale-95 transition-all"
                >
                  Confirmer
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="h-12 w-full rounded-2xl bg-neutral-100 font-black text-neutral-400 text-sm uppercase tracking-widest active:scale-95 transition-all"
                >
                  Annuler
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.main>
  );
}
