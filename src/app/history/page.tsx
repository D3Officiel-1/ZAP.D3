'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  History as HistoryIcon,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ChevronLeft,
  SlidersHorizontal,
  ArrowRight
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { NavigationDock } from '@/components/NavigationDock';

type FilterType = 'all' | 'deposit' | 'withdraw' | 'transfer';

function getDateLabel(timestamp: number) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Date inconnue';
  if (isToday(date)) return "Aujourd'hui";
  if (isYesterday(date)) return 'Hier';
  return format(date, 'd MMMM yyyy', { locale: fr });
}

export default function TransactionsHistoryPage() {
  const { transactions, currency, isLoaded } = useSavingsGoals();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState<FilterType>('all');

  // Calcul des totaux pour les cartes du haut
  const stats = useMemo(() => {
    const income = transactions
      .filter(t => t.amount > 0 && t.type !== 'transfer')
      .reduce((sum, t) => sum + t.amount, 0);
    const expense = transactions
      .filter(t => t.amount < 0 && t.type !== 'transfer')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);
    return { income, expense };
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    let list = transactions;
    
    // Déduplication des transferts pour les listes globales (on ne garde que l'entrée positive pour simplifier l'historique)
    if (filter === 'all' || filter === 'transfer') {
        list = transactions.filter(t => !(t.type === 'transfer' && t.amount < 0));
    }

    if (filter === 'all') return list;
    if (filter === 'deposit') return list.filter(t => t.amount > 0 && t.type !== 'transfer');
    if (filter === 'withdraw') return list.filter(t => t.amount < 0 && t.type !== 'transfer');
    if (filter === 'transfer') return list.filter(t => t.type === 'transfer');
    
    return list;
  }, [transactions, filter]);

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

  if (!isLoaded) return null;

  return (
    <div className="min-h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 pb-32 overflow-y-auto ios-scroll">
      
      {/* HEADER */}
      <header className="px-6 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4 flex items-center justify-between sticky top-0 bg-[#F8FAFC]/80 backdrop-blur-xl z-50">
        <button onClick={() => router.back()} className="h-10 w-10 flex items-center justify-center rounded-2xl bg-white border border-neutral-100 active:scale-90 transition-all shadow-sm">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-sm font-bold tracking-tight text-neutral-600">Historique des Flux</h1>
        <button className="h-10 w-10 flex items-center justify-center rounded-2xl bg-white border border-neutral-100 active:scale-90 transition-all shadow-sm">
          <SlidersHorizontal size={18} className="text-neutral-400" />
        </button>
      </header>

      <main className="px-5 space-y-6 pt-2">
        
        {/* SUMMARY CARDS - COMPACT STYLE */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-primary rounded-2xl p-4 text-white shadow-lg shadow-primary/10 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-5 w-5 rounded-lg bg-white/20 flex items-center justify-center">
                <ArrowUpRight size={12} className="text-white" />
              </div>
              <span className="text-[9px] font-black uppercase tracking-widest opacity-60">Dépôts</span>
            </div>
            <p className="text-lg font-black tracking-tighter tabular-nums truncate">
              {Math.round(stats.income).toLocaleString()} <span className="text-[9px] opacity-40 uppercase">{currency}</span>
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 text-neutral-900 border border-neutral-100 shadow-sm relative overflow-hidden">
            <div className="flex items-center gap-2 mb-2">
              <div className="h-5 w-5 rounded-lg bg-rose-50 flex items-center justify-center">
                <ArrowDownRight size={12} className="text-rose-500" />
              </div>
              <span className="text-[9px] font-black uppercase tracking-widest text-neutral-300">Retraits</span>
            </div>
            <p className="text-lg font-black tracking-tighter tabular-nums truncate text-neutral-900">
              {Math.round(stats.expense).toLocaleString()} <span className="text-[9px] opacity-20 uppercase">{currency}</span>
            </p>
          </div>
        </div>

        {/* TABS FILTERS - COMPACT STYLE */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar -mx-5 px-5 py-1">
          {[
            { id: 'all', label: 'Tout' },
            { id: 'deposit', label: 'Dépôts' },
            { id: 'withdraw', label: 'Retraits' },
            { id: 'transfer', label: 'Transferts' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id as FilterType)}
              className={cn(
                "px-4 py-1.5 rounded-xl text-[11px] font-bold transition-all shrink-0 border uppercase tracking-wider",
                filter === tab.id 
                  ? "bg-primary border-primary text-white shadow-md shadow-primary/20" 
                  : "bg-white text-neutral-400 border-neutral-100 hover:border-neutral-200"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* TRANSACTIONS LIST */}
        <div className="space-y-8 pb-10">
          {groupedData.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-200">
                <HistoryIcon size={24} />
              </div>
              <p className="text-[10px] font-black text-neutral-200 uppercase tracking-[0.3em]">Aucun mouvement</p>
            </div>
          ) : (
            groupedData.map(([date, items]) => (
              <div key={date} className="space-y-3">
                <h2 className="text-[9px] font-black uppercase tracking-[0.25em] text-neutral-300 px-1">{date}</h2>
                
                <div className="space-y-2.5">
                  <AnimatePresence mode="popLayout">
                    {items.map((t) => {
                      const isTransfer = t.type === 'transfer';
                      const isPositive = t.amount > 0;
                      
                      return (
                        <motion.div
                          key={t.id}
                          layout={!reduceMotion}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-white p-3.5 rounded-2xl border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer group relative overflow-hidden"
                          onClick={() => router.push(`/goal/${t.goalId}`)}
                        >
                          {/* Left vertical indicator */}
                          <div className={cn(
                            "absolute left-0 top-3 bottom-3 w-1 rounded-r-full",
                            isTransfer ? "bg-primary" : isPositive ? "bg-emerald-500" : "bg-rose-500"
                          )} />

                          <div className="flex items-center gap-3.5 ml-1.5">
                            <div className={cn(
                              "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-colors",
                              isTransfer ? "bg-blue-50 text-primary" : isPositive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                            )}>
                              {isTransfer ? <ArrowLeftRight size={18} strokeWidth={2.5} /> : isPositive ? <ArrowUpRight size={18} strokeWidth={2.5} /> : <ArrowDownRight size={18} strokeWidth={2.5} />}
                            </div>
                            <div className="space-y-0.5 min-w-0">
                              <p className="text-[13px] font-[1000] tracking-tight text-neutral-900 truncate max-w-[160px]">
                                {isTransfer && t.otherGoalName ? `${t.otherGoalName} ➔ ${t.goalName}` : t.goalName}
                              </p>
                              <div className="flex items-center gap-2">
                                <span className={cn(
                                  "text-[7px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-sm",
                                  isTransfer ? "bg-primary/10 text-primary" : isPositive ? "bg-emerald-100/50 text-emerald-700" : "bg-rose-100/50 text-rose-700"
                                )}>
                                  {isTransfer ? 'Transfert' : isPositive ? 'Dépôt' : 'Retrait'}
                                </span>
                                <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest">
                                  {format(t.timestamp, 'HH:mm', { locale: fr })}
                                </p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className={cn(
                              "text-[15px] font-[1000] tabular-nums tracking-tighter leading-none",
                              isTransfer ? "text-neutral-900" : isPositive ? "text-emerald-500" : "text-rose-600"
                            )}>
                              {(isPositive && !isTransfer ? '+' : isTransfer ? '' : '-') + Math.abs(Math.round(t.amount)).toLocaleString()}
                            </p>
                            <p className="text-[7px] font-black text-neutral-200 uppercase tracking-[0.2em] mt-0.5">
                              {currency}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      <NavigationDock />
    </div>
  );
}
