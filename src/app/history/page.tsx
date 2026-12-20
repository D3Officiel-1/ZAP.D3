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
  Trash2,
  Calendar,
  Filter
} from 'lucide-react';
import { format, isToday, isYesterday, isWithinInterval, startOfDay, endOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { ActionSheet } from '@/components/ios-ui';

type FilterType = 'all' | 'deposit' | 'withdraw' | 'transfer' | 'auto';

const FILTERS: { id: FilterType; label: string }[] = [
  { id: 'all', label: 'Tous' },
  { id: 'deposit', label: 'Dépôts' },
  { id: 'withdraw', label: 'Retraits' },
  { id: 'transfer', label: 'Transferts' },
  { id: 'auto', label: 'Auto' },
];

const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const RED = '#FF3B30';

const CARD = 'rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]';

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
  
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  
  const [txToDelete, setTxToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  const filteredTransactions = useMemo(() => {
    let list = transactions;

    if (filter === 'deposit') list = list.filter((t) => t.amount > 0 && t.type === 'deposit');
    else if (filter === 'withdraw') list = list.filter((t) => t.amount < 0 && t.type === 'withdraw');
    else if (filter === 'transfer') list = list.filter((t) => t.type === 'transfer');
    else if (filter === 'auto') list = list.filter((t) => t.type === 'auto');

    const q = normalize(searchQuery.trim());
    if (q) {
      list = list.filter(
        (t) =>
          normalize(t.goalName).includes(q) ||
          (t.otherGoalName && normalize(t.otherGoalName).includes(q)) ||
          Math.abs(t.amount).toString().includes(q)
      );
    }

    return list;
  }, [transactions, filter, searchQuery]);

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

  const handleDelete = async () => {
    if (!txToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTransaction(txToDelete);
      setTxToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  if (!isLoaded) return null;

  const hasActiveFilter = filter !== 'all' || searchQuery.trim() !== '';

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll">
      <header className={cn(
        'fixed inset-x-0 top-0 z-40 pt-safe transition-all duration-300',
        scrolled ? 'bg-[#F2F2F7]/70 shadow-[0_0.5px_0_rgba(0,0,0,0.12)] backdrop-blur-2xl' : 'bg-transparent'
      )}>
        <div className="relative flex h-11 items-center justify-between px-4">
          <button onClick={() => router.back()} className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.04] active:scale-90 transition-transform">
            <ChevronLeft size={20} strokeWidth={2.5} />
          </button>
          <AnimatePresence>
            {scrolled && (
              <motion.h1 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} className="text-[17px] font-semibold tracking-[-0.01em]">
                Activités
              </motion.h1>
            )}
          </AnimatePresence>
          <div className="h-8 w-8" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <h1 className="pt-1 text-[34px] font-[1000] tracking-tight leading-[1.1]">Activités</h1>

        {/* RECHERCHE AVANCÉE */}
        <div className="mt-4 flex h-[42px] items-center rounded-2xl bg-black/[0.05] px-3.5">
          <Search size={18} strokeWidth={2.2} className="shrink-0 text-neutral-400" />
          <input
            type="text" placeholder="Rechercher montant, nom, projet..." value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-2.5 w-full bg-transparent text-[17px] outline-none placeholder:text-neutral-400"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="ml-1 flex h-5 w-5 items-center justify-center rounded-full bg-neutral-300 text-white active:scale-90 transition-transform">
              <X size={12} strokeWidth={4} />
            </button>
          )}
        </div>

        {/* FILTRES D'OPÉRATIONS */}
        <div className="hide-scrollbar -mx-4 mt-4 flex gap-2.5 overflow-x-auto px-4">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  'shrink-0 rounded-full px-4.5 py-2 text-[14px] font-black uppercase tracking-widest transition-all duration-200 active:scale-95',
                  active ? 'bg-neutral-900 text-white shadow-lg' : 'bg-white text-neutral-400 border border-neutral-100'
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* RÉSUMÉ DE LA PÉRIODE FILTRÉE */}
        <div className={cn(CARD, 'mt-5 grid grid-cols-2 overflow-hidden')}>
          <div className="p-5 space-y-1">
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest" style={{ color: GREEN }}>
              <TrendingUp size={12} strokeWidth={3} /> Entrées
            </p>
            <p className="text-[24px] font-[1000] leading-none tracking-tight tabular-nums">
              {mask(fmt(stats.income))} <span className="text-xs font-bold opacity-30 uppercase">{currency}</span>
            </p>
          </div>
          <div className="border-l border-neutral-50 p-5 space-y-1">
            <p className="flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest" style={{ color: RED }}>
              <TrendingDown size={12} strokeWidth={3} /> Sorties
            </p>
            <p className="text-[24px] font-[1000] leading-none tracking-tight tabular-nums">
              {mask(fmt(stats.expense))} <span className="text-xs font-bold opacity-30 uppercase">{currency}</span>
            </p>
          </div>
        </div>

        {/* LISTE DES MOUVEMENTS GROUPÉS */}
        <div className="mt-8 space-y-6">
          {groupedData.length === 0 ? (
            <div className="flex flex-col items-center py-20 text-center opacity-40">
              <Inbox size={56} strokeWidth={1} />
              <p className="mt-4 text-[17px] font-bold tracking-tight">Aucun mouvement trouvé</p>
              <p className="mt-1 text-[14px]">Ajustez vos filtres ou effectuez un versement.</p>
            </div>
          ) : (
            groupedData.map(({ label, items }, gIdx) => (
              <motion.section key={label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: gIdx * 0.05 }}>
                <h2 className="sticky top-[calc(env(safe-area-inset-top)+44px)] z-10 -mx-4 bg-[#F2F2F7]/80 px-5 py-2 text-[13px] font-black uppercase tracking-widest text-neutral-400 backdrop-blur-xl border-b border-black/[0.03]">
                  {label}
                </h2>

                <div className={cn(CARD, 'mt-2 overflow-hidden divide-y divide-neutral-50')}>
                  {items.map((t) => {
                    const isPositive = t.amount > 0;
                    const isTransfer = t.type === 'transfer';
                    const isAuto = t.type === 'auto';

                    return (
                      <div key={t.id} className="relative flex items-center gap-3.5 p-4 active:bg-neutral-50 transition-colors group">
                        <div className={cn(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-sm',
                          isTransfer ? 'bg-primary' : isAuto ? 'bg-indigo-500' : isPositive ? 'bg-emerald-500' : 'bg-rose-500'
                        )}>
                          {isTransfer ? <ArrowLeftRight size={20} /> : isPositive ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[16px] font-bold leading-tight">
                            {isTransfer && t.otherGoalName
                              ? isPositive ? `De ${t.otherGoalName}` : `Vers ${t.otherGoalName}`
                              : t.goalName}
                          </p>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            {isAuto && <span className="text-[9px] bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded-full font-black uppercase">Automatique</span>}
                            <p className="text-[12px] font-medium text-neutral-400">
                              {isTransfer ? 'Transfert' : isPositive ? 'Dépôt' : 'Retrait'} · {format(t.timestamp, 'HH:mm')}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <p className={cn('text-[17px] font-[1000] tabular-nums tracking-tighter', !isTransfer && isPositive ? 'text-emerald-500' : 'text-neutral-900')}>
                            {mask(`${isTransfer ? '' : isPositive ? '+' : '−'}${fmt(Math.abs(t.amount))}`)}
                          </p>
                          <button 
                            onClick={() => setTxToDelete(t.id)}
                            className="text-[10px] font-black uppercase text-neutral-300 hover:text-rose-500 mt-0.5 transition-colors opacity-0 group-hover:opacity-100"
                          >
                            Annuler
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>
            ))
          )}
        </div>
      </main>

      <ActionSheet 
        open={!!txToDelete} 
        onClose={() => setTxToDelete(null)} 
        message="Voulez-vous vraiment annuler cette opération ? Le solde de votre coffre sera ajusté en conséquence." 
        confirmLabel="Annuler l'opération" 
        busy={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
