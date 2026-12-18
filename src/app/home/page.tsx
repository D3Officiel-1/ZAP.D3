'use client';

import React, { useLayoutEffect, useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  History,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowRight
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
    // On ne garde que les transactions positives pour les transferts pour n'afficher qu'une seule ligne par mouvement
    const filtered = transactions.filter(t => !(t.type === 'transfer' && t.amount < 0));
    return filtered.slice(0, 20);
  }, [transactions, isLoaded]);

  return (
    <div 
      ref={containerRef}
      className="relative h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 overflow-y-auto ios-scroll"
    >
      {/* STICKY HEADER (Apparaît au scroll - Bleu Elite Opaque) */}
      <motion.header 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[100] bg-primary h-16 flex items-center justify-center px-6 pointer-events-auto shadow-lg"
      >
        <button 
          onClick={togglePrivacy}
          className="flex flex-col items-center outline-none active:opacity-70 transition-opacity"
        >
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-lg font-[1000] tracking-tighter tabular-nums text-white">
              {isLoaded ? (isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()) : '---'}
            </span>
            <span className="text-[10px] font-black text-white/30 uppercase">{currency}</span>
          </div>
        </button>
      </motion.header>
      
      {/* HERO SECTION (BLUE) - IMMERSIF (Hauteur réduite) */}
      <header className="bg-primary pt-[calc(env(safe-area-inset-top)+2.5rem)] pb-8 px-6 rounded-b-[40px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0">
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
          </button>
        </div>

        {/* QUICK ACTIONS BAR */}
        <div className="mt-6 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[28px] p-1.5 flex items-center justify-between">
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
              <h2 className="text-lg font-bold text-neutral-900">Activités</h2>
              <p className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">20 derniers mouvements</p>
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
                {recentTransactions.map((t) => {
                  const isPositive = t.amount > 0;
                  const isTransfer = t.type === 'transfer';
                  
                  return (
                    <motion.div 
                      key={t.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => router.push(`/goal/${t.goalId}`)}
                      className="bg-white p-4 rounded-[28px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.97] transition-all cursor-pointer group relative overflow-hidden"
                    >
                      {/* Left vertical indicator */}
                      <div className={cn(
                        "absolute left-0 top-5 bottom-5 w-1.5 rounded-r-full transition-colors",
                        isTransfer ? "bg-primary" : isPositive ? "bg-emerald-500" : "bg-rose-500"
                      )} />

                      <div className="flex items-center gap-4 ml-2">
                        <div className={cn(
                          "h-12 w-12 rounded-[20px] flex items-center justify-center shrink-0 shadow-inner transition-colors",
                          isTransfer ? "bg-blue-50 text-primary" : isPositive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                        )}>
                          {isTransfer ? <ArrowLeftRight size={22} strokeWidth={2.5} /> : isPositive ? <ArrowUpRight size={22} strokeWidth={2.5} /> : <ArrowDownRight size={22} strokeWidth={2.5} />}
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[14px] font-[1000] tracking-tight text-neutral-900 truncate max-w-[150px]">
                            {isTransfer && t.otherGoalName ? `${t.otherGoalName} ➔ ${t.goalName}` : t.goalName}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-md",
                              isTransfer ? "bg-primary/10 text-primary" : isPositive ? "bg-emerald-100/50 text-emerald-700" : "bg-rose-100/50 text-rose-700"
                            )}>
                              {isTransfer ? 'Transfert' : isPositive ? 'Dépôt' : 'Retrait'}
                            </span>
                            <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">
                              {format(t.timestamp, 'dd MMM', { locale: fr })}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className={cn(
                          "text-[18px] font-[1000] tabular-nums tracking-tighter leading-none",
                          isTransfer ? "text-neutral-900" : isPositive ? "text-emerald-500" : "text-rose-600"
                        )}>
                          {(isPositive && !isTransfer ? '+' : isTransfer ? '' : '-') + Math.abs(Math.round(t.amount)).toLocaleString()}
                        </p>
                        <p className="text-[8px] font-black text-neutral-200 uppercase tracking-[0.2em] mt-1">
                          {currency}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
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
