'use client';

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  Plus, 
  Target, 
  TrendingUp, 
  Settings,
  History,
  PieChart,
  ArrowUpRight,
  PlusCircle,
  ChevronRight,
  ArrowDownRight
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function DashboardPage() {
  const { goals, totalSaved, totalTarget, transactions, currency, addGoal, isLoaded } = useSavingsGoals();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll();

  // Animation constants for the sticky header
  const stickyHeaderOpacity = useTransform(scrollY, [280, 350], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [280, 350], [-20, 0]);
  
  // Animation for the main hero balance
  const heroOpacity = useTransform(scrollY, [0, 200], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 200], [1, 0.85]);

  useEffect(() => {
    const setMeta = (name: string, content: string, attr: 'name' | 'property' = 'name') => {
      let element = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, name);
        document.head.appendChild(element);
      }
      element.content = content;
    };

    setMeta('theme-color', '#070809');
    setMeta('apple-mobile-web-app-capable', 'yes');
    setMeta('apple-mobile-web-app-status-bar-style', 'black-translucent');
    setMeta('viewport', 'width=device-width, initial-scale=1, viewport-fit=cover');

    const previousBackground = document.body.style.backgroundColor;
    const previousOverscroll = document.documentElement.style.overscrollBehavior;
    document.body.style.backgroundColor = '#070809';
    document.documentElement.style.overscrollBehavior = 'none';

    return () => {
      document.body.style.backgroundColor = previousBackground;
      document.documentElement.style.overscrollBehavior = previousOverscroll;
    };
  }, []);

  if (!isLoaded) return null;

  const globalProgress = totalTarget > 0 ? Math.min(100, Math.max(0, (totalSaved / totalTarget) * 100)) : 0;
  const recentTransactions = transactions.slice(0, 5);

  return (
    <div ref={containerRef} className="relative min-h-dvh w-full bg-[#070809] font-sans flex flex-col text-white selection:bg-orange-500/30">
      
      {/* STICKY HEADER (Appears on scroll) */}
      <motion.div 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[110] bg-[#070809]/80 backdrop-blur-2xl border-b border-white/5 px-6 flex items-center justify-between"
        className="h-[calc(env(safe-area-inset-top)+64px)] pt-[env(safe-area-inset-top)] flex items-center justify-between"
      >
        <div className="flex flex-col">
          <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.3em]">Elite Balance</p>
          <h2 className="text-xl font-[1000] tracking-tighter tabular-nums">
            {totalSaved.toLocaleString()} <span className="text-[10px] opacity-40 ml-1">{currency}</span>
          </h2>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="rounded-full bg-white/5 h-10 w-10"
          onClick={() => router.push('/settings')}
        >
          <Settings size={18} />
        </Button>
      </motion.div>

      {/* Opaque status-bar backing */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[120] h-[env(safe-area-inset-top)] bg-[#070809] pointer-events-none" />

      {/* DEDICATED HERO HEADER */}
      <header className="relative h-[420px] w-full shrink-0 overflow-hidden px-6 pt-6">
        <div className="absolute top-[-15%] right-[-15%] w-[400px] h-[400px] bg-orange-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-blue-600/5 rounded-full blur-[100px]" />
        
        <div className="relative z-10 flex flex-col h-full pt-[env(safe-area-inset-top)]">
          <div className="flex items-center justify-end">
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-[20px] bg-white/5 hover:bg-white/10 text-white border border-white/5 backdrop-blur-xl h-11 w-11 shadow-2xl"
              onClick={() => router.push('/settings')}
            >
              <Settings size={20} />
            </Button>
          </div>

          <motion.div 
            style={{ opacity: heroOpacity, scale: heroScale }}
            className="flex-1 flex flex-col items-center justify-center -mt-8"
          >
            <div className="relative flex flex-col items-center">
              <div className="absolute inset-0 bg-orange-500/15 blur-[80px] rounded-full scale-150 pointer-events-none" />
              
              <div className="relative z-10 flex flex-col items-center">
                <h1 className="text-white text-7xl sm:text-8xl font-[1000] tracking-tighter tabular-nums leading-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]">
                  {totalSaved.toLocaleString()}
                </h1>
                <span className="text-orange-500 text-xs font-black uppercase tracking-[0.5em] mt-4 drop-shadow-lg opacity-80">
                  {currency}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="relative z-20 px-6 -mt-24 flex-1 pb-20 bg-white rounded-t-[48px] text-neutral-900 shadow-[0_-20px_50px_rgba(0,0,0,0.4)]">
        <div className="max-w-md mx-auto space-y-12 pt-10">
          
          {/* Global Score Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-neutral-50 rounded-[40px] p-8 border border-neutral-100/50 shadow-sm"
          >
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-5">
                <div className="h-14 w-14 rounded-[22px] bg-white shadow-sm flex items-center justify-center text-orange-500 border border-neutral-100">
                  <Target size={28} strokeWidth={2.5} />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-[1000] tracking-tight text-neutral-900">Score Global</h3>
                  <p className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">Performance Active</p>
                </div>
              </div>
              <p className="text-2xl font-[1000] text-orange-600 tabular-nums">{Math.round(globalProgress)}%</p>
            </div>

            <div className="space-y-5">
              <div className="relative h-3 w-full bg-neutral-200/50 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  whileInView={{ width: `${globalProgress}%` }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className="h-full bg-orange-500 rounded-full"
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400">
                <span>{totalSaved.toLocaleString()}</span>
                <span>{totalTarget.toLocaleString()}</span>
              </div>
            </div>
          </motion.div>

          {/* Icon Grid Actions */}
          <div className="grid grid-cols-4 gap-4 px-2">
            {[
              { id: 'add', icon: Plus, label: 'Ajouter', action: () => {} },
              { id: 'stats', icon: PieChart, label: 'Stats', action: () => router.push('/stats') },
              { id: 'history', icon: History, label: 'Flux', action: () => router.push('/history') },
              { id: 'elite', icon: TrendingUp, label: 'Elite', action: () => {} }
            ].map((item) => (
              <div key={item.id} className="flex flex-col items-center gap-3">
                {item.id === 'add' ? (
                  <AddGoalDialog onAddGoal={addGoal} />
                ) : (
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={item.action}
                    className="h-16 w-16 rounded-[24px] bg-white border border-neutral-100 shadow-sm flex items-center justify-center text-neutral-900 active:bg-neutral-50 transition-colors"
                  >
                    <item.icon size={24} />
                  </motion.button>
                )}
                <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Current Projects Section */}
          <section className="space-y-6">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-900">Projets Actuels</h2>
              <button className="text-[9px] font-black text-orange-500 uppercase tracking-widest">Tout voir</button>
            </div>

            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {goals.length === 0 ? (
                  <div className="py-16 text-center rounded-[40px] border-2 border-dashed border-neutral-100 bg-white">
                     <PlusCircle className="mx-auto h-10 w-10 text-neutral-100 mb-4" />
                     <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">Aucun projet actif</p>
                  </div>
                ) : (
                  goals.map((goal) => {
                    const progress = goal.targetAmount > 0 ? Math.min(100, Math.max(0, (goal.currentAmount / goal.targetAmount) * 100)) : 0;
                    return (
                      <motion.div
                        key={goal.id}
                        layout
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => router.push(`/goal/${goal.id}`)}
                        className="p-6 bg-white border border-neutral-100 rounded-[32px] flex items-center justify-between active:scale-[0.98] transition-all shadow-sm"
                      >
                        <div className="flex items-center gap-5">
                          <div className="h-12 w-12 rounded-[20px] bg-neutral-50 flex items-center justify-center text-neutral-400">
                            <Target size={22} />
                          </div>
                          <div className="space-y-0.5">
                            <h3 className="text-sm font-black text-neutral-900 tracking-tight">{goal.name}</h3>
                            <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">{goal.category}</p>
                          </div>
                        </div>
                        <div className="text-right flex items-center gap-4">
                          <div className="space-y-0.5">
                            <p className="text-base font-[1000] text-neutral-900 tabular-nums tracking-tighter">
                              {goal.currentAmount.toLocaleString()}
                            </p>
                            <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">{Math.round(progress)}%</p>
                          </div>
                          <ChevronRight size={16} className="text-neutral-200" />
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Cash Flow Section */}
          {recentTransactions.length > 0 && (
            <section className="space-y-8 pt-4">
              <h2 className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-900 px-2">Flux de Caisse</h2>
              <div className="space-y-2">
                {recentTransactions.map((t) => (
                  <div key={t.id} className="relative pl-8 pb-8 last:pb-0">
                    <div className="absolute left-[10px] top-2 bottom-0 w-[2px] bg-neutral-100 last:hidden" />
                    <div className={cn(
                      "absolute left-0 top-1.5 h-6 w-6 rounded-full border-[4px] border-white shadow-sm z-10",
                      t.amount > 0 ? "bg-emerald-500" : "bg-rose-500"
                    )} />

                    <div className="bg-white p-5 rounded-[28px] border border-neutral-100 flex items-center justify-between shadow-sm">
                      <div className="space-y-1">
                        <p className="text-[11px] font-black text-neutral-900 uppercase tracking-tight">
                          {t.amount > 0 ? 'Versement' : 'Retrait'}
                          <span className="mx-2 text-neutral-200">•</span>
                          <span className="text-neutral-400">{t.goalName}</span>
                        </p>
                        <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">
                          {format(t.timestamp, 'dd MMM • HH:mm', { locale: fr })}
                        </p>
                      </div>
                      <div className={cn(
                        "flex items-center gap-2 text-sm font-[1000] tabular-nums tracking-tighter",
                        t.amount > 0 ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {t.amount > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                        {Math.abs(t.amount).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Bottom safe area protection */}
      <div aria-hidden="true" className="h-[env(safe-area-inset-bottom)] min-h-[env(safe-area-inset-bottom)] w-full shrink-0 bg-white" />
    </div>
  );
}
