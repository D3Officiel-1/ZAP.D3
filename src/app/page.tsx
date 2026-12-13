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

  // Animation for the sticky header
  const stickyHeaderOpacity = useTransform(scrollY, [180, 250], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [180, 250], [-20, 0]);
  
  // Animation for the hero section
  const heroOpacity = useTransform(scrollY, [0, 150], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 150], [1, 0.9]);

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
    <div ref={containerRef} className="relative min-h-dvh w-full bg-[#070809] font-sans flex flex-col text-white selection:bg-orange-500/30 hide-scrollbar overflow-y-auto">
      
      {/* STICKY HEADER - PURE BLACK */}
      <motion.div 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[110] bg-[#070809] border-b border-white/5 px-6 h-[calc(env(safe-area-inset-top)+64px)] pt-[env(safe-area-inset-top)] flex items-center justify-center"
      >
        <div className="flex flex-col items-center text-center">
          <h2 className="text-xl font-[1000] tracking-tighter tabular-nums text-white">
            {totalSaved.toLocaleString()} <span className="text-[10px] text-neutral-400 ml-1">{currency}</span>
          </h2>
        </div>
      </motion.div>

      {/* Opaque status-bar backing */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[120] h-[env(safe-area-inset-top)] bg-[#070809] pointer-events-none" />

      {/* COMPACT HERO HEADER */}
      <header className="relative h-[320px] w-full shrink-0 overflow-hidden px-6 pt-6">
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
            className="flex-1 flex flex-col items-center justify-center -mt-6"
          >
            <div className="relative flex flex-col items-center">
              <div className="absolute inset-0 bg-orange-500/15 blur-[80px] rounded-full scale-150 pointer-events-none" />
              
              <div className="relative z-10 flex flex-col items-center text-center">
                <h1 className="text-white text-6xl sm:text-7xl font-[1000] tracking-tighter tabular-nums leading-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]">
                  {totalSaved.toLocaleString()}
                </h1>
                <span className="text-neutral-400 text-[10px] font-black uppercase tracking-[0.5em] mt-4 drop-shadow-lg">
                  {currency}
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </header>

      {/* MAIN CONTENT AREA */}
      <main className="relative z-20 px-6 -mt-16 flex-1 bg-white rounded-t-[48px] text-neutral-900 shadow-[0_-20px_50px_rgba(0,0,0,0.4)] pb-[calc(2rem+env(safe-area-inset-bottom))] hide-scrollbar">
        <div className="max-w-md mx-auto space-y-12 pt-10">
          
          {/* Radical Global Score Card - Reinvented for Premium Feel */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative overflow-hidden bg-white rounded-[42px] p-8 border border-neutral-100 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.08)] group"
          >
            {/* Decorative background element */}
            <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-orange-500/5 rounded-full blur-3xl group-hover:bg-orange-500/10 transition-colors pointer-events-none" />

            <div className="relative z-10 flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.3em]">Score de l'Elite</p>
                  <h3 className="text-4xl font-[1000] tracking-tighter text-neutral-900">
                    {Math.round(globalProgress)}<span className="text-orange-500">%</span>
                  </h3>
                </div>
                <div className="h-14 w-14 rounded-3xl bg-neutral-50 border border-neutral-100 flex items-center justify-center text-orange-500 shadow-inner">
                  <Target size={28} strokeWidth={2.5} />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-3xl bg-neutral-50/50 border border-neutral-100/50">
                   <p className="text-[8px] font-black text-neutral-400 uppercase tracking-widest mb-1">Total Epargné</p>
                   <p className="text-lg font-[1000] tracking-tight text-neutral-900 tabular-nums">
                     {totalSaved.toLocaleString()} <span className="text-[8px] opacity-30">{currency}</span>
                   </p>
                </div>
                <div className="p-4 rounded-3xl bg-neutral-50/50 border border-neutral-100/50">
                   <p className="text-[8px] font-black text-neutral-400 uppercase tracking-widest mb-1">Objectif Final</p>
                   <p className="text-lg font-[1000] tracking-tight text-neutral-900 tabular-nums">
                     {totalTarget.toLocaleString()} <span className="text-[8px] opacity-30">{currency}</span>
                   </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="relative h-2 w-full bg-neutral-100 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: `${globalProgress}%` }}
                    transition={{ duration: 2, ease: [0.34, 1.56, 0.64, 1] }}
                    className="h-full bg-orange-500 rounded-full relative"
                  >
                    <div className="absolute top-0 bottom-0 right-0 w-8 bg-white/20 blur-md" />
                  </motion.div>
                </div>
                <div className="flex justify-between items-center">
                   <div className="flex items-center gap-1.5">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
                      <span className="text-[8px] font-black text-neutral-400 uppercase tracking-widest">Calcul en temps réel</span>
                   </div>
                   <p className="text-[8px] font-black text-orange-500 uppercase tracking-widest">Performance</p>
                </div>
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
    </div>
  );
}
