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
  ScanLine,
  ChevronRight,
  ArrowDownRight
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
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
    <div className="min-h-dvh bg-neutral-50 selection:bg-blue-500/30 font-sans">
      {/* Dynamic Header with Animated Orbs */}
      <header className="relative h-[420px] w-full bg-[#1a1c1e] overflow-hidden px-6 pt-12">
        {/* Animated Background Elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[400px] h-[400px] bg-blue-600/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[300px] h-[300px] bg-orange-500/10 rounded-full blur-[100px]" />
        
        <div className="relative z-10 flex flex-col h-full">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em]">Elite Ledger</p>
              <h2 className="text-white/40 text-xs font-medium">Tableau de bord</h2>
            </div>
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-2xl bg-white/5 hover:bg-white/10 text-white border border-white/5 backdrop-blur-xl"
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
              <h1 className="text-white text-7xl font-[1000] tracking-tighter tabular-nums drop-shadow-2xl">
                {totalSaved.toLocaleString()}
              </h1>
              <span className="text-white/20 text-xl font-black uppercase tracking-widest">{currency}</span>
            </motion.div>
            <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.3em] mt-3">Capital Total Sécurisé</p>
          </div>
        </div>
      </header>

      {/* Main Container with Floating Card */}
      <main className="relative z-20 px-6 -mt-32 pb-32 max-w-2xl mx-auto">
        
        {/* Global Performance Glass Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[40px] p-8 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] border border-neutral-100 mb-10"
        >
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                <Target size={28} strokeWidth={1.5} />
              </div>
              <div className="space-y-0.5">
                <h3 className="text-base font-[1000] tracking-tight text-neutral-900">Progression Globale</h3>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Score d'Épargne</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-2xl font-[1000] text-blue-600 tabular-nums">{Math.round(globalProgress)}%</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="relative h-3 w-full bg-neutral-50 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${globalProgress}%` }}
                className="h-full bg-gradient-to-r from-blue-600 to-blue-400 rounded-full"
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            </div>
            <div className="flex justify-between items-center px-1">
              <div className="flex flex-col">
                <span className="text-[8px] font-black text-neutral-300 uppercase tracking-widest">Objectif Final</span>
                <span className="text-xs font-bold text-neutral-600">{totalTarget.toLocaleString()} {currency}</span>
              </div>
              <div className="h-8 w-px bg-neutral-100" />
              <div className="flex flex-col items-end">
                <span className="text-[8px] font-black text-neutral-300 uppercase tracking-widest">Reste à épargner</span>
                <span className="text-xs font-bold text-orange-500">{(totalTarget - totalSaved).toLocaleString()} {currency}</span>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Actions Grid */}
        <div className="grid grid-cols-4 gap-4 mb-12">
          {[
            { id: 'add', icon: Plus, label: 'Projet', color: 'bg-orange-500 text-white shadow-orange-500/20', action: () => {} },
            { id: 'stats', icon: PieChart, label: 'Analyses', color: 'bg-white text-neutral-900 border border-neutral-100 shadow-sm', action: () => router.push('/stats') },
            { id: 'history', icon: History, label: 'Archives', color: 'bg-white text-neutral-900 border border-neutral-100 shadow-sm', action: () => router.push('/history') },
            { id: 'elite', icon: TrendingUp, label: 'Elite', color: 'bg-white text-neutral-900 border border-neutral-100 shadow-sm', action: () => {} }
          ].map((item) => (
            <div key={item.id} className="flex flex-col items-center gap-3">
              {item.id === 'add' ? (
                <AddGoalDialog onAddGoal={addGoal} />
              ) : (
                <motion.button 
                  whileTap={{ scale: 0.9 }}
                  onClick={item.action}
                  className={cn("h-16 w-16 rounded-[24px] flex items-center justify-center transition-all shadow-xl", item.color)}
                >
                  <item.icon size={22} />
                </motion.button>
              )}
              <span className="text-[9px] font-black text-neutral-400 uppercase tracking-[0.2em]">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Active Projects Section */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-3">
              <div className="h-1 w-6 bg-blue-600 rounded-full" />
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-900">Projets Actifs</h2>
            </div>
            <Button variant="ghost" className="h-auto p-0 text-[9px] font-black text-blue-500 uppercase tracking-widest">Gérer tout</Button>
          </div>

          <div className="grid gap-4">
            <AnimatePresence mode="popLayout">
              {goals.length === 0 ? (
                <div className="py-16 text-center rounded-[40px] border-2 border-dashed border-neutral-200 bg-white">
                   <PlusCircle className="mx-auto h-10 w-10 text-neutral-100 mb-4" />
                   <p className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.2em]">Commencez votre premier projet</p>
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
                      className="group p-6 bg-white border border-neutral-100 rounded-[32px] flex items-center justify-between hover:shadow-2xl hover:shadow-neutral-200/50 hover:border-blue-100 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <div className="flex items-center gap-5">
                        <div className="h-14 w-14 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-500">
                          <Target size={24} />
                        </div>
                        <div className="space-y-1">
                          <h3 className="text-base font-bold text-neutral-900 tracking-tight">{goal.name}</h3>
                          <div className="flex items-center gap-3">
                             <div className="h-1.5 w-16 bg-neutral-100 rounded-full overflow-hidden">
                               <div className="h-full bg-blue-600" style={{ width: `${Math.min(100, progress)}%` }} />
                             </div>
                             <span className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">{goal.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-4">
                        <div className="space-y-0.5">
                          <p className="text-base font-[1000] text-neutral-900 tabular-nums">
                            {goal.currentAmount.toLocaleString()}
                            <span className="text-[10px] font-black text-neutral-300 ml-1 uppercase">{currency.slice(0, 1)}</span>
                          </p>
                          <p className="text-[9px] font-bold text-emerald-500 uppercase tracking-widest">{Math.round(progress)}%</p>
                        </div>
                        <ChevronRight size={16} className="text-neutral-200 group-hover:text-blue-600 transition-colors" />
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Recent Timeline */}
        {recentTransactions.length > 0 && (
          <section className="mt-16 space-y-8">
            <div className="flex items-center gap-3">
              <div className="h-1 w-6 bg-orange-500 rounded-full" />
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-900">Chronologie</h2>
            </div>
            
            <div className="space-y-1">
              {recentTransactions.map((t) => (
                <div key={t.id} className="relative pl-8 pb-8 group last:pb-0">
                  {/* Timeline Line */}
                  <div className="absolute left-[11px] top-2 bottom-0 w-[2px] bg-neutral-100 group-last:hidden" />
                  
                  {/* Timeline Dot */}
                  <div className={cn(
                    "absolute left-0 top-1.5 h-6 w-6 rounded-full border-4 border-white shadow-sm z-10",
                    t.amount > 0 ? "bg-emerald-500" : "bg-rose-500"
                  )} />

                  <div className="bg-white p-5 rounded-[28px] border border-neutral-100 shadow-sm flex items-center justify-between group-hover:border-neutral-200 transition-all">
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold text-neutral-900">
                        {t.amount > 0 ? 'Versement' : 'Retrait'}
                        <span className="mx-2 text-neutral-200">•</span>
                        <span className="text-neutral-400 font-medium">{t.goalName}</span>
                      </p>
                      <p className="text-[9px] font-medium text-neutral-300 uppercase tracking-wider">
                        {format(t.timestamp, 'dd MMM • HH:mm', { locale: fr })}
                      </p>
                    </div>
                    <div className={cn(
                      "flex items-center gap-2 text-sm font-[1000] tabular-nums",
                      t.amount > 0 ? "text-emerald-500" : "text-rose-500"
                    )}>
                      {t.amount > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                      {t.amount.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Modern Floating Navigation Dock */}
      <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 h-18 bg-[#1a1c1e] rounded-[32px] shadow-[0_24px_48px_-12px_rgba(0,0,0,0.5)] flex items-center gap-2 p-2 z-[100] border border-white/5 backdrop-blur-2xl">
         {[
           { icon: Wallet, path: '/', label: 'Coffre' },
           { icon: PieChart, path: '/stats', label: 'Stats' },
           { icon: History, path: '/history', label: 'Historique' },
           { icon: Settings, path: '/settings', label: 'Réglages' }
         ].map((item, idx) => {
           const isActive = item.path === '/'; // Simplifié pour l'exemple
           return (
             <motion.button 
               key={idx}
               whileTap={{ scale: 0.9 }}
               onClick={() => router.push(item.path)}
               className={cn(
                 "flex flex-col items-center justify-center gap-1 min-w-[72px] h-14 rounded-2xl transition-all",
                 isActive ? "bg-white text-blue-900" : "text-neutral-500 hover:text-white/60"
               )}
             >
               <item.icon size={20} />
               {isActive && <span className="text-[8px] font-black uppercase tracking-widest">{item.label}</span>}
             </motion.button>
           );
         })}
      </nav>
    </div>
  );
}
