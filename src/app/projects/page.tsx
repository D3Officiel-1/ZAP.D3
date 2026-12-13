'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target, 
  ChevronRight, 
  ArrowLeft,
  Plus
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
    <div className="min-h-dvh w-full bg-white font-sans text-neutral-900 pb-32">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-neutral-100 px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => router.push('/')}
            className="rounded-2xl bg-neutral-50"
          >
            <ArrowLeft size={20} />
          </Button>
          <div>
            <h1 className="text-xl font-[1000] tracking-tighter">MES PROJETS</h1>
            <p className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">{goals.length} ACTIFS</p>
          </div>
        </div>
        <AddGoalDialog onAddGoal={addGoal} />
      </header>

      <main className="max-w-md mx-auto p-6 space-y-4">
        <AnimatePresence mode="popLayout">
          {goals.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="py-32 text-center"
            >
              <div className="h-20 w-20 bg-neutral-50 rounded-[32px] flex items-center justify-center mx-auto mb-6">
                <Target size={32} className="text-neutral-200" />
              </div>
              <p className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.3em]">Aucun projet en cours</p>
            </motion.div>
          ) : (
            goals.map((goal, index) => {
              const progress = goal.targetAmount > 0 ? Math.min(100, Math.max(0, (goal.currentAmount / goal.targetAmount) * 100)) : 0;
              return (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => router.push(`/goal/${goal.id}`)}
                  className="p-6 bg-white border border-neutral-100 rounded-[32px] flex items-center justify-between active:scale-[0.98] transition-all shadow-sm group"
                >
                  <div className="flex items-center gap-5">
                    <div className="h-12 w-12 rounded-[20px] bg-neutral-50 flex items-center justify-center text-neutral-400 group-hover:text-orange-500 transition-colors">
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
                      <div className="flex items-center gap-1 justify-end">
                        <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">{Math.round(progress)}%</span>
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-neutral-200" />
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
