
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Target, 
  TrendingUp, 
  Wallet, 
  ChevronRight,
  PlusCircle,
  ArrowUpRight,
  PieChart
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Card } from '@/components/ui/card';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const { goals, totalSaved, totalTarget, currency, addGoal, isLoaded } = useSavingsGoals();
  const router = useRouter();

  if (!isLoaded) return null;

  const globalProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <div className="mx-auto max-w-2xl space-y-8 pb-32 pt-4 px-4 sm:px-6">
      <header className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-3xl font-[1000] tracking-tighter text-neutral-900 leading-none">
            OBJECTIFS<span className="text-orange-500">.</span>
          </h1>
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">D3 Elite Finance</p>
        </div>
        <AddGoalDialog onAddGoal={addGoal} />
      </header>

      {/* Global Card */}
      <Card variant="premium" className="p-6 overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Wallet size={80} />
        </div>
        <div className="space-y-6">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Total Épargné</p>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-[1000] tracking-tighter text-neutral-900 tabular-nums">
                {totalSaved.toLocaleString()}
              </span>
              <span className="text-sm font-black text-orange-500 uppercase tracking-widest">{currency}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-end">
              <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Progression globale</p>
              <p className="text-xs font-black text-neutral-900">{Math.round(globalProgress)}%</p>
            </div>
            <Progress value={globalProgress} className="h-2" />
            <p className="text-[8px] font-medium text-neutral-300 uppercase tracking-widest">
              Cible: {totalTarget.toLocaleString()} {currency}
            </p>
          </div>
        </div>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-300">Mes Projets</h2>
          <span className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">{goals.length} actifs</span>
        </div>

        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {goals.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-16 text-center space-y-4 bg-neutral-50 rounded-[32px] border border-dashed border-neutral-100"
              >
                <div className="h-12 w-12 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm">
                   <PlusCircle className="text-neutral-200 h-6 w-6" />
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">Aucun projet en cours</p>
              </motion.div>
            ) : (
              goals.map((goal) => {
                const progress = (goal.currentAmount / goal.targetAmount) * 100;
                return (
                  <motion.div
                    key={goal.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => router.push(`/goal/${goal.id}`)}
                    className="cursor-pointer"
                  >
                    <Card variant="interactive" className="p-5 flex flex-col gap-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-4">
                          <div className="h-11 w-11 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-400 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors">
                            <Target size={20} />
                          </div>
                          <div className="space-y-0.5">
                            <h3 className="font-bold text-neutral-900 tracking-tight">{goal.name}</h3>
                            <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">{goal.category}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-baseline justify-end gap-1">
                            <span className="text-lg font-[1000] tracking-tighter tabular-nums">{goal.currentAmount.toLocaleString()}</span>
                            <span className="text-[8px] font-black text-neutral-300 uppercase">{currency.slice(0, 1)}</span>
                          </div>
                          <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest">{Math.round(progress)}% atteint</p>
                        </div>
                      </div>
                      
                      <div className="relative h-1.5 w-full bg-neutral-50 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, progress)}%` }}
                          className="h-full bg-orange-500 rounded-full"
                          transition={{ duration: 1, ease: "easeOut" }}
                        />
                      </div>
                    </Card>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>

      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 p-2 bg-white/80 backdrop-blur-2xl border border-neutral-100 rounded-full shadow-2xl z-50">
        <Button variant="ghost" size="icon" className={cn("rounded-full h-12 w-12 bg-neutral-900 text-white")} onClick={() => router.push('/')}>
          <Wallet size={20} />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 text-neutral-400" onClick={() => router.push('/stats')}>
          <PieChart size={20} />
        </Button>
        <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 text-neutral-400" onClick={() => router.push('/settings')}>
          <TrendingUp size={20} />
        </Button>
      </nav>
    </div>
  );
}
