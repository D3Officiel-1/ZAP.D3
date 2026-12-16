'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  Settings,
  History,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  LayoutGrid,
  Plus
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Logo } from '@/components/Logo';
import { AddGoalDialog } from '@/components/AddGoalDialog';

export default function DashboardPage() {
  const { totalSaved, activeGoalsSaved, totalTarget, transactions, currency, isLoaded, addGoal } = useSavingsGoals();
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();

  const stickyHeaderOpacity = useTransform(scrollY, [100, 150], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [100, 150], [-10, 0]);
  
  const heroOpacity = useTransform(scrollY, [0, 60], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 60], [1, 0.98]);

  useEffect(() => {
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.backgroundColor = '#070809';

    const balanceHidden = localStorage.getItem('app-balance-hidden') === 'true';
    const privacy = localStorage.getItem('app-privacy-mode') === 'true';
    
    setIsBalanceHidden(balanceHidden);
    setIsPrivacyActive(privacy);

    return () => {
      document.documentElement.style.overscrollBehavior = 'auto';
      document.body.style.backgroundColor = '#ffffff';
    };
  }, []);

  if (!isLoaded) return null;

  const globalProgress = totalTarget > 0 ? Math.min(100, Math.max(0, (activeGoalsSaved / totalTarget) * 100)) : 0;
  const recentTransactions = transactions.slice(0, 20);

  const toggleBalanceVisibility = () => {
    const nextValue = !isBalanceHidden;
    setIsBalanceHidden(nextValue);
    localStorage.setItem('app-balance-hidden', String(nextValue));
  };

  const isValueHidden = isPrivacyActive;
  const isHeaderBalanceHidden = isBalanceHidden || isPrivacyActive;

  return (
    <div ref={containerRef} className="relative min-h-dvh w-full bg-[#070809] font-sans flex flex-col text-white selection:bg-primary/30 hide-scrollbar overflow-y-auto overflow-x-hidden">
      
      {/* STICKY HEADER BALANCE */}
      <motion.div 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[110] bg-[#070809] border-b border-white/5 px-6 h-[calc(env(safe-area-inset-top)+56px)] pt-[env(safe-area-inset-top)] flex items-center justify-center"
      >
        <button onClick={toggleBalanceVisibility} className="flex items-center gap-2 active:scale-95 transition-transform">
          <h2 className="text-base font-black tracking-tight tabular-nums text-white">
            {isHeaderBalanceHidden ? '••••••' : Math.round(totalSaved).toLocaleString()}
          </h2>
          <span className="text-[9px] font-bold text-neutral-500 uppercase tracking-widest">{currency}</span>
        </button>
      </motion.div>

      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[120] h-[env(safe-area-inset-top)] bg-[#070809] pointer-events-none" />

      <header className="relative h-[200px] w-full shrink-0 overflow-hidden px-6 pt-6">
        <div className="absolute top-[-15%] right-[-15%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col h-full pt-[env(safe-area-inset-top)]">
          <motion.div 
            style={{ opacity: heroOpacity, scale: heroScale }}
            className="flex-1 flex flex-col items-center justify-center pb-6"
          >
            <button onClick={toggleBalanceVisibility} className="relative z-10 flex flex-col items-center text-center active:scale-95 transition-transform group">
              <span className="text-neutral-600 text-[9px] font-black uppercase tracking-[0.3em] mb-3">Capital Total</span>
              <h1 className="text-white text-5xl font-black tracking-tighter tabular-nums leading-none">
                {isHeaderBalanceHidden ? '••••••' : Math.round(totalSaved).toLocaleString()}
              </h1>
              <span className="text-primary text-[9px] font-black uppercase tracking-[0.2em] mt-3">
                {currency}
              </span>
            </button>
          </motion.div>
        </div>
      </header>

      <main className="relative z-20 px-4 -mt-8 flex-1 bg-white rounded-t-[32px] text-neutral-900 shadow-[0_-15px_40px_rgba(0,0,0,0.4)] pb-safe hide-scrollbar overflow-visible">
        <div className="max-w-md mx-auto space-y-6 pt-6 pb-12">
          
          {/* PERFORMANCE CARD */}
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative bg-neutral-50/40 rounded-[28px] p-5 border border-neutral-100 shadow-sm"
          >
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Logo size="sm" />
                  <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">Score Global</p>
                </div>
                <h3 className="text-xl font-black tracking-tighter text-neutral-900 leading-none">
                  {Math.round(globalProgress)}<span className="text-primary text-sm">%</span>
                </h3>
              </div>

              <div className="space-y-2">
                <div className="relative h-1 w-full bg-neutral-200/50 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${globalProgress}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className="h-full bg-primary rounded-full"
                  />
                </div>
                <div className="flex justify-between items-center px-0.5">
                   <p className="text-[8px] font-black text-neutral-300 uppercase tracking-wider">Objectif</p>
                   <p className="text-[8px] font-black text-neutral-400 uppercase tracking-wider">
                     {isValueHidden ? '••••••' : Math.round(totalTarget).toLocaleString()} {currency}
                   </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* DOCK NAVIGATION - INTEGRATED ADD BUTTON */}
          <nav className="flex justify-center">
            <div className="flex items-center gap-1 bg-neutral-100/50 rounded-full p-1 border border-neutral-200/50 shadow-sm">
              {[
                { id: 'projects', icon: LayoutGrid, action: () => router.push('/projects'), label: 'Coffre' },
                { id: 'stats', icon: PieChart, action: () => router.push('/stats'), label: 'Stats' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={item.action}
                  className="h-10 w-10 flex items-center justify-center rounded-full text-neutral-400 active:text-primary active:bg-white active:shadow-sm transition-all active:scale-90"
                  aria-label={item.label}
                >
                  <item.icon size={18} strokeWidth={2.5} />
                </button>
              ))}
              
              {/* Quick Add Button */}
              <div className="mx-1">
                <AddGoalDialog onAddGoal={addGoal} variant="minimal" />
              </div>

              {[
                { id: 'history', icon: History, action: () => router.push('/history'), label: 'Historique' },
                { id: 'settings', icon: Settings, action: () => router.push('/settings'), label: 'Réglages' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={item.action}
                  className="h-10 w-10 flex items-center justify-center rounded-full text-neutral-400 active:text-primary active:bg-white active:shadow-sm transition-all active:scale-90"
                  aria-label={item.label}
                >
                  <item.icon size={18} strokeWidth={2.5} />
                </button>
              ))}
            </div>
          </nav>

          {/* RECENT ACTIVITY */}
          {recentTransactions.length > 0 && (
            <section className="space-y-3 pt-1">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-[9px] font-black tracking-[0.2em] text-neutral-300 uppercase">
                  Mouvements
                </h2>
                <button 
                  onClick={() => router.push('/history')}
                  className="text-[9px] font-black uppercase tracking-widest text-primary active:opacity-60"
                >
                  Archives
                </button>
              </div>
              <div className="space-y-1.5">
                {recentTransactions.map((t) => (
                  <motion.div 
                    key={t.id}
                    initial={{ opacity: 0, x: -5 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    onClick={() => router.push(`/goal/${t.goalId}`)}
                    className="group bg-white p-3.5 rounded-[22px] border border-neutral-100 flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer shadow-sm"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className={cn(
                        "h-8 w-8 rounded-[14px] flex items-center justify-center shrink-0",
                        t.amount > 0 ? "bg-emerald-50 text-emerald-500" : "bg-rose-50 text-rose-500"
                      )}>
                        {t.amount > 0 ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                      </div>
                      <div className="space-y-0 min-w-0">
                        <p className="text-[11px] font-bold text-neutral-900 uppercase tracking-tight truncate max-w-[140px]">
                          {t.goalName}
                        </p>
                        <p className="text-[7px] font-black text-neutral-300 uppercase tracking-widest">
                          {format(t.timestamp, 'dd MMM • HH:mm', { locale: fr })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className={cn(
                        "text-[13px] font-black tabular-nums tracking-tighter leading-none",
                        t.amount > 0 ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {isValueHidden ? '••••' : (t.amount > 0 ? '+' : '') + Math.round(t.amount).toLocaleString()}
                      </p>
                      <span className="text-[7px] font-black text-neutral-200 uppercase tracking-[0.1em]">{currency}</span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}
