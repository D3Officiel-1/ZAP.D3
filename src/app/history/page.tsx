'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ChevronRight,
  Search,
  X,
  Inbox,
  TrendingUp,
  TrendingDown,
  ChevronLeft,
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

type FilterType = 'all' | 'deposit' | 'withdraw' | 'transfer';

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'deposit', label: 'Dépôts' },
  { id: 'withdraw', label: 'Retraits' },
  { id: 'transfer', label: 'Transferts' },
];

const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const RED = '#FF3B30';

const CARD = 'rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

/* Recherche insensible à la casse et aux accents */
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
  const { transactions, currency, isLoaded } = useSavingsGoals();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  const filteredTransactions = useMemo(() => {
    let list = transactions;

    if (filter === 'deposit') list = list.filter((t) => t.amount > 0 && t.type !== 'transfer');
    else if (filter === 'withdraw') list = list.filter((t) => t.amount < 0 && t.type !== 'transfer');
    else if (filter === 'transfer') list = list.filter((t) => t.type === 'transfer');

    const q = normalize(searchQuery.trim());
    if (q) {
      list = list.filter(
        (t) =>
          normalize(t.goalName).includes(q) ||
          (t.otherGoalName && normalize(t.otherGoalName).includes(q))
      );
    }

    return list;
  }, [transactions, filter, searchQuery]);

  /* Groupement par jour (clé ISO : deux années ne se mélangent jamais) */
  const groupedData = useMemo(() => {
    const groups = new Map<string, { label: string; items: typeof filteredTransactions }>();
    for (const item of filteredTransactions) {
      const key = getDateKey(item.timestamp);
      const group = groups.get(key) ?? { label: getDateLabel(item.timestamp), items: [] };
      group.items.push(item);
      groups.set(key, group);
    }
    return Array.from(groups.values());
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

  if (!isLoaded) return null;

  const hasActiveFilter = filter !== 'all' || searchQuery.trim() !== '';

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif' }}
    >
      {/* ---------- BARRE DE NAVIGATION (titre compact au défilement) ---------- */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 pt-safe transition-[background-color,box-shadow] duration-300',
          scrolled
            ? 'bg-[#F2F2F7]/70 shadow-[0_0.5px_0_rgba(0,0,0,0.12)] backdrop-blur-2xl backdrop-saturate-[180%]'
            : 'bg-transparent'
        )}
      >
        <div className="relative flex h-11 items-center justify-between px-4">
          <button
            onClick={() => router.back()}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.04] text-[#1C1C1E] active:scale-90 transition-transform"
          >
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>

          <AnimatePresence>
            {scrolled && (
              <motion.h1
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className="text-[17px] font-semibold tracking-[-0.01em]"
              >
                Mouvements
              </motion.h1>
            )}
          </AnimatePresence>

          <div className="h-8 w-8" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        {/* ---------- GRAND TITRE ---------- */}
        <h1 className="pt-1 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Mouvements</h1>

        {/* ---------- RECHERCHE ---------- */}
        <div className="mt-3 flex h-[38px] items-center rounded-[11px] bg-[#767680]/[0.12] px-2.5">
          <Search size={16} strokeWidth={2.4} className="shrink-0" style={{ color: SECONDARY }} />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="Rechercher un projet"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-1.5 w-full bg-transparent text-[17px] leading-tight tracking-[-0.01em] outline-none placeholder:text-[#8E8E93]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Effacer la recherche"
              className="ml-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#8E8E93] text-white active:opacity-60"
            >
              <X size={10} strokeWidth={3.5} />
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
                onClick={() => setFilter(f.id)}
                className={cn(
                  'shrink-0 rounded-full px-4 py-1.5 text-[15px] font-medium tracking-[-0.01em] transition-all duration-200 active:scale-95',
                  active
                    ? 'bg-[#1C1C1E] text-white'
                    : 'bg-white text-[#1C1C1E] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.03)]'
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* ---------- RÉSUMÉ ---------- */}
        <div className={cn(CARD, 'mt-4 grid grid-cols-2')}>
          <div className="p-4">
            <p className="flex items-center gap-1.5 text-[13px] font-medium" style={{ color: GREEN }}>
              <TrendingUp size={14} strokeWidth={2.6} />
              Entrées
            </p>
            <p className="mt-1 text-[22px] font-semibold leading-none tracking-tight tabular-nums">
              {mask(fmt(stats.income))}
            </p>
            <p className="mt-1 text-[12px]" style={{ color: SECONDARY }}>{currency}</p>
          </div>
          <div className="border-l-[0.5px] border-black/10 p-4">
            <p className="flex items-center gap-1.5 text-[13px] font-medium" style={{ color: RED }}>
              <TrendingDown size={14} strokeWidth={2.6} />
              Sorties
            </p>
            <p className="mt-1 text-[22px] font-semibold leading-none tracking-tight tabular-nums">
              {mask(fmt(stats.expense))}
            </p>
            <p className="mt-1 text-[12px]" style={{ color: SECONDARY }}>{currency}</p>
          </div>
        </div>

        {/* ---------- LISTE ---------- */}
        <div className="mt-6 space-y-5">
          {groupedData.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <Inbox size={44} strokeWidth={1.2} style={{ color: '#C7C7CC' }} />
              <p className="mt-3 text-[20px] font-semibold tracking-tight">Aucun mouvement</p>
              <p className="mt-1 text-[15px]" style={{ color: SECONDARY }}>
                {hasActiveFilter
                  ? 'Aucun résultat pour ces critères.'
                  : 'Tes versements et retraits apparaîtront ici.'}
              </p>
              {hasActiveFilter && (
                <button
                  onClick={() => {
                    setFilter('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 text-[17px] text-primary active:opacity-40"
                >
                  Réinitialiser
                </button>
              )}
            </div>
          ) : (
            groupedData.map(({ label, items }, gIdx) => (
              <motion.section
                key={label + items[0]?.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(gIdx, 4) * 0.05, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* En-tête de jour collant */}
                <h2
                  className="sticky top-[calc(env(safe-area-inset-top)+44px)] z-10 -mx-4 bg-[#F2F2F7]/80 px-5 py-1.5 text-[15px] font-semibold tracking-[-0.01em] backdrop-blur-xl first-letter:uppercase"
                  style={{ color: SECONDARY }}
                >
                  {label}
                </h2>

                <div className={cn(CARD, 'mt-1 overflow-hidden')}>
                  {items.map((t, idx, arr) => {
                    const isPositive = t.amount > 0;
                    const isTransfer = t.type === 'transfer';
                    const isLast = idx === arr.length - 1;

                    return (
                      <button
                        key={t.id}
                        onClick={() => router.push(`/goal/${t.goalId}`)}
                        className="relative flex w-full items-center gap-3 py-2.5 pl-4 pr-3 text-left transition-colors duration-100 active:bg-black/[0.04]"
                      >
                        <div
                          className={cn(
                            'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] text-white',
                            isTransfer && 'bg-primary'
                          )}
                          style={isTransfer ? undefined : { backgroundColor: isPositive ? GREEN : RED }}
                        >
                          {isTransfer ? (
                            <ArrowLeftRight size={16} strokeWidth={2.5} />
                          ) : isPositive ? (
                            <ArrowUpRight size={17} strokeWidth={2.5} />
                          ) : (
                            <ArrowDownRight size={17} strokeWidth={2.5} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[16px] leading-tight tracking-[-0.01em]">
                            {isTransfer && t.otherGoalName
                              ? isPositive
                                ? `De ${t.otherGoalName}`
                                : `Vers ${t.otherGoalName}`
                              : t.goalName}
                          </p>
                          <p className="text-[13px]" style={{ color: SECONDARY }}>
                            {isTransfer ? 'Transfert' : isPositive ? 'Dépôt' : 'Retrait'}
                            {isTransfer && t.otherGoalName ? ` · ${t.goalName}` : ''} · {format(t.timestamp, 'HH:mm')}
                          </p>
                        </div>

                        <p
                          className="shrink-0 text-[16px] font-medium tabular-nums tracking-[-0.01em]"
                          style={{ color: !isTransfer && isPositive ? GREEN : '#1C1C1E' }}
                        >
                          {mask(`${isTransfer ? '' : isPositive ? '+' : '−'}${fmt(Math.abs(t.amount))}`)}
                        </p>
                        <ChevronRight size={15} strokeWidth={2.6} className="shrink-0" style={{ color: '#C7C7CC' }} />

                        {!isLast && (
                          <span className="absolute bottom-0 left-[62px] right-0 h-[0.5px] bg-black/[0.12]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.section>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
