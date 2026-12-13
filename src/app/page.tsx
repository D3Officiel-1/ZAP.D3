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
  Eye,
  EyeOff
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Logo } from '@/components/Logo';

export default function DashboardPage() {
  const { totalSaved, totalTarget, transactions, currency, isLoaded } = useSavingsGoals();
  const [isBalanceHidden, setIsBalanceHidden] = useState(false);
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();

  const stickyHeaderOpacity = useTransform(scrollY, [120, 180], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [120, 180], [-20, 0]);
  
  const heroOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 100], [1, 0.9]);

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

  const globalProgress = totalTarget > 0 ? Math.min(100, Math.max(0, (totalSaved / totalTarget) * 100)) : 0;
  const recentTransactions = transactions.slice(0, 5);

  const toggleBalanceVisibility = () => {
    const nextValue = !isBalanceHidden;
    setIsBalanceHidden(nextValue);
    localStorage.setItem('app-balance-hidden', String(nextValue));
  };

  const isValueHidden = isPrivacyActive; // Global privacy hides everything
  const isHeaderBalanceHidden = isBalanceHidden || isPrivacyActive;

  return (
    <div ref={containerRef} className="relative min-h-dvh w-full bg-[#070809] font-sans flex flex-col text-white selection:bg-primary/30 hide-scrollbar overflow-y-auto overflow-x-hidden">
      
      {/* STICKY HEADER BALANCE */}
      <motion.div 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[110] bg-[#070809]/80 backdrop-blur-xl border-b border-white/5 px-6 h-[calc(env(safe-area-inset-top)+64px)] pt-[env(safe-area-inset-top)] flex items-center justify-center"
      >
        <button 
          onClick={toggleBalanceVisibility}
          className="flex flex-col items-center text-center active:scale-95 transition-transform"
        >
          <h2 className="text-xl font-[1000] tracking-tighter tabular-nums text-white">
            {isHeaderBalanceHidden ? '••••••' : Math.round(totalSaved).toLocaleString()} <span className="text-[10px] text-neutral-400 ml-1">{currency}</span>
          </h2>
        </button>
      </motion.div>

      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[120] h-[env(safe-area-inset-top)] bg-[#070809] pointer-events-none" />

      <header className="relative h-[280px] w-full shrink-0 overflow-hidden px-6 pt-6">
        <div className="absolute top-[-15%] right-[-15%] w-[400px] h-[400px] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        
        <div className="relative z-10 flex flex-col h-full pt-[env(safe-area-inset-top)]">
          <motion.div 
            style={{ opacity: heroOpacity, scale: heroScale }}
            className="flex-1 flex flex-col items-center justify-center pb-14"
          >
            <div className="relative flex flex-col items-center">
              <div className="absolute inset-0 bg-primary/20 blur-[100px] rounded-full scale-150 pointer-events-none" />
              
              <button 
                onClick={toggleBalanceVisibility}
                className="relative z-10 flex flex-col items-center text-center active:scale-95 transition-transform cursor-pointer group"
              >
                <div className="mb-2 opacity-0 group-active:opacity-100 transition-opacity">
                  {isHeaderBalanceHidden ? <Eye size={16} className="text-neutral-500" /> : <EyeOff size={16} className="text-neutral-500" />}
                </div>
                <h1 className="text-white text-6xl sm:text-7xl font-[1000] tracking-tighter tabular-nums leading-none drop-shadow-2xl">
                  {isHeaderBalanceHidden ? '••••••' : Math.round(totalSaved).toLocaleString()}
                </h1>
                <span className="text-neutral-400 text-[10px] font-black uppercase tracking-[0.5em] mt-4">
                  {currency}
                </span>
              </button>
            </div>
          </motion.div>
        </div>
      </header>

      <main className="relative z-20 px-6 -mt-16 flex-1 bg-white rounded-t-[48px] text-neutral-900 shadow-[0_-20px_60px_rgba(0,0,0,0.5)] pb-safe hide-scrollbar overflow-visible">
        <div className="max-w-md mx-auto space-y-10 pt-10 pb-12">
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden bg-white rounded-[36px] p-6 border border-neutral-100 shadow-xl group"
          >
            <div className="absolute top-0 right-0 -mr-12 -mt-12 w-32 h-32 bg-primary/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <Logo size="sm" />
                <h3 className="text-3xl font-[1000] tracking-tighter text-neutral-900 leading-none">
                  {Math.round(globalProgress)}<span className="text-primary">%</span>
                </h3>
              </div>

              <div className="space-y-3">
                <div className="relative h-2.5 w-full bg-neutral-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${globalProgress}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-primary rounded-full"
                  />
                </div>
                <div className="flex justify-between items-center px-0.5">
                   <p className="text-[8px] font-black text-neutral-300 uppercase tracking-widest">Performance Globale</p>
                   <p className="text-[8px] font-bold text-neutral-400 uppercase tracking-widest">
                     Cible: {isValueHidden ? '••••••' : Math.round(totalTarget).toLocaleString()} {currency}
                   </p>
                </div>
              </div>
            </div>
          </motion.div>

          <nav className="px-2 flex justify-center">
            <div className="flex items-center gap-2 bg-neutral-50/50 rounded-[2.5rem] p-2 border border-neutral-100 shadow-sm">
              {[
                { id: 'projects', icon: LayoutGrid, action: () => router.push('/projects'), label: 'Coffre' },
                { id: 'stats', icon: PieChart, action: () => router.push('/stats'), label: 'Stats' },
                { id: 'history', icon: History, action: () => router.push('/history'), label: 'Historique' },
                { id: 'settings', icon: Settings, action: () => router.push('/settings'), label: 'Réglages' }
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={item.action}
                  className="group relative h-12 w-12 flex items-center justify-center rounded-full text-neutral-400 active:text-primary active:bg-white transition-all active:scale-90"
                  aria-label={item.label}
                >
                  <item.icon size={20} strokeWidth={2.5} />
                  <span className="absolute -bottom-6 text-[7px] font-black uppercase tracking-widest opacity-0 group-active:opacity-100 transition-opacity">
                    {item.label}
                  </span>
                </button>
              ))}
            </div>
          </nav>

          {recentTransactions.length > 0 && (
            <section className="space-y-6 pt-4">
              <div className="flex items-center justify-between px-2">
                <h2 className="text-[10px] font-black tracking-[0.2em] text-neutral-900 uppercase">
                  Activité Récente
                </h2>
                <button 
                  onClick={() => router.push('/history')}
                  className="text-[9px] font-black uppercase tracking-widest text-primary active:opacity-70"
                >
                  Archives
                </button>
              </div>
              <div className="space-y-3">
                {recentTransactions.map((t) => (
                  <motion.div 
                    key={t.id}
                    initial={{ opacity: 0, x: -10 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    onClick={() => router.push(`/goal/${t.goalId}`)}
                    className="group bg-white p-4 rounded-[24px] border border-neutral-100 flex items-center justify-between shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-10 w-10 rounded-2xl flex items-center justify-center",
                        t.amount > 0 ? "bg-emerald-50 text-emerald-500" : "bg-rose-50 text-rose-500"
                      )}>
                        {t.amount > 0 ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-[1000] text-neutral-900 uppercase tracking-tight truncate max-w-[140px]">
                          {t.goalName}
                        </p>
                        <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest">
                          {format(t.timestamp, 'dd MMM • HH:mm', { locale: fr })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className={cn(
                        "text-[15px] font-[1000] tabular-nums tracking-tighter leading-none",
                        t.amount > 0 ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {isValueHidden ? '••••••' : (t.amount > 0 ? '+' : '') + Math.round(t.amount).toLocaleString()}
                      </p>
                      <span className="text-[8px] font-black text-neutral-200 uppercase tracking-[0.2em]">{currency}</span>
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
