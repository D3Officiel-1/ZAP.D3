'use client';

import React, { useLayoutEffect, useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  History,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowRight,
  Eye,
  EyeOff
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { NavigationDock } from '@/components/NavigationDock';

export default function DashboardPage() {
  const { activeGoalsSaved, transactions, currency, isLoaded } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  // Détection du scroll pour l'en-tête dynamique
  const { scrollY } = useScroll({
    container: containerRef,
  });

  // Animation de l'en-tête collant (apparaît dès qu'on dépasse le solde du haut)
  const stickyHeaderOpacity = useTransform(scrollY, [80, 140], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [80, 140], [-20, 0]);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const togglePrivacy = () => {
    const newState = !isPrivacyActive;
    setIsPrivacyActive(newState);
    localStorage.setItem('app-privacy-mode', String(newState));
  };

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

  const recentTransactions = useMemo(() => {
    if (!isLoaded) return [];
    return transactions.slice(0, 8);
  }, [transactions, isLoaded]);

  return (
    <div 
      ref={containerRef}
      className="relative h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 overflow-y-auto ios-scroll"
    >
      {/* STICKY HEADER (Apparaît au scroll - Bleu Elite Opaque) */}
      <motion.header 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[100] bg-primary h-16 flex items-center justify-between px-6 pointer-events-auto shadow-lg"
      >
        <div className="flex flex-col">
          <p className="text-[9px] font-black text-white/50 uppercase tracking-widest">Solde Global</p>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-[1000] tracking-tighter tabular-nums text-white">
              {isLoaded ? (isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()) : '---'}
            </span>
            <span className="text-[10px] font-black text-white/30 uppercase">{currency}</span>
          </div>
        </div>
        
        <button 
          onClick={togglePrivacy}
          className="h-10 w-10 flex items-center justify-center rounded-2xl bg-white/10 text-white active:scale-90 transition-all border border-white/10"
        >
          {isPrivacyActive ? <Eye size={18} /> : <EyeOff size={18} />}
        </button>
      </motion.header>
      
      {/* HERO SECTION (BLUE) - IMMERSIF */}
      <header className="bg-primary pt-[calc(env(safe-area-inset-top)+5rem)] pb-10 px-6 rounded-b-[40px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0">
        <div className="absolute top-[-20%] right-[-10%] w-[280px] h-[280px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-1">
          <button 
            onClick={togglePrivacy}
            className="group outline-none active:scale-95 transition-transform"
          >
            <h1 className="text-white text-4xl font-[1000] tracking-tighter tabular-nums flex items-center gap-1.5">
              {isLoaded ? (isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()) : '---'}
              <span className="text-xl opacity-40 group-active:opacity-100 transition-opacity">{currency}</span>
            </h1>
            <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em] mt-1">Capital Total</p>
          </button>
        </div>

        {/* QUICK ACTIONS BAR */}
        <div className="mt-8 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[28px] p-1.5 flex items-center justify-between">
          <button 
            onClick={() => router.push('/deposit')}
            className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform"
          >
            <div className="h-11 w-11 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10 shadow-lg">
              <ArrowUpRight size={20} />
            </div>
            <span className="text-white text-[9px] font-black uppercase tracking-widest">Verser</span>
          </button>

          <button 
            onClick={() => router.push('/withdraw')}
            className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform"
          >
            <div className="h-11 w-11 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10 shadow-lg">
              <ArrowDownRight size={20} />
            </div>
            <span className="text-white text-[9px] font-black uppercase tracking-widest">Retirer</span>
          </button>

          <button 
            onClick={() => router.push('/transfer')}
            className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform"
          >
            <div className="h-11 w-11 rounded-full bg-accent flex items-center justify-center text-neutral-900 shadow-xl shadow-accent/30">
              <ArrowLeftRight size={20} strokeWidth={2.5} />
            </div>
            <span className="text-white text-[9px] font-black uppercase tracking-widest">Transfert</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="px-5 mt-8 relative z-20 space-y-8 pb-32">
        
        {/* TRANSACTIONS SECTION */}
        <section className="space-y-5">
          <div className="flex items-center justify-between px-1">
            <div className="space-y-0.5">
              <h2 className="text-lg font-bold text-neutral-900">Historique</h2>
              <p className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">Activité récente</p>
            </div>
            
            <button 
              onClick={() => router.push('/history')}
              className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-primary bg-primary/5 px-4 py-2 rounded-full active:scale-95 transition-all"
            >
              Voir tout <ArrowRight size={14} strokeWidth={2.5} />
            </button>
          </div>

          <div className="space-y-3">
            {!isLoaded ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="bg-white p-4 rounded-[24px] border border-neutral-100 shadow-sm animate-pulse h-[72px]" />
              ))
            ) : recentTransactions.length > 0 ? (
              <AnimatePresence mode="popLayout">
                {recentTransactions.map((t) => (
                  <motion.div 
                    key={t.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => router.push(`/goal/${t.goalId}`)}
                    className="bg-white p-4 rounded-[24px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.97] transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-11 w-11 rounded-[16px] flex items-center justify-center text-[15px] font-black uppercase shrink-0 shadow-inner",
                        t.amount > 0 ? "bg-blue-50 text-primary" : "bg-neutral-50 text-neutral-300"
                      )}>
                        {t.goalName.charAt(0)}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[14px] font-black tracking-tight text-neutral-900 truncate max-w-[140px]">
                          {t.goalName}
                        </p>
                        <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">
                          {t.amount > 0 ? 'Dépôt' : 'Retrait'} • {format(t.timestamp, 'dd MMM', { locale: fr })}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className={cn(
                        "text-[16px] font-[1000] tabular-nums tracking-tighter leading-none",
                        t.amount > 0 ? "text-emerald-500" : "text-neutral-900"
                      )}>
                        {isPrivacyActive ? '••••' : (t.amount > 0 ? '+' : '') + Math.round(t.amount).toLocaleString()}
                      </p>
                      <p className="text-[8px] font-black text-neutral-200 uppercase tracking-[0.2em] mt-1">
                        {currency}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            ) : (
              <div className="py-20 text-center flex flex-col items-center gap-4 bg-white rounded-[32px] border border-dashed border-neutral-100">
                <div className="h-16 w-16 rounded-[24px] bg-neutral-50 flex items-center justify-center text-neutral-200">
                  <History size={32} />
                </div>
                <p className="text-[11px] font-black text-neutral-200 uppercase tracking-[0.3em]">Aucun mouvement</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* BOTTOM NAVIGATION BAR */}
      <NavigationDock />
    </div>
  );
}
