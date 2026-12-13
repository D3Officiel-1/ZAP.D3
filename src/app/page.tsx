'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

  // Configure the browser/PWA chrome on iOS. The status-bar area must be
  // painted by the app itself rather than showing Safari's translucent layer.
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
    <div className="relative min-h-[100svh] min-h-dvh w-full overflow-x-hidden bg-[#070809] selection:bg-orange-500/30 font-sans flex flex-col text-white" style={{ paddingTop: "env(safe-area-inset-top)" }}>
      {/* Opaque native status-bar backing: no transparency or blur. */}
      <div aria-hidden="true" className="fixed inset-x-0 top-0 z-[100] h-[env(safe-area-inset-top)] bg-[#070809] pointer-events-none" />

      {/* DEDICATED HEADER LAYOUT (DARK SECTION) */}
      <header className="relative h-[420px] w-full shrink-0 overflow-hidden px-6 pt-6">
        {/* Ambient Glows */}
        <div className="absolute top-[-15%] right-[-15%] w-[400px] h-[400px] bg-orange-600/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[300px] h-[300px] bg-blue-600/5 rounded-full blur-[100px]" />
        
        <div className="relative z-10 flex flex-col h-full">
          {/* Top Actions */}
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

          {/* PERFECTLY CENTERED BALANCE AREA */}
          <div className="flex-1 flex flex-col items-center justify-center -mt-8">
            <div className="relative flex flex-col items-center">
              {/* Radial background behind balance */}
              <div className="absolute inset-0 bg-orange-500/15 blur-[80px] rounded-full scale-150 pointer-events-none" />
              
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 flex flex-col items-center"
              >
                <h1 className="text-white text-7xl sm:text-8xl font-[1000] tracking-tighter tabular-nums leading-none drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)]">
                  {totalSaved.toLocaleString()}
                </h1>
                <span className="text-orange-500 text-xs font-black uppercase tracking-[0.5em] mt-4 drop-shadow-lg opacity-80">
                  {currency}
                </span>
              </motion.div>
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT AREA (WHITE SECTION) */}
      <main className="relative z-20 px-6 -mt-24 flex-1 pb-10 bg-white rounded-t-[48px] text-neutral-900 shadow-[0_-20px_50px_rgba(0,0,0,0.4)]">
        <div className="max-w-md mx-auto space-y-12 pt-10">
          
          {/* Global Score Card */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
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
                  animate={{ width: `${globalProgress}%` }}
                  className="h-full bg-orange-500 rounded-full"
                  transition={{ duration: 1.5, ease: "easeOut" }}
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
                    {/* Activity Line */}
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

      {/* Dedicated iPhone bottom safe area: white background behind the home indicator. */}
      <div aria-hidden="true" className="h-[env(safe-area-inset-bottom)] min-h-[env(safe-area-inset-bottom)] w-full shrink-0 bg-white" />
    </div>
  );
}
