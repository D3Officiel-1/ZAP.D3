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
  amount,
  type,
  currency,
}: {
  amount: number;
  type: 'in' | 'out';
  currency: string;
}) {
  const positive = type === 'in';
  const Icon = positive ? TrendingUp : TrendingDown;

  return (
    <div className="bg-white rounded-[1.8rem] border border-neutral-100 p-4 shadow-sm relative overflow-hidden group">
      {/* Background glow */}
      <div className={cn(
        "absolute -right-4 -top-4 h-16 w-16 rounded-full blur-[24px] opacity-20",
        positive ? "bg-emerald-500" : "bg-rose-500"
      )} />
      
      <div className="relative z-10 space-y-3">
        <div className="flex items-center justify-between">
          <div className={cn(
            "h-8 w-8 rounded-xl flex items-center justify-center transition-transform group-active:scale-90",
            positive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
          )}>
            <Icon className="h-4 w-4" />
          </div>
          <span className={cn(
            "text-[8px] font-black uppercase tracking-[0.2em]",
            positive ? "text-emerald-500/60" : "text-rose-500/60"
          )}>
            {positive ? 'Entrées' : 'Retraits'}
          </span>
        </div>
        
        <div className="space-y-0">
          <p className={cn(
            "text-2xl font-[1000] tracking-tighter tabular-nums leading-none",
            positive ? "text-emerald-600" : "text-rose-600"
          )}>
            {positive ? '+' : '−'}
            {Math.round(amount).toLocaleString('fr-FR')}
          </p>
          <p className="text-[8px] font-black text-neutral-300 uppercase tracking-widest">
            Total {currency}
          </p>
        </div>
      </div>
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
        <div className="h-8 w-48 rounded-xl bg-muted" />
        <div className="h-28 rounded-3xl bg-muted" />
        <div className="h-14 rounded-2xl bg-muted" />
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
      className="mx-auto w-full max-w-4xl space-y-5 sm:space-y-6 pb-28"
    >
      {/* Header Compact Style Apple */}
      <header className="flex items-center justify-between px-1 pt-2">
        <div className="flex flex-col">
          <h1 className="text-xl sm:text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">
            ARCHIVES<span className="text-orange-500">.</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-[1000] text-neutral-900 tabular-nums leading-none">{filteredTransactions.length}</p>
            <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest leading-none">mouvements</p>
          </div>
          <div className="h-9 w-9 rounded-xl bg-white border border-neutral-100 shadow-sm flex items-center justify-center">
             <HistoryIcon className="h-4 w-4 text-orange-500" />
          </div>
        </div>
      </header>

      {/* Résumé Financier Réinventé */}
      <section className="grid grid-cols-2 gap-3" aria-label="Résumé financier">
        <SummaryCard
          amount={summary.in}
          type="in"
          currency={currency}
        />
        <SummaryCard
          amount={summary.out}
          type="out"
          currency={currency}
        />
      </section>

      {/* Barre de Recherche & Filtres Ultra-Compacte */}
      <section
        className="bg-white rounded-[2rem] border border-neutral-100 p-3 shadow-sm space-y-3"
        aria-label="Filtres de l’historique"
      >
        <div className="flex items-center gap-2">
            <div className="flex-1 flex items-center gap-2 rounded-xl bg-white/50 backdrop-blur-xl px-3 h-10 border border-neutral-200/30 shadow-sm">
              <Search
                size={16}
                className="shrink-0 text-neutral-400"
                aria-hidden="true"
              />
              <input
                id="history-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Rechercher..."
                className="flex-1 bg-transparent text-base font-medium outline-none placeholder:text-neutral-400 text-neutral-900 h-full placeholder:text-sm"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Effacer la recherche"
                  className="p-1 text-neutral-400"
                >
                  <X size={12} />
                </button>
              )}
            </div>
            
            <div className="relative">
              <select
                aria-label="Type de mouvement"
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterType)}
                className="h-10 w-24 rounded-xl border bg-white px-2 pr-6 text-[9px] font-black uppercase tracking-widest outline-none shadow-sm appearance-none border-neutral-100 text-neutral-500"
              >
                <option value="all">Tout</option>
                <option value="in">Entrant</option>
                <option value="out">Sortant</option>
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="h-1 w-1 border-r border-b border-neutral-300 rotate-45" />
              </div>
            </div>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-neutral-50 pt-2 px-1">
          <p className="text-[8px] font-black uppercase tracking-widest text-neutral-300">
            {filteredTransactions.length} résultats
          </p>
          <div className="text-right text-[10px] font-[1000] tabular-nums tracking-tighter">
            <span className="text-emerald-600">
              +{money(visibleTotals.in, currency)}
            </span>
            <span className="mx-1 text-neutral-200">·</span>
            <span className="text-rose-600">
              −{money(visibleTotals.out, currency)}
            </span>
          </div>
        </div>
      </section>

      {/* Liste Chronologique */}
      <section className="space-y-6" aria-label="Liste des transactions">
        {groupedTransactions.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-16 text-center rounded-[2.5rem] border border-dashed border-neutral-100 bg-neutral-50/30">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[1.8rem] bg-white shadow-sm text-neutral-200">
              {query || filter !== 'all' ? (
                <Search size={24} strokeWidth={1.5} />
              ) : (
                <HistoryIcon size={24} strokeWidth={1.5} />
              )}
            </div>
            <h2 className="text-sm font-black uppercase tracking-widest text-neutral-900">
              {query || filter !== 'all' ? 'Aucun résultat' : 'Aucune activité'}
            </h2>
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
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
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
                        initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reduceMotion ? undefined : { opacity: 0, x: -16 }}
                        transition={{ duration: 0.2 }}
                        className="bg-white flex items-center gap-3 rounded-[1.5rem] border border-neutral-100 p-3.5 group shadow-sm transition-all active:bg-neutral-50"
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
                            Effacer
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

      {/* Dialogue de Confirmation Apple Style */}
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
              className="bg-white w-full max-w-sm rounded-[2.5rem] p-8 shadow-3xl text-center"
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
                Veux-tu retirer ce mouvement de <span className="font-bold text-neutral-900">{money(pendingDelete.amount, currency)}</span> ?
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
