'use client';

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calendar,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  History as HistoryIcon,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { useSavingsGoals, Transaction } from '@/lib/savings-store';
import { format, isToday, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const money = (amount: number, currency: string) =>
  `${Math.abs(Math.round(amount)).toLocaleString('fr-FR')} ${currency}`;

export default function HistoryPage() {
  const { transactions, deleteTransaction, currency, isLoaded } = useSavingsGoals();
  const { toast } = useToast();

  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    
    [...transactions]
      .sort((a, b) => b.timestamp - a.timestamp)
      .forEach(t => {
        const date = new Date(t.timestamp);
        let label = format(date, 'd MMMM yyyy', { locale: fr });
        
        if (isToday(date)) label = "Aujourd'hui";
        else if (isYesterday(date)) label = "Hier";
        
        if (!groups[label]) groups[label] = [];
        groups[label].push(t);
      });
      
    return Object.entries(groups);
  }, [transactions]);

  const summary = useMemo(() => {
    return transactions.reduce((acc, t) => {
      if (t.amount > 0) acc.in += t.amount;
      else acc.out += Math.abs(t.amount);
      return acc;
    }, { in: 0, out: 0 });
  }, [transactions]);

  const handleDelete = (id: string) => {
    deleteTransaction(id);
    toast({
      title: "Transaction supprimée",
      description: "Le solde de l'épargne a été ajusté.",
      variant: "destructive"
    });
  };

  if (!isLoaded) return null;

  return (
    <div className="space-y-8 pb-32">
      {/* Activity Summary Widget */}
      <section className="grid grid-cols-2 gap-3">
        <div className="ios-glass p-5 rounded-[2.2rem] border-white/60">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-6 w-6 rounded-lg bg-emerald-500/10 flex items-center justify-center">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-600" />
            </div>
            <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400">Total Entrées</p>
          </div>
          <p className="text-xl font-[1000] tracking-tighter text-emerald-600 tabular-nums">
            +{money(summary.in, currency)}
          </p>
        </div>
        
        <div className="ios-glass p-5 rounded-[2.2rem] border-white/60">
          <div className="flex items-center gap-2 mb-2">
            <div className="h-6 w-6 rounded-lg bg-rose-500/10 flex items-center justify-center">
              <TrendingDown className="h-3.5 w-3.5 text-rose-600" />
            </div>
            <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400">Total Retraits</p>
          </div>
          <p className="text-xl font-[1000] tracking-tighter text-rose-600 tabular-nums">
            -{money(summary.out, currency)}
          </p>
        </div>
      </section>

      {/* Timeline Section */}
      <section className="space-y-8">
        {groupedTransactions.length === 0 ? (
          <div className="py-24 text-center space-y-4">
            <div className="h-16 w-16 bg-neutral-100 rounded-[24px] flex items-center justify-center mx-auto">
              <HistoryIcon className="h-8 w-8 text-neutral-300" strokeWidth={1.5} />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-black uppercase tracking-widest text-neutral-900">Aucune activité</h3>
              <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Tes futures transactions apparaîtront ici</p>
            </div>
          </div>
        ) : (
          groupedTransactions.map(([date, items]) => (
            <div key={date} className="space-y-4">
              <h3 className="px-1 text-[10px] font-black uppercase tracking-[0.3em] text-orange-500/70">{date}</h3>
              
              <div className="space-y-2">
                <AnimatePresence mode="popLayout">
                  {items.map((t) => (
                    <motion.div
                      key={t.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      className="group relative overflow-hidden rounded-[24px]"
                    >
                      {/* Delete Background Action */}
                      <div className="absolute inset-0 bg-rose-500 flex items-center justify-end px-6">
                        <Trash2 className="text-white h-5 w-5" />
                      </div>

                      <motion.div
                        drag="x"
                        dragConstraints={{ left: -80, right: 0 }}
                        dragSnapToOrigin
                        onDragEnd={(_, info) => {
                          if (info.offset.x < -60) handleDelete(t.id);
                        }}
                        className="ios-glass p-4 border-white/60 flex items-center justify-between relative z-10 active:bg-neutral-50/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "h-10 w-10 rounded-2xl flex items-center justify-center transition-transform group-active:scale-90",
                            t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                          )}>
                            {t.amount > 0 ? <ArrowUpRight className="h-4.5 w-4.5" /> : <ArrowDownLeft className="h-4.5 w-4.5" />}
                          </div>
                          <div>
                            <p className="text-[11px] font-[1000] text-neutral-900 uppercase tracking-tight">{t.goalName}</p>
                            <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-widest mt-0.5">
                              {format(t.timestamp, 'HH:mm', { locale: fr })} • {t.amount > 0 ? 'Versement' : 'Retrait'}
                            </p>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <p className={cn(
                            "text-sm font-[1000] tracking-tighter tabular-nums",
                            t.amount > 0 ? 'text-emerald-600' : 'text-rose-600'
                          )}>
                            {t.amount > 0 ? '+' : '-'}{money(t.amount, currency)}
                          </p>
                          <button 
                            onClick={() => handleDelete(t.id)}
                            className="text-[8px] font-black text-rose-300 uppercase tracking-widest mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            Supprimer
                          </button>
                        </div>
                      </motion.div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ))
        )}
      </section>

      <footer className="pt-10 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-50 border border-neutral-100">
           <HistoryIcon className="h-3 w-3 text-neutral-300" />
           <p className="text-[8px] font-black text-neutral-400 uppercase tracking-widest">Historique complet</p>
        </div>
      </footer>
    </div>
  );
}
