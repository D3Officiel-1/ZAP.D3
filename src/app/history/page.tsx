'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  History as HistoryIcon,
  Search,
  X,
  Variable,
  Calculator,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeft
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useMathHistory } from '@/lib/math-store';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { AnimatedDeleteButton } from '@/components/ui/animated-delete-button';
import { useRouter } from 'next/navigation';

function getDateLabel(timestamp: number) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Date inconnue';
  if (isToday(date)) return "Aujourd'hui";
  if (isYesterday(date)) return 'Hier';
  return format(date, 'd MMMM yyyy', { locale: fr });
}

export default function CombinedHistoryPage() {
  const { history: mathHistory, clearHistory: clearMathHistory, isLoaded: mathLoaded } = useMathHistory();
  const { transactions, currency, isLoaded: savingsLoaded } = useSavingsGoals();
  const { toast } = useToast();
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'savings' | 'math'>('savings');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const filteredData = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (activeTab === 'savings') {
      return transactions.filter(t => 
        t.goalName.toLowerCase().includes(q) || 
        String(t.amount).includes(q)
      ).map(t => ({ ...t, type: 'savings' as const }));
    } else {
      return mathHistory.filter(item => 
        item.expression.toLowerCase().includes(q) || 
        item.result.toLowerCase().includes(q)
      ).map(item => ({ ...item, type: 'math' as const }));
    }
  }, [activeTab, transactions, mathHistory, query]);

  const groupedData = useMemo(() => {
    const groups = new Map<string, any[]>();
    for (const item of filteredData) {
      const label = getDateLabel(item.timestamp);
      const group = groups.get(label) ?? [];
      group.push(item);
      groups.set(label, group);
    }
    return Array.from(groups.entries());
  }, [filteredData]);

  const handleClear = () => {
    if (activeTab === 'math') {
      clearMathHistory();
      toast({ title: "Historique Math effacé" });
    } else {
      toast({ variant: 'destructive', title: "Action restreinte", description: "L'historique des transactions ne peut être effacé que par la suppression des projets." });
    }
  };

  if (!mathLoaded || !savingsLoaded) return null;

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-2xl space-y-6 pb-28 pt-6 px-4"
    >
      <header className="flex items-center justify-between px-1">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push('/home')} className="h-10 w-10 flex items-center justify-center rounded-2xl bg-neutral-50 active:scale-90 transition-all">
            <ArrowLeft size={20} className="text-neutral-400" />
          </button>
          <div className="flex flex-col">
            <h1 className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">
              ARCHIVES<span className="text-primary">.</span>
            </h1>
            <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">
              {activeTab === 'savings' ? 'Transactions financières' : 'Calculs & Analyses'}
            </p>
          </div>
        </div>
        {activeTab === 'math' && mathHistory.length > 0 && (
          <AnimatedDeleteButton onDelete={handleClear} label="Effacer" className="scale-90" />
        )}
      </header>

      {/* Tabs */}
      <div className="flex p-1 bg-neutral-100 rounded-2xl">
        <button 
          onClick={() => setActiveTab('savings')}
          className={cn(
            "flex-1 h-10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            activeTab === 'savings' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400"
          )}
        >
          Coffre
        </button>
        <button 
          onClick={() => setActiveTab('math')}
          className={cn(
            "flex-1 h-10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
            activeTab === 'math' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400"
          )}
        >
          Math Lab
        </button>
      </div>

      {/* Search Bar */}
      <section className="bg-white rounded-[2rem] border border-neutral-100 p-2 shadow-sm">
        <div className="flex items-center gap-2 rounded-xl bg-neutral-50 px-3 h-11 border border-neutral-100 shadow-none">
          <Search size={16} className="shrink-0 text-neutral-300" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={activeTab === 'savings' ? "Rechercher un projet..." : "Rechercher un calcul..."}
            className="flex-1 bg-transparent text-sm font-bold outline-none placeholder:text-neutral-300 text-neutral-900"
          />
          {query && (
            <button onClick={() => setQuery('')} className="p-1 text-neutral-400">
              <X size={12} />
            </button>
          )}
        </div>
      </section>

      {/* List */}
      <section className="space-y-6">
        {groupedData.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-20 text-center rounded-[2.5rem] border border-dashed border-neutral-100 bg-neutral-50/30">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[1.8rem] bg-white shadow-sm text-neutral-200">
              <HistoryIcon size={24} strokeWidth={1.5} />
            </div>
            <h2 className="text-[10px] font-black uppercase tracking-widest text-neutral-300">
              Aucune donnée trouvée
            </h2>
          </div>
        ) : (
          groupedData.map(([date, items]) => (
            <div key={date} className="space-y-3">
              <div className="flex items-center gap-2 px-1 py-1">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">
                  {date}
                </h2>
                <div className="h-px flex-1 bg-neutral-50" />
              </div>

              <div className="space-y-2">
                <AnimatePresence initial={false} mode="popLayout">
                  {items.map((item) => (
                    <motion.div
                      key={item.id}
                      layout={!reduceMotion}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, x: -100 }}
                      className="relative overflow-hidden rounded-[1.5rem] bg-white border border-neutral-100 p-4 shadow-sm group active:bg-neutral-50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className={cn(
                            "h-10 w-10 rounded-2xl flex items-center justify-center shrink-0",
                            item.type === 'savings' 
                              ? (item.amount > 0 ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500')
                              : (item.type === 'analysis' ? 'bg-orange-50 text-orange-500' : 'bg-neutral-50 text-neutral-400')
                          )}>
                            {item.type === 'savings' ? (
                              item.amount > 0 ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />
                            ) : (
                              item.type === 'analysis' ? <Variable size={18} /> : <Calculator size={18} />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-[1000] tracking-tight text-neutral-900 truncate">
                              {item.type === 'savings' ? item.goalName : item.expression}
                            </p>
                            <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest mt-0.5">
                              {format(item.timestamp, 'HH:mm')} • {item.type === 'savings' ? 'Transaction' : 'Calcul'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className={cn(
                            "text-lg font-[1000] tracking-tighter tabular-nums",
                            item.type === 'savings' 
                              ? (item.amount > 0 ? 'text-emerald-500' : 'text-rose-500')
                              : 'text-primary'
                          )}>
                            {isPrivacyActive ? '••••' : (item.type === 'savings' ? (item.amount > 0 ? '+' : '') + item.amount.toLocaleString() : item.result)}
                          </p>
                          {item.type === 'savings' && (
                            <span className="text-[8px] font-black text-neutral-200 uppercase tracking-widest">{currency}</span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))
        )}
      </section>
    </motion.main>
  );
}
