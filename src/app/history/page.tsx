'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  History as HistoryIcon,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ChevronLeft,
  Search,
  SlidersHorizontal,
  X,
  Check
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';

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
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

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
    
    // Filtrage par type
    if (filter === 'deposit') list = list.filter(t => t.amount > 0 && t.type !== 'transfer');
    else if (filter === 'withdraw') list = list.filter(t => t.amount < 0 && t.type !== 'transfer');
    else if (filter === 'transfer') list = list.filter(t => t.type === 'transfer' && t.amount > 0); // Un seul côté du transfert
    else {
      // Pour 'all', on déduplique aussi les transferts
      list = transactions.filter(t => !(t.type === 'transfer' && t.amount < 0));
    }

    // Filtrage par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      list = list.filter(t => 
        t.goalName.toLowerCase().includes(query) || 
        (t.otherGoalName && t.otherGoalName.toLowerCase().includes(query))
      );
    }
    
    return list;
  }, [transactions, filter, searchQuery]);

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

  const filterOptions = [
    { id: 'all', label: 'Tout voir' },
    { id: 'deposit', label: 'Dépôts' },
    { id: 'withdraw', label: 'Retraits' },
    { id: 'transfer', label: 'Transferts' }
  ];

  if (!isLoaded) return null;

  const showSummary = !isFocused && !searchQuery;

  return (
    <div className="min-h-dvh w-full bg-white font-sans flex flex-col text-neutral-900 pb-10 overflow-y-auto ios-scroll">
      
      {/* HEADER - Blanc opaque */}
      <header className="px-6 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4 flex items-center justify-between sticky top-0 bg-white z-50">
        <button onClick={() => router.back()} className="h-10 w-10 flex items-center justify-center rounded-2xl bg-white border border-neutral-100 active:scale-90 transition-all shadow-sm">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-sm font-bold tracking-tight text-neutral-600">Historique des Flux</h1>
        <div className="w-10" />
      </header>

      <main className="px-5 space-y-6 pt-2">
        
        {/* SEARCH FIELD WITH INTEGRATED FILTER */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
          <Input 
            placeholder="Rechercher un coffre..." 
            value={searchQuery}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-11 pr-11 h-12 bg-neutral-50/50 border-none rounded-2xl text-sm placeholder:text-neutral-300 focus:bg-white transition-all shadow-none"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center">
            {(searchQuery || isFocused) ? (
              <button 
                onClick={() => setSearchQuery('')}
                onMouseDown={(e) => e.preventDefault()}
                className="h-7 w-7 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 active:scale-90 transition-all"
              >
                <X size={14} strokeWidth={2.5} />
              </button>
            ) : (
              <div className="relative h-7 w-7">
                <div className={cn(
                  "absolute inset-0 flex items-center justify-center transition-colors rounded-lg pointer-events-none",
                  filter !== 'all' ? "text-primary bg-primary/10" : "text-neutral-300"
                )}>
                  <SlidersHorizontal size={14} strokeWidth={2.5} />
                </div>
                <select 
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as FilterType)}
                  className="absolute inset-0 opacity-0 w-full h-full cursor-pointer appearance-none"
                  aria-label="Filtrer les transactions"
                >
                  {filterOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* SUMMARY CARDS - Hides when searching */}
        <AnimatePresence initial={false}>
          {showSummary && (
            <motion.div 
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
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
            </motion.div>
          )}
        </AnimatePresence>

        {/* TRANSACTIONS LIST */}
        <div className="space-y-8 pb-10">
          {groupedData.length === 0 ? (
            <div className="py-20 text-center flex flex-col items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-200">
                <HistoryIcon size={24} />
              </div>
              <p className="text-[10px] font-black text-neutral-200 uppercase tracking-[0.3em]">
                {filter !== 'all' ? `Aucun ${filter}` : 'Aucun mouvement'}
              </p>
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
    </div>
  );
}