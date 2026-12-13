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
  ChevronRight,
  ArrowUpRight,
  PlusCircle,
  ScanLine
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
    <div className="min-h-dvh bg-[#47c1f8] selection:bg-white/30">
      {/* Wave-style Header */}
      <header className="px-6 pt-12 pb-32 flex flex-col gap-10 relative overflow-hidden">
        {/* Abstract Background Shapes */}
        <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-[-20%] w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between relative z-10">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-white/20 hover:bg-white/30 text-white border border-white/10"
            onClick={() => router.push('/settings')}
          >
            <Settings size={20} />
          </Button>
          
          <div className="bg-white/90 backdrop-blur-md px-4 py-1.5 rounded-full shadow-lg flex items-center gap-2 border border-white">
             <div className="h-6 w-6 rounded-full bg-blue-500 flex items-center justify-center text-white scale-90">
               <Wallet size={12} fill="currentColor" />
             </div>
             <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest">
               Portefeuille
             </span>
          </div>
        </div>

        <div className="text-center space-y-1 relative z-10">
          <p className="text-white/70 text-[10px] font-black uppercase tracking-[0.3em]">Solde Total</p>
          <div className="flex items-baseline justify-center gap-2">
            <h1 className="text-white text-6xl font-[1000] tracking-tighter drop-shadow-sm tabular-nums">
              {totalSaved.toLocaleString()}
            </h1>
            <span className="text-white/40 text-xl font-black uppercase tracking-widest">{currency}</span>
          </div>
          <p className="text-white/60 text-[9px] font-bold uppercase tracking-[0.2em] pt-2">D3 OBJECTIF ELITE</p>
        </div>
      </header>

      {/* Main Content Area (Rounded White Section) */}
      <main className="bg-white rounded-t-[40px] -mt-20 min-h-[60vh] relative z-20 shadow-[0_-20px_40px_rgba(0,0,0,0.05)] pb-32">
        {/* Floating QR/Global Card */}
        <div className="px-6 -translate-y-12">
          <div className="bg-white rounded-[32px] p-6 shadow-2xl shadow-blue-500/10 border border-neutral-100 flex flex-col items-center gap-6 group">
            <div className="relative h-48 w-48 bg-blue-50 rounded-[40px] flex items-center justify-center border-2 border-dashed border-blue-200 group-hover:bg-blue-100/50 transition-colors">
              <ScanLine size={80} className="text-blue-500/20" />
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="h-32 w-32 bg-white rounded-3xl shadow-sm border border-neutral-100 flex items-center justify-center">
                   <Target size={40} className="text-blue-500" strokeWidth={1.5} />
                 </div>
              </div>
              <div className="absolute bottom-4 text-[9px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
                Progression Globale
              </div>
            </div>

            <div className="w-full space-y-2">
              <div className="flex justify-between items-end px-1">
                <p className="text-[10px] font-black text-neutral-400 uppercase tracking-widest">Atteint</p>
                <p className="text-sm font-[1000] text-blue-600">{Math.round(globalProgress)}%</p>
              </div>
              <Progress value={globalProgress} className="h-2 bg-neutral-50" />
              <p className="text-center text-[9px] font-bold text-neutral-300 uppercase tracking-widest pt-1">
                Objectif: {totalTarget.toLocaleString()} {currency}
              </p>
            </div>
          </div>
        </div>

        {/* Action Grid */}
        <div className="px-6 grid grid-cols-4 gap-4 mb-10">
          {[
            { id: 'add', icon: Plus, label: 'Ajouter', color: 'bg-blue-50 text-blue-600', action: () => {} },
            { id: 'stats', icon: PieChart, label: 'Stats', color: 'bg-orange-50 text-orange-600', action: () => router.push('/stats') },
            { id: 'history', icon: History, label: 'Historique', color: 'bg-purple-50 text-purple-600', action: () => router.push('/history') },
            { id: 'more', icon: TrendingUp, label: 'Elite', color: 'bg-emerald-50 text-emerald-600', action: () => {} }
          ].map((item) => (
            <div key={item.id} className="flex flex-col items-center gap-2">
              {item.id === 'add' ? (
                <AddGoalDialog onAddGoal={addGoal} />
              ) : (
                <button 
                  onClick={item.action}
                  className={cn("h-14 w-14 rounded-full flex items-center justify-center transition-transform active:scale-90", item.color)}
                >
                  <item.icon size={20} />
                </button>
              )}
              <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Recent Activity / Projects List */}
        <section className="px-6 space-y-6">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Mes Projets Actifs</h2>
            <Button variant="ghost" className="h-auto p-0 text-[9px] font-black text-blue-500 uppercase tracking-widest">Voir tout</Button>
          </div>

          <div className="space-y-3">
            <AnimatePresence mode="popLayout">
              {goals.length === 0 ? (
                <div className="py-12 text-center rounded-[32px] border-2 border-dashed border-neutral-50 bg-neutral-50/20">
                   <PlusCircle className="mx-auto h-8 w-8 text-neutral-100 mb-3" />
                   <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">Aucun projet lancé</p>
                </div>
              ) : (
                goals.map((goal) => {
                  const progress = (goal.currentAmount / goal.targetAmount) * 100;
                  return (
                    <motion.div
                      key={goal.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      onClick={() => router.push(`/goal/${goal.id}`)}
                      className="group p-4 bg-white border border-neutral-100 rounded-3xl flex items-center justify-between hover:border-blue-100 active:bg-neutral-50 transition-all cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-colors">
                          <Target size={22} />
                        </div>
                        <div className="space-y-0.5">
                          <h3 className="text-sm font-bold text-neutral-900 tracking-tight">{goal.name}</h3>
                          <div className="flex items-center gap-2">
                             <div className="h-1 w-12 bg-neutral-100 rounded-full overflow-hidden">
                               <div className="h-full bg-blue-500" style={{ width: `${Math.min(100, progress)}%` }} />
                             </div>
                             <span className="text-[8px] font-black text-neutral-300 uppercase tracking-widest">{goal.category}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-[1000] text-neutral-900 tabular-nums">
                          {goal.currentAmount.toLocaleString()}
                          <span className="text-[9px] font-black text-neutral-300 ml-1 uppercase">{currency.slice(0, 1)}</span>
                        </p>
                        <p className="text-[8px] font-bold text-emerald-500 uppercase tracking-widest">{Math.round(progress)}%</p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* Transactions List */}
        {recentTransactions.length > 0 && (
          <section className="px-6 mt-12 space-y-6">
            <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Activités Récentes</h2>
            <div className="divide-y divide-neutral-50">
              {recentTransactions.map((t) => (
                <div key={t.id} className="py-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "h-10 w-10 rounded-full flex items-center justify-center",
                      t.amount > 0 ? "bg-emerald-50 text-emerald-500" : "bg-rose-50 text-rose-500"
                    )}>
                      {t.amount > 0 ? <ArrowUpRight size={18} /> : <ArrowUpRight size={18} className="rotate-180" />}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-neutral-900">{t.amount > 0 ? 'Versement' : 'Retrait'} - {t.goalName}</p>
                      <p className="text-[9px] font-medium text-neutral-400">{format(t.timestamp, 'dd MMM • HH:mm', { locale: fr })}</p>
                    </div>
                  </div>
                  <p className={cn(
                    "text-xs font-black tabular-nums",
                    t.amount > 0 ? "text-emerald-500" : "text-rose-500"
                  )}>
                    {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString()} {currency}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Floating Action Button for smaller screens if needed, otherwise dock is enough */}
      <nav className="fixed bottom-6 left-6 right-6 h-16 bg-[#1a1c1e] rounded-[24px] shadow-2xl flex items-center justify-around px-4 z-[100] border border-white/5">
         {[
           { icon: Wallet, path: '/', active: true },
           { icon: PieChart, path: '/stats', active: false },
           { icon: History, path: '/history', active: false },
           { icon: Settings, path: '/settings', active: false }
         ].map((item, idx) => (
           <button 
             key={idx}
             onClick={() => router.push(item.path)}
             className={cn(
               "h-10 w-10 rounded-xl flex items-center justify-center transition-all",
               item.active ? "bg-white text-blue-900 shadow-lg" : "text-neutral-500 hover:text-white"
             )}
           >
             <item.icon size={20} />
           </button>
         ))}
      </nav>
    </div>
  );
}
