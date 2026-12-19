'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ChevronLeft,
  Search,
  SlidersHorizontal,
  X,
  Inbox,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';

type FilterType = 'all' | 'deposit' | 'withdraw' | 'transfer';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

function getDateLabel(timestamp: number) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Date inconnue';
  if (isToday(date)) return "Aujourd'hui";
  if (isYesterday(date)) return 'Hier';
  return format(date, 'EEEE d MMMM', { locale: fr });
}

export default function HistoryPage() {
  const { transactions, currency, isLoaded } = useSavingsGoals();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTransactions = useMemo(() => {
    let list = transactions;
    
    // Filtrage par type
    if (filter === 'deposit') list = list.filter(t => t.amount > 0 && t.type !== 'transfer');
    else if (filter === 'withdraw') list = list.filter(t => t.amount < 0 && t.type !== 'transfer');
    else if (filter === 'transfer') list = list.filter(t => t.type === 'transfer');

    // Recherche textuelle
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.goalName.toLowerCase().includes(q) || 
        (t.otherGoalName && t.otherGoalName.toLowerCase().includes(q))
      );
    }
    
    return list;
  }, [transactions, filter, searchQuery]);

  // Groupement par date
  const groupedData = useMemo(() => {
    const groups = new Map<string, any[]>();
    for (const item of filteredTransactions) {
      const label = getDateLabel(item.timestamp);
      const group = groups.get(label) ?? [];
      group.push(item);
      groups.set(label, group);
    }
    return Array.from(groups.entries());
  }, [filteredTransactions]);

  // Statistiques du filtre actuel
  const stats = useMemo(() => {
    const income = filteredTransactions
      .filter(t => t.amount > 0 && t.type !== 'transfer')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = filteredTransactions
      .filter(t => t.amount < 0 && t.type !== 'transfer')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    return { income, expense };
  }, [filteredTransactions]);

  if (!isLoaded) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] text-[#1C1C1E] antialiased ios-scroll pb-20">
      
      {/* ---------- HEADER ---------- */}
      <header className="fixed inset-x-0 top-0 z-40 glass-header pt-safe">
        <div className="relative flex h-11 items-center justify-between px-4">
          <button
            onClick={() => router.back()}
            className="-ml-2 flex items-center px-2 py-1 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            <ChevronLeft size={22} strokeWidth={2.5} className="-ml-1" />
            Retour
          </button>

          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-tight">
            Mouvements
          </h1>

          <div className="relative h-8 w-8">
             <div className="absolute inset-0 flex items-center justify-center text-primary">
                <SlidersHorizontal size={20} strokeWidth={2} />
             </div>
             <select 
               value={filter}
               onChange={(e) => setFilter(e.target.value as FilterType)}
               className="absolute inset-0 w-full h-full opacity-0 cursor-pointer appearance-none"
               aria-label="Filtrer"
             >
               <option value="all">Tous les flux</option>
               <option value="deposit">Dépôts uniquement</option>
               <option value="withdraw">Retraits uniquement</option>
               <option value="transfer">Transferts</option>
             </select>
          </div>
        </div>
      </header>

      <main className="flex flex-col px-4 pt-[calc(env(safe-area-inset-top)+56px)]">
        
        {/* ---------- RECHERCHE ---------- */}
        <div className="relative mb-6">
          <div className="flex h-10 items-center rounded-xl bg-[#E3E3E8] px-3">
            <Search size={16} className="text-[#8E8E93] shrink-0" strokeWidth={2.5} />
            <input 
              type="text"
              placeholder="Rechercher un projet..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="ml-2 w-full bg-transparent text-[17px] leading-tight outline-none placeholder:text-[#8E8E93]"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="ml-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#8E8E93] text-[#E3E3E8]"
              >
                <X size={12} strokeWidth={3} />
              </button>
            )}
          </div>
        </div>

        {/* ---------- SUMMARY BENTO ---------- */}
        <div className="mb-8 grid grid-cols-2 gap-3">
          <div className="rounded-[18px] bg-white p-4 shadow-apple border border-black/[0.02]">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#34C759]">
              <TrendingUp size={12} strokeWidth={3} />
              Entrées
            </div>
            <p className="text-[20px] font-bold tracking-tight tabular-nums">
              {fmt(stats.income)} <span className="text-[12px] font-medium text-[#8E8E93] uppercase">{currency}</span>
            </p>
          </div>
          <div className="rounded-[18px] bg-white p-4 shadow-apple border border-black/[0.02]">
            <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#FF3B30]">
              <TrendingDown size={12} strokeWidth={3} />
              Sorties
            </div>
            <p className="text-[20px] font-bold tracking-tight tabular-nums">
              {fmt(stats.expense)} <span className="text-[12px] font-medium text-[#8E8E93] uppercase">{currency}</span>
            </p>
          </div>
        </div>

        {/* ---------- TRANSACTION LIST ---------- */}
        <div className="space-y-8">
          {groupedData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#8E8E93]">
              <Inbox size={48} strokeWidth={1} className="mb-4 opacity-20" />
              <p className="text-[17px] font-medium">Aucun mouvement</p>
              <p className="text-[14px]">Modifiez vos filtres ou votre recherche</p>
            </div>
          ) : (
            groupedData.map(([date, items]) => (
              <section key={date}>
                <h2 className="mb-2 px-1 text-[13px] font-semibold uppercase tracking-wide text-[#8E8E93]">
                  {date}
                </h2>
                
                <div className="overflow-hidden rounded-[14px] bg-white shadow-apple">
                  {items.map((t, idx, arr) => {
                    const isPositive = t.amount > 0;
                    const isTransfer = t.type === 'transfer';
                    const isLast = idx === arr.length - 1;

                    return (
                      <button
                        key={t.id}
                        onClick={() => router.push(`/goal/${t.goalId}`)}
                        className="relative flex w-full items-center gap-3 py-3 pl-4 pr-3 text-left transition-colors active:bg-[#F2F2F7]"
                      >
                        {/* Icon */}
                        <div className={cn(
                          "flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] text-white",
                          isTransfer ? "bg-primary" : isPositive ? "bg-[#34C759]" : "bg-[#FF3B30]"
                        )}>
                          {isTransfer ? (
                            <ArrowLeftRight size={16} strokeWidth={2.5} />
                          ) : isPositive ? (
                            <ArrowUpRight size={16} strokeWidth={2.5} />
                          ) : (
                            <ArrowDownRight size={16} strokeWidth={2.5} />
                          )}
                        </div>

                        {/* Labels */}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[17px] font-medium leading-tight tracking-tight">
                            {isTransfer && t.otherGoalName 
                              ? (isPositive ? `De ${t.otherGoalName}` : `Vers ${t.otherGoalName}`) 
                              : t.goalName}
                          </p>
                          <p className="text-[13px] text-[#8E8E93]">
                            {isTransfer ? 'Transfert' : isPositive ? 'Dépôt' : 'Retrait'} · {format(t.timestamp, 'HH:mm')}
                          </p>
                        </div>

                        {/* Amount */}
                        <div className="text-right">
                          <p className={cn(
                            "text-[17px] font-semibold tabular-nums tracking-tight",
                            isTransfer ? "text-[#1C1C1E]" : isPositive ? "text-[#34C759]" : "text-[#1C1C1E]"
                          )}>
                            {isTransfer ? '' : isPositive ? '+' : '−'}{fmt(Math.abs(t.amount))}
                          </p>
                          <p className="text-[11px] font-medium uppercase tracking-widest text-[#C7C7CC]">
                            {currency}
                          </p>
                        </div>

                        {!isLast && <div className="separator-inset" />}
                      </button>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
