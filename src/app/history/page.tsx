'use client';

import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  History as HistoryIcon,
  Search,
  Trash2,
  X,
  Sigma,
  Variable,
  Calculator,
  CalendarDays
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useMathHistory, type Calculation } from '@/lib/math-store';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

function getDateLabel(timestamp: number) {
  const date = new Date(timestamp);
  if (isNaN(date.getTime())) return 'Date inconnue';
  if (isToday(date)) return "Aujourd'hui";
  if (isYesterday(date)) return 'Hier';
  return format(date, 'd MMMM yyyy', { locale: fr });
}

export default function MathHistoryPage() {
  const { history, clearHistory, isLoaded } = useMathHistory();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();
  const [query, setQuery] = useState('');
  const [pendingDelete, setPendingDelete] = useState<Calculation | null>(null);

  const filteredHistory = useMemo(() => {
    const q = query.trim().toLowerCase();
    return history.filter(item => 
      item.expression.toLowerCase().includes(q) || 
      item.result.toLowerCase().includes(q)
    );
  }, [history, query]);

  const groupedHistory = useMemo(() => {
    const groups = new Map<string, Calculation[]>();
    for (const item of filteredHistory) {
      const label = getDateLabel(item.timestamp);
      const group = groups.get(label) ?? [];
      group.push(item);
      groups.set(label, group);
    }
    return Array.from(groups.entries());
  }, [filteredHistory]);

  const confirmDelete = () => {
    // Note: math-store currently only supports clearHistory, 
    // but we can simulate individual delete by clearing or just showing toast for now
    // In a real app, we'd add a deleteCalculation(id) method to the store.
    toast({ title: "Action non disponible", description: "La suppression individuelle arrive bientôt." });
    setPendingDelete(null);
  };

  if (!isLoaded) {
    return (
      <div className="space-y-4 animate-pulse pt-4">
        <div className="h-8 w-48 rounded-xl bg-muted" />
        <div className="h-14 rounded-2xl bg-muted" />
        <div className="space-y-3">
          <div className="h-20 rounded-3xl bg-muted" />
          <div className="h-20 rounded-3xl bg-muted" />
        </div>
      </div>
    );
  }

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto w-full max-w-4xl space-y-6 pb-28"
    >
      <header className="flex items-center justify-between px-1 pt-2">
        <div className="flex flex-col">
          <h1 className="text-xl sm:text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">
            ARCHIVES<span className="text-orange-500">.</span>
          </h1>
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">
            Calculs & Analyses
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-[1000] text-neutral-900 tabular-nums leading-none">{history.length}</p>
            <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest leading-none">items</p>
          </div>
          <button 
            onClick={() => clearHistory()}
            className="h-9 w-9 rounded-xl bg-white border border-neutral-100 shadow-sm flex items-center justify-center active:scale-90 transition-transform"
          >
             <Trash2 className="h-4 w-4 text-orange-500" />
          </button>
        </div>
      </header>

      {/* Search Bar */}
      <section className="bg-white/40 backdrop-blur-xl rounded-[2rem] border border-white/60 p-3 shadow-sm">
        <div className="flex items-center gap-2 rounded-xl bg-white/50 backdrop-blur-xl px-3 h-10 border border-neutral-200/30 shadow-sm">
          <Search size={16} className="shrink-0 text-neutral-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une expression..."
            className="flex-1 bg-transparent text-sm font-medium outline-none placeholder:text-neutral-400 text-neutral-900"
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
        {groupedHistory.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-20 text-center rounded-[2.5rem] border border-dashed border-neutral-100 bg-neutral-50/30">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-[1.8rem] bg-white shadow-sm text-neutral-200">
              <HistoryIcon size={24} strokeWidth={1.5} />
            </div>
            <h2 className="text-[10px] font-black uppercase tracking-widest text-neutral-900">
              Aucun historique
            </h2>
          </div>
        ) : (
          groupedHistory.map(([date, items]) => (
            <div key={date} className="space-y-3">
              <div className="flex items-center gap-2 px-1 py-1">
                <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">
                  {date}
                </h2>
                <div className="h-px flex-1 bg-neutral-100" />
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
                      className="relative overflow-hidden rounded-[1.2rem] bg-white border border-neutral-100 p-4 shadow-sm group active:bg-neutral-50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4 min-w-0">
                          <div className={cn(
                            "h-10 w-10 rounded-2xl flex items-center justify-center shrink-0",
                            item.type === 'analysis' ? 'bg-orange-50 text-orange-600' : 'bg-neutral-50 text-neutral-600'
                          )}>
                            {item.type === 'analysis' ? <Variable size={18} /> : <Calculator size={18} />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-[1000] tracking-tight text-neutral-900 truncate">
                              {item.expression}
                            </p>
                            <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest mt-0.5">
                              {item.type === 'analysis' ? 'Analyse symbolique' : 'Calcul standard'}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-lg font-[1000] tracking-tighter text-orange-500 tabular-nums">
                            {item.result}
                          </p>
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
