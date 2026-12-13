
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Target, 
  TrendingUp, 
  Wallet, 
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

  if (!isLoaded) return null;

  const globalProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;
  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="min-h-dvh bg-neutral-50 selection:bg-orange-500/30 font-sans flex flex-col">
      {/* Header section with safe area top padding */}
      <header className="relative h-[380px] w-full bg-[#1a1c1e] overflow-hidden px-6 pt-[calc(env(safe-area-inset-top)+1.5rem)] flex-shrink-0">
        {/* Animated Background Elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-orange-500/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[250px] h-[250px] bg-blue-500/10 rounded-full blur-[80px]" />
        
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-[10px] font-black text-orange-500 uppercase tracking-[0.4em]">Elite Ledger</p>
              <h2 className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Patrimoine</h2>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-2xl bg-white/5 hover:bg-white/10 text-white border border-white/5 backdrop-blur-xl h-10 w-10"
              onClick={() => router.push('/settings')}
            >
              <Settings size={18} />
            </Button>
          </div>

          <div className="mt-12 flex flex-col items-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-baseline gap-2"
            >
              <h1 className="text-white text-6xl font-[1000] tracking-tighter tabular-nums drop-shadow-2xl">
                {totalSaved.toLocaleString()}
              </h1>
              <span className="text-white/20 text-lg font-black uppercase tracking-widest">{currency}</span>
            </motion.div>
            <p className="text-white/30 text-[8px] font-black uppercase tracking-[0.4em] mt-3">Capital Sécurisé</p>
          </div>
        </div>
      </header>

      {/* Main Content with overscroll prevention for a more native feel */}
      <main className="relative z-20 px-6 -mt-24 flex-1 pb-32">
        <div className="max-w-md mx-auto space-y-10">
          {/* Progression Global Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-[32px] p-7 shadow-[0_20px_40px_-12px_rgba(0,0,0,0.08)] border border-neutral-100"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-2xl bg-orange-50 flex items-center justify-center text-orange-500">
                  <Target size={24} strokeWidth={2} />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-sm font-[1000] tracking-tight text-neutral-900">Score Global</h3>
                  <p className="text-[8px] font-black text-neutral-300 uppercase tracking-widest">Objectif Final</p>
                </div>
              </div>
              <p className="text-xl font-[1000] text-orange-600 tabular-nums">{Math.round(globalProgress)}%</p>
            </div>

            <div className="space-y-4">
              <div className="relative h-2 w-full bg-neutral-50 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${globalProgress}%` }}
                  className="h-full bg-orange-500 rounded-full"
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                <span>{totalSaved.toLocaleString()}</span>
                <span>{totalTarget.toLocaleString()}</span>
              </div>
            </div>
          </motion.div>

          {/* Quick Actions Grid */}
          <div className="grid grid-cols-4 gap-4 px-2">
            {[
              { id: 'add', icon: Plus, label: 'Ajouter', action: () => {} },
              { id: 'stats', icon: PieChart, label: 'Stats', action: () => router.push('/stats') },
              { id: 'history', icon: History, label: 'Flux', action: () => router.push('/history') },
              { id: 'elite', icon: TrendingUp, label: 'Elite', action: () => {} }
            ].map((item) => (
              <div key={item.id} className="flex flex-col items-center gap-2.5">
                {item.id === 'add' ? (
                  <AddGoalDialog onAddGoal={addGoal} />
                ) : (
                  <motion.button 
                    whileTap={{ scale: 0.9 }}
                    onClick={item.action}
                    className="h-14 w-14 rounded-[20px] bg-white border border-neutral-100 shadow-sm flex items-center justify-center text-neutral-900 active:bg-neutral-50 transition-colors"
                  >
                    <item.icon size={20} />
                  </motion.button>
                )}
                <span className="text-[8px] font-black text-neutral-400 uppercase tracking-widest">{item.label}</span>
              </div>
            ))}
          </div>

          {/* Active Projects */}
          <section className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h2 className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-900">Projets Actuels</h2>
              <button className="text-[8px] font-black text-orange-500 uppercase tracking-widest">Tout voir</button>
            </div>

            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {goals.length === 0 ? (
                  <div className="py-12 text-center rounded-[32px] border-2 border-dashed border-neutral-100 bg-white">
                     <PlusCircle className="mx-auto h-8 w-8 text-neutral-100 mb-3" />
                     <p className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">Aucun projet actif</p>
                  </div>
                ) : (
                  goals.map((goal) => {
                    const progress = (goal.currentAmount / goal.targetAmount) * 100;
                    return (
                      <motion.div
                        key={goal.id}
                        layout
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        onClick={() => router.push(`/goal/${goal.id}`)}
                        className="p-5 bg-white border border-neutral-100 rounded-[28px] flex items-center justify-between active:scale-[0.98] transition-all"
                      >
                        <div className="flex items-center gap-4">
                          <div className="h-11 w-11 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-400">
                            <Target size={20} />
                          </div>
                          <div className="space-y-0.5">
                            <h3 className="text-sm font-bold text-neutral-900">{goal.name}</h3>
                            <p className="text-[8px] font-black text-neutral-300 uppercase tracking-widest">{goal.category}</p>
                          </div>
                        </div>
                        <div className="text-right flex items-center gap-3">
                          <div className="space-y-0.5">
                            <p className="text-sm font-[1000] text-neutral-900 tabular-nums">
                              {goal.currentAmount.toLocaleString()}
                            </p>
                            <p className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest">{Math.round(progress)}%</p>
                          </div>
                          <ChevronRight size={14} className="text-neutral-200" />
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </AnimatePresence>
            </div>
          </section>

          {/* Activity Timeline */}
          {recentTransactions.length > 0 && (
            <section className="space-y-6 pt-4">
              <h2 className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-900 px-2">Activités</h2>
              <div className="space-y-1">
                {recentTransactions.map((t) => (
                  <div key={t.id} className="relative pl-7 pb-6 last:pb-0">
                    <div className="absolute left-[9px] top-2 bottom-0 w-[1.5px] bg-neutral-100 last:hidden" />
                    <div className={cn(
                      "absolute left-0 top-1.5 h-5 w-5 rounded-full border-[3px] border-white shadow-sm z-10",
                      t.amount > 0 ? "bg-emerald-500" : "bg-rose-500"
                    )} />

                    <div className="bg-white p-4 rounded-[24px] border border-neutral-100 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <p className="text-[10px] font-bold text-neutral-900">
                          {t.amount > 0 ? 'Versement' : 'Retrait'}
                          <span className="mx-1.5 text-neutral-200">•</span>
                          <span className="text-neutral-400 font-medium">{t.goalName}</span>
                        </p>
                        <p className="text-[8px] font-medium text-neutral-300 uppercase tracking-widest">
                          {format(t.timestamp, 'dd MMM • HH:mm', { locale: fr })}
                        </p>
                      </div>
                      <div className={cn(
                        "flex items-center gap-1.5 text-xs font-[1000] tabular-nums",
                        t.amount > 0 ? "text-emerald-500" : "text-rose-500"
                      )}>
                        {t.amount > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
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

      {/* Floating Navigation Dock with Safe Area Bottom */}
      <nav className="fixed bottom-6 left-6 right-6 h-16 bg-[#1a1c1e]/90 backdrop-blur-2xl rounded-[24px] shadow-2xl flex items-center justify-around px-2 z-[100] border border-white/5">
         {[
           { icon: Wallet, path: '/', label: 'Coffre' },
           { icon: PieChart, path: '/stats', label: 'Stats' },
           { icon: History, path: '/history', label: 'Flux' },
           { icon: Settings, path: '/settings', label: 'Réglages' }
         ].map((item, idx) => {
           const isActive = item.path === '/'; 
           return (
             <motion.button 
               key={idx}
               whileTap={{ scale: 0.9 }}
               onClick={() => router.push(item.path)}
               className={cn(
                 "flex flex-col items-center justify-center gap-1 h-12 w-12 rounded-xl transition-all",
                 isActive ? "bg-orange-500 text-white" : "text-neutral-500"
               )}
             >
               <item.icon size={20} />
             </motion.button>
           );
         })}
      </nav>
      {/* Bottom padding for safe area beyond the fixed nav if necessary */}
      <div className="h-[env(safe-area-inset-bottom)] bg-neutral-50" />
    </div>
  );
}
