'use client';

import React, { useLayoutEffect, useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  History,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  LayoutGrid,
  ArrowLeftRight,
  User,
  ChevronDown,
  CreditCard,
  Check
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format, isWithinInterval, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type FilterPeriod = 'all' | 'week' | 'month';

export default function DashboardPage() {
  const { activeGoalsSaved, transactions, currency, isLoaded, addGoal } = useSavingsGoals();
  const [period, setPeriod] = useState<FilterPeriod>('month');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  useLayoutEffect(() => {
    const originalBodyBg = document.body.style.backgroundColor;
    const originalHtmlBg = document.documentElement.style.backgroundColor;
    
    document.body.style.backgroundColor = '#168FFF';
    document.documentElement.style.backgroundColor = '#168FFF';
    
    return () => {
      document.body.style.backgroundColor = originalBodyBg;
      document.documentElement.style.backgroundColor = originalHtmlBg;
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    if (!isLoaded) return [];
    
    const now = new Date();
    
    return transactions.filter(t => {
      const tDate = new Date(t.timestamp);
      if (period === 'month') {
        return isWithinInterval(tDate, {
          start: startOfMonth(now),
          end: endOfMonth(now)
        });
      }
      if (period === 'week') {
        return isWithinInterval(tDate, {
          start: startOfWeek(now, { weekStartsOn: 1 }),
          end: endOfWeek(now, { weekStartsOn: 1 })
        });
      }
      return true; // 'all'
    });
  }, [transactions, period, isLoaded]);

  const periodLabel = {
    all: 'Toutes',
    week: 'Cette semaine',
    month: 'Ce mois'
  }[period];

  return (
    <div className="relative min-h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 pb-28 overflow-y-auto ios-scroll">
      
      {/* HEADER SECTION (BLUE) - IMMERSIF */}
      <header className="bg-primary pt-[calc(env(safe-area-inset-top)+5rem)] pb-10 px-6 rounded-b-[40px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0">
        <div className="absolute top-[-20%] right-[-10%] w-[280px] h-[280px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-1">
          <h1 className="text-white text-4xl font-[1000] tracking-tighter tabular-nums">
            {isLoaded ? (isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()) : '---'}
            <span className="text-xl ml-1 opacity-40">{currency}</span>
          </h1>
        </div>

        {/* QUICK ACTIONS BAR */}
        <div className="mt-6 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[28px] p-1.5 flex items-center justify-between">
          <button onClick={() => router.push('/projects')} className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform">
            <div className="h-10 w-10 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10">
              <ArrowUpRight size={18} />
            </div>
            <span className="text-white text-[9px] font-black uppercase tracking-widest">Verser</span>
          </button>
          
          <button onClick={() => router.push('/projects')} className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform">
            <div className="h-10 w-10 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10">
              <ArrowDownRight size={18} />
            </div>
            <span className="text-white text-[9px] font-black uppercase tracking-widest">Retirer</span>
          </button>

          <button className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform">
            <div className="h-10 w-10 rounded-full bg-accent flex items-center justify-center text-neutral-900 shadow-xl shadow-accent/30">
              <ArrowLeftRight size={18} strokeWidth={2.5} />
            </div>
            <span className="text-white text-[9px] font-black uppercase tracking-widest">Transfert</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="px-5 mt-6 relative z-20 space-y-6">
        
        {/* TRANSACTIONS SECTION */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-bold text-neutral-900">Historique</h2>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/5 px-4 py-2 rounded-full active:scale-95 transition-all">
                  {periodLabel} <ChevronDown size={14} strokeWidth={2.5} />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-2xl border-neutral-100 p-1 min-w-[140px]">
                <DropdownMenuItem onClick={() => setPeriod('all')} className="rounded-xl flex items-center justify-between text-[11px] font-bold uppercase tracking-tight">
                  Toutes {period === 'all' && <Check size={12} />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPeriod('week')} className="rounded-xl flex items-center justify-between text-[11px] font-bold uppercase tracking-tight">
                  Cette semaine {period === 'week' && <Check size={12} />}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setPeriod('month')} className="rounded-xl flex items-center justify-between text-[11px] font-bold uppercase tracking-tight">
                  Ce mois {period === 'month' && <Check size={12} />}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="space-y-2.5">
            {!isLoaded ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white p-3.5 rounded-[24px] border border-neutral-100 shadow-sm animate-pulse h-[68px]" />
              ))
            ) : filteredTransactions.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {filteredTransactions.map((t) => (
                  <motion.div 
                    key={t.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => router.push(`/goal/${t.goalId}`)}
                    className="bg-white p-3.5 rounded-[24px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.97] transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-10 w-10 rounded-[14px] flex items-center justify-center text-[13px] font-black uppercase shrink-0",
                        t.amount > 0 ? "bg-emerald-50 text-emerald-500" : "bg-neutral-50 text-neutral-300"
                      )}>
                        {t.goalName.charAt(0)}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[13px] font-black tracking-tight text-neutral-900 truncate max-w-[140px]">
                          {t.goalName}
                        </p>
                        <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">
                          {t.amount > 0 ? 'Dépôt' : 'Retrait'} • {format(t.timestamp, 'dd MMM', { locale: fr })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className={cn(
                        "text-[15px] font-[1000] tabular-nums tracking-tighter leading-none",
                        t.amount > 0 ? "text-emerald-500" : "text-neutral-900"
                      )}>
                        {isPrivacyActive ? '••••' : (t.amount > 0 ? '+' : '') + Math.round(t.amount).toLocaleString()}
                      </p>
                      <p className="text-[7px] font-black text-neutral-200 uppercase tracking-[0.2em] mt-1">
                        {currency}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            ) : (
              <div className="py-20 text-center flex flex-col items-center gap-3">
                <div className="h-16 w-16 rounded-[24px] bg-neutral-50 flex items-center justify-center text-neutral-100">
                  <History size={28} />
                </div>
                <p className="text-[10px] font-black text-neutral-200 uppercase tracking-[0.3em]">Aucun mouvement sur cette période</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* BOTTOM NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 right-0 z-[100] bg-white/90 backdrop-blur-2xl border-t border-neutral-100 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.6rem)] px-6">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button className="flex flex-col items-center gap-1 text-primary">
            <LayoutGrid size={22} strokeWidth={2.5} />
            <span className="text-[7px] font-black uppercase tracking-[0.2em]">Accueil</span>
          </button>
          
          <button onClick={() => router.push('/stats')} className="flex flex-col items-center gap-1 text-neutral-300 active:text-primary transition-all">
            <PieChart size={22} strokeWidth={2} />
            <span className="text-[7px] font-black uppercase tracking-[0.2em]">Analyses</span>
          </button>

          <div className="-mt-12">
            <AddGoalDialog onAddGoal={addGoal} variant="minimal" />
          </div>

          <button onClick={() => router.push('/history')} className="flex flex-col items-center gap-1 text-neutral-300 active:text-primary transition-all">
            <CreditCard size={22} strokeWidth={2} />
            <span className="text-[7px] font-black uppercase tracking-[0.2em]">Archives</span>
          </button>

          <button onClick={() => router.push('/settings')} className="flex flex-col items-center gap-1 text-neutral-300 active:text-primary transition-all">
            <User size={22} strokeWidth={2} />
            <span className="text-[7px] font-black uppercase tracking-[0.2em]">Profil</span>
          </button>
        </div>
      </nav>
    </div>
  );
}