'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  ChevronRight, 
  ArrowLeft,
  Sparkles,
  TrendingUp,
  LayoutGrid
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import { cn } from '@/lib/utils';

export default function ProjectsListPage() {
  const { goals, addGoal, currency, isLoaded } = useSavingsGoals();
  const router = useRouter();

  if (!isLoaded) return null;

  return (
    <div className="min-h-dvh w-full bg-[#070809] font-sans text-white overflow-x-hidden selection:bg-orange-500/30">
      {/* Background Decor */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-orange-600/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[20%] left-[-10%] w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[100px]" />
      </div>

      {/* Header Area */}
      <header className="sticky top-0 z-[100] bg-[#070809]/80 backdrop-blur-xl border-b border-white/5 px-6 h-[calc(env(safe-area-inset-top)+80px)] pt-[env(safe-area-inset-top)] flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.push('/')}
            className="rounded-2xl bg-white/5 text-white hover:bg-white/10"
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-xl font-[1000] tracking-tighter uppercase leading-none">Elite Vault</h1>
            <p className="text-[9px] font-black text-neutral-500 uppercase tracking-[0.3em] mt-1">{goals.length} Actifs</p>
          </div>
        </div>
        <AddGoalDialog onAddGoal={addGoal} />
      </header>

      <main className="relative z-10 max-w-2xl mx-auto px-6 pt-10 pb-32 space-y-12">
        {/* Title Section */}
        <div className="space-y-2">
          <h2 className="text-4xl font-[1000] tracking-tighter leading-none">Mes Objectifs<span className="text-orange-500">.</span></h2>
          <p className="text-neutral-400 text-sm font-medium">Gérez vos capitaux et suivez votre ascension financière.</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <AnimatePresence mode="popLayout">
            {goals.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-32 flex flex-col items-center text-center"
              >
                <div className="h-24 w-24 bg-white/5 rounded-[40px] flex items-center justify-center mb-6 border border-white/10">
                  <Target size={40} className="text-neutral-700" />
                </div>
                <h3 className="text-lg font-bold text-neutral-300">Aucun projet lancé</h3>
                <p className="text-neutral-500 text-xs max-w-[200px] mt-2">Cliquez sur le bouton + pour commencer votre premier coffre.</p>
              </motion.div>
            ) : (
              goals.map((goal, index) => {
                const progress = goal.targetAmount > 0 ? Math.min(100, Math.max(0, (goal.currentAmount / goal.targetAmount) * 100)) : 0;
                
                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ 
                      delay: index * 0.1,
                      duration: 0.6,
                      ease: [0.23, 1, 0.32, 1]
                    }}
                    onClick={() => router.push(`/goal/${goal.id}`)}
                    className="group relative overflow-hidden bg-white/5 border border-white/10 rounded-[40px] p-8 hover:bg-white/10 transition-all active:scale-[0.98] cursor-pointer"
                  >
                    {/* Progress Glow */}
                    <div 
                      className="absolute inset-0 bg-orange-500/5 transition-opacity duration-500 opacity-0 group-hover:opacity-100"
                      style={{ clipPath: `inset(${100 - progress}% 0 0 0)` }}
                    />

                    <div className="relative z-10 space-y-6">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-4">
                          <div className="h-14 w-14 rounded-2xl bg-[#070809] border border-white/10 flex items-center justify-center group-hover:border-orange-500/50 transition-colors">
                            <Target size={24} className="text-orange-500" />
                          </div>
                          <div>
                            <span className="text-[9px] font-black text-orange-500 uppercase tracking-[0.2em] mb-1 block">
                              {goal.category}
                            </span>
                            <h3 className="text-2xl font-[1000] tracking-tighter leading-tight">{goal.name}</h3>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className="text-3xl font-[1000] tracking-tighter text-white tabular-nums">
                             {Math.round(progress)}<span className="text-sm text-neutral-500 ml-0.5">%</span>
                           </span>
                           <div className="flex items-center gap-1.5 mt-1 text-[8px] font-bold text-neutral-500 uppercase tracking-widest">
                             <TrendingUp size={10} className="text-emerald-500" /> Progression
                           </div>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-end px-1">
                          <div className="space-y-0.5">
                            <p className="text-[8px] font-bold text-neutral-500 uppercase tracking-widest">Actuel</p>
                            <p className="text-lg font-[1000] tracking-tight tabular-nums">
                              {goal.currentAmount.toLocaleString()} <span className="text-[10px] font-medium opacity-40">{currency}</span>
                            </p>
                          </div>
                          <div className="text-right space-y-0.5">
                            <p className="text-[8px] font-bold text-neutral-500 uppercase tracking-widest">Cible</p>
                            <p className="text-sm font-bold text-neutral-400 tabular-nums">
                              {goal.targetAmount.toLocaleString()} {currency}
                            </p>
                          </div>
                        </div>

                        {/* Custom Minimal Progress Bar */}
                        <div className="relative h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 1.5, delay: 0.2 }}
                            className="absolute inset-y-0 left-0 bg-orange-500 rounded-full shadow-[0_0_15px_rgba(255,149,0,0.5)]"
                          />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="py-12 flex flex-col items-center gap-3 opacity-30">
        <LayoutGrid size={20} className="text-neutral-500" />
        <p className="text-[8px] font-black uppercase tracking-[0.5em] text-neutral-500">Elite Vault Management</p>
      </footer>
    </div>
  );
}
