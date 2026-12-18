'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  History as HistoryIcon,
  Search,
  X,
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  ChevronLeft,
  SlidersHorizontal,
  Plus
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
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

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
    
    // Déduplication des transferts pour les listes globales
    list = transactions.filter(t => !(t.type === 'transfer' && t.amount < 0));

    if (filter === 'all') return list;
    if (filter === 'deposit') return list.filter(t => t.amount > 0 && t.type !== 'transfer');
    if (filter === 'withdraw') return list.filter(t => t.amount < 0);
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
      <header className="px-6 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4 flex items-center justify-between bg-[#F8FAFC]">
        <button onClick={() => router.back()} className="h-10 w-10 flex items-center justify-center rounded-full bg-white border border-neutral-100 active:scale-90 transition-all shadow-sm">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-lg font-bold tracking-tight">Transactions</h1>
        <button className="h-10 w-10 flex items-center justify-center rounded-full bg-white border border-neutral-100 active:scale-90 transition-all shadow-sm">
          <SlidersHorizontal size={18} className="text-neutral-400" />
        </button>
      </header>

      <main className="px-5 space-y-6">
        
        {/* TABS FILTERS */}
        <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar -mx-5 px-5 py-2">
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
                "px-6 py-2.5 rounded-full text-[13px] font-bold transition-all shrink-0",
                filter === tab.id 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "bg-white text-neutral-400 border border-neutral-100"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* SUMMARY CARDS */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-primary rounded-[28px] p-5 text-white shadow-xl shadow-primary/10 relative overflow-hidden">
            <div className="absolute top-[-20%] right-[-10%] w-24 h-24 bg-white/10 rounded-full blur-2xl" />
            <div className="flex items-center gap-2 mb-3">
              <div className="h-6 w-6 rounded-lg bg-white/20 flex items-center justify-center">
                <ArrowDownLeft size={14} className="text-white" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest opacity-70">Dépôts</span>
            </div>
            <p className="text-xl font-[1000] tracking-tighter tabular-nums truncate">
              {stats.income.toLocaleString()} <span className="text-[10px] opacity-40 uppercase">{currency}</span>
            </p>
          </div>

          <div className="bg-accent rounded-[28px] p-5 text-neutral-900 shadow-xl shadow-accent/10 relative overflow-hidden">
            <div className="absolute top-[-20%] right-[-10%] w-24 h-24 bg-black/5 rounded-full blur-2xl" />
            <div className="flex items-center gap-2 mb-3">
              <div className="h-6 w-6 rounded-lg bg-black/10 flex items-center justify-center">
                <ArrowUpRight size={14} className="text-neutral-900" />
              </div>
              <span className="text-[10px] font-black uppercase tracking-widest opacity-50">Retraits</span>
            </div>
            <p className="text-xl font-[1000] tracking-tighter tabular-nums truncate">
              {stats.expense.toLocaleString()} <span className="text-[10px] opacity-30 uppercase">{currency}</span>
            </p>
          </div>
        </div>

        {/* TRANSACTIONS LIST */}
        <div className="space-y-8 pb-10">
          {groupedData.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-3">
              <div className="h-16 w-16 rounded-[32px] bg-neutral-50 flex items-center justify-center text-neutral-100">
                <HistoryIcon size={28} />
              </div>
              <p className="text-[11px] font-black text-neutral-200 uppercase tracking-[0.3em]">Aucun mouvement</p>
            </div>
          ) : (
            groupedData.map(([date, items]) => (
              <div key={date} className="space-y-4">
                <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-neutral-300 px-1">{date}</h2>
                
                <div className="space-y-3">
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
                          className="bg-white p-4 rounded-[28px] border border-neutral-100/50 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer group"
                          onClick={() => router.push(`/goal/${t.goalId}`)}
                        >
                          <div className="flex items-center gap-4">
                            <div className={cn(
                              "h-12 w-12 rounded-[20px] flex items-center justify-center text-lg font-black uppercase shrink-0",
                              isTransfer ? "bg-blue-50 text-primary" : isPositive ? "bg-emerald-50 text-emerald-500" : "bg-rose-50 text-rose-500"
                            )}>
                              {isTransfer ? <ArrowLeftRight size={22} /> : isPositive ? <ArrowUpRight size={22} /> : <ArrowUpRight size={22} className="rotate-180" />}
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[14px] font-black tracking-tight text-neutral-900 truncate max-w-[140px]">
                                {isTransfer && t.otherGoalName ? `${t.otherGoalName} ➔ ${t.goalName}` : t.goalName}
                              </p>
                              <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-widest">
                                {isTransfer ? 'Transfert' : isPositive ? 'Versement' : 'Retrait'}
                              </p>
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <p className={cn(
                              "text-[16px] font-[1000] tabular-nums tracking-tighter leading-none",
                              isTransfer ? "text-neutral-900" : isPositive ? "text-emerald-500" : "text-rose-500"
                            )}>
                              {(isPositive && !isTransfer ? '+' : isTransfer ? '' : '-') + Math.abs(Math.round(t.amount)).toLocaleString()}
                            </p>
                            <p className="text-[9px] font-black text-neutral-200 uppercase tracking-widest mt-1">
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
