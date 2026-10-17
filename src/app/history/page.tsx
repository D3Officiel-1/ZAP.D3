'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  Calendar,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';

export default function HistoryPage() {
  const { transactions, isLoaded } = useSavingsGoals();

  if (!isLoaded) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-3"
    >
      {transactions.length === 0 ? (
        <div className="py-20 text-center text-neutral-400">
          <Calendar className="h-8 w-8 mx-auto mb-2 opacity-20" />
          <p className="text-xs font-bold">Aucune transaction récente</p>
        </div>
      ) : (
        transactions.map((t) => (
          <div key={t.id} className="ios-glass p-4 rounded-2xl flex items-center justify-between border-white/60">
            <div className="flex items-center gap-3">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {t.amount > 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-xs font-black tracking-tight leading-none">{t.goalName}</p>
                <p className="text-[8px] text-neutral-400 font-bold uppercase mt-1">
                  {new Date(t.timestamp).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
            <p className={`text-sm font-[1000] tracking-tighter ${t.amount > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString()} F
            </p>
          </div>
        ))
      )}
    </motion.div>
  );
}
