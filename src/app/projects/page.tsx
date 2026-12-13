
'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  ArrowLeft,
  TrendingUp,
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
    <div className="min-h-dvh w-full font-sans text-neutral-900 overflow-x-hidden selection:bg-orange-500/30 bg-white">
      {/* Radical Reinvented Header */}
      <header className="sticky top-0 z-[100] bg-white/70 backdrop-blur-2xl px-5 h-[calc(env(safe-area-inset-top)+80px)] pt-[env(safe-area-inset-top)] flex items-center border-b border-neutral-50/50">
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-5">
            <button 
              onClick={() => router.push('/')}
              className="flex items-center justify-center h-11 w-11 rounded-2xl bg-neutral-900 text-white shadow-2xl shadow-black/10 active:scale-90 transition-all shrink-0"
            >
              <ArrowLeft size={20} strokeWidth={3} />
            </button>
            <div className="flex flex-col">
              <h1 className="text-[9px] font-black uppercase tracking-[0.4em] text-neutral-300 leading-none">Capitaux</h1>
              <div className="flex items-baseline gap-2 mt-1.5">
                <p className="text-xl font-[1000] tracking-tighter text-neutral-900">Elite Vault<span className="text-orange-500">.</span></p>
                <div className="h-1 w-1 rounded-full bg-neutral-200 mb-1" />
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{goals.length}</span>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <AddGoalDialog onAddGoal={addGoal} />
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-xl mx-auto px-5 pt-8 pb-32 space-y-6">
        <div className="grid grid-cols-1 gap-3">
          <AnimatePresence mode="popLayout">
            {goals.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-20 flex flex-col items-center text-center"
              >
                <div className="h-16 w-16 bg-neutral-50 rounded-3xl flex items-center justify-center mb-4 border border-neutral-100">
                  <Target size={24} className="text-neutral-200" />
                </div>
                <h3 className="text-sm font-bold text-neutral-300 uppercase tracking-widest">Coffre vide</h3>
                <p className="text-neutral-400 text-[10px] max-w-[160px] mt-2 leading-relaxed">Initiez votre ascension en créant votre premier objectif financier.</p>
              </motion.div>
            ) : (
              goals.map((goal, index) => {
                const progress = goal.targetAmount > 0 ? Math.min(100, Math.max(0, (goal.currentAmount / goal.targetAmount) * 100)) : 0;
                
                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 15, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ 
                      delay: index * 0.05,
                      duration: 0.4,
                      ease: [0.23, 1, 0.32, 1]
                    }}
                    onClick={() => router.push(`/goal/${goal.id}`)}
                    className="group relative overflow-hidden bg-white border border-neutral-100 rounded-[24px] p-4 shadow-sm hover:shadow-md transition-all active:scale-[0.99] cursor-pointer"
                  >
                    <div className="relative z-10 space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-xl bg-orange-50 flex items-center justify-center group-hover:scale-105 transition-transform">
                            <Target size={16} className="text-orange-500" />
                          </div>
                          <div>
                            <span className="text-[7px] font-black text-orange-500 uppercase tracking-[0.2em] mb-0.5 block">
                              {goal.category}
                            </span>
                            <h3 className="text-sm font-[1000] tracking-tight leading-tight text-neutral-900">{goal.name}</h3>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className="text-lg font-[1000] tracking-tighter text-neutral-900 tabular-nums">
                             {Math.round(progress)}<span className="text-[10px] text-neutral-300 ml-0.5">%</span>
                           </span>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div className="flex justify-between items-end px-0.5">
                          <div className="space-y-0.5">
                            <p className="text-xs font-[1000] tracking-tight tabular-nums text-neutral-900">
                              {goal.currentAmount.toLocaleString()} <span className="text-[8px] font-bold text-neutral-300 ml-0.5">{currency}</span>
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-[8px] font-bold text-neutral-300 tabular-nums">
                              Cible: {goal.targetAmount.toLocaleString()}
                            </p>
                          </div>
                        </div>

                        <div className="relative h-1 w-full bg-neutral-50 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            transition={{ duration: 1.2, delay: 0.1, ease: "easeOut" }}
                            className="absolute inset-y-0 left-0 bg-orange-500 rounded-full"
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
    </div>
  );
}
