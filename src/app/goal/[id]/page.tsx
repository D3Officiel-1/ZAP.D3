'use client';

import React, { use, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavingsGoals } from '@/lib/savings-store';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { 
    goals, 
    transactions, 
    updateAmount, 
    deleteGoal, 
    isLoaded 
  } = useSavingsGoals();

  // Scroll animations for Portrait mode
  const { scrollY } = useScroll({
    container: containerRef,
  });

  const headerOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const headerScale = useTransform(scrollY, [0, 100], [1, 0.8]);
  const compactHeaderOpacity = useTransform(scrollY, [80, 120], [0, 1]);
  const compactHeaderY = useTransform(scrollY, [80, 120], [10, 0]);

  if (!isLoaded) return null;

  const goal = goals.find(g => g.id === id);
  const goalTransactions = transactions.filter(t => t.goalId === id);

  if (!goal) {
    return (
      <div className="h-dvh flex flex-col items-center justify-center py-20 text-center bg-white">
        <p className="text-sm font-bold text-neutral-400 font-sans">Projet introuvable</p>
        <Button variant="ghost" onClick={() => router.push('/')} className="mt-4">
          Retour à l'accueil
        </Button>
      </div>
    );
  }

  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const daysLeft = goal.targetDate 
    ? differenceInDays(new Date(goal.targetDate), new Date()) 
    : null;

  const handleDelete = () => {
    deleteGoal(goal.id);
    toast({ title: "Projet supprimé" });
    router.push('/');
  };

  return (
    <div className="h-dvh w-full bg-white overflow-hidden select-none font-sans">
      
      {/* PORTRAIT: STICKY COMPACT HEADER */}
      <motion.div 
        style={{ opacity: compactHeaderOpacity, y: compactHeaderY }}
        className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/80 backdrop-blur-xl border-b border-neutral-100 flex items-center px-5 landscape:hidden pointer-events-none"
      >
        <div className="flex-1 text-center">
          <p className="text-[10px] font-black uppercase tracking-widest text-neutral-900">{goal.name}</p>
          <div className="flex items-center justify-center gap-2">
            <div className="h-1 w-20 bg-neutral-100 rounded-full overflow-hidden">
              <div className="h-full bg-orange-500" style={{ width: `${Math.min(100, progress)}%` }} />
            </div>
            <span className="text-[8px] font-black text-orange-500">{Math.round(progress)}%</span>
          </div>
        </div>
      </motion.div>

      <div className="flex flex-col landscape:flex-row h-full w-full overflow-hidden relative">
        
        {/* LANDSCAPE SIDEBAR / PORTRAIT HERO */}
        <div className="w-full landscape:w-[40%] landscape:h-full bg-white relative shrink-0 border-b landscape:border-b-0 landscape:border-r border-neutral-100 z-10">
          
          {/* Portrait Hero Content (Animated) */}
          <motion.div 
            style={{ opacity: headerOpacity, scale: headerScale }}
            className="portrait:pt-12 portrait:pb-8 portrait:px-6 landscape:hidden flex flex-col items-center text-center"
          >
            <h1 className="text-4xl font-[1000] tracking-tighter text-neutral-900 mb-6">{goal.name}</h1>
            
            <div className="relative h-44 w-44 flex items-center justify-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="50%" cy="50%" r="46%" fill="transparent" stroke="currentColor" strokeWidth="2" className="text-neutral-50" />
                <circle cx="50%" cy="50%" r="46%" fill="transparent" stroke="currentColor" strokeWidth="2" className="text-orange-500"
                  strokeDasharray="289" strokeDashoffset={289 - (289 * Math.min(100, progress)) / 100} strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 2s cubic-bezier(0.23, 1, 0.32, 1)' }}
                />
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-5xl font-[1000] text-neutral-900 tracking-tighter">
                  {Math.round(progress)}<span className="text-xl opacity-20">%</span>
                </span>
              </div>
            </div>

            <div className="mt-6 space-y-1">
              <div className="flex items-baseline justify-center gap-1.5">
                <span className="text-3xl font-[1000] tracking-tighter tabular-nums text-neutral-900">{goal.currentAmount.toLocaleString()}</span>
                <span className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">FCFA</span>
              </div>
              <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Objectif: {goal.targetAmount.toLocaleString()} F</p>
            </div>
          </motion.div>

          {/* Landscape Sidebar Content */}
          <div className="hidden landscape:flex flex-col h-full p-12 justify-center">
             <div className="space-y-10 max-w-sm mx-auto w-full">
                <div className="space-y-2">
                  <div className="h-10 w-10 bg-orange-500 rounded-2xl flex items-center justify-center text-white mb-6">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                  <h1 className="text-6xl font-[1000] tracking-tighter text-neutral-900 leading-[0.9]">{goal.name}</h1>
                </div>

                <div className="relative h-56 w-56 flex items-center justify-center">
                  <svg className="absolute inset-0 h-full w-full -rotate-90">
                    <circle cx="50%" cy="50%" r="46%" fill="transparent" stroke="currentColor" strokeWidth="2.5" className="text-neutral-50" />
                    <circle cx="50%" cy="50%" r="46%" fill="transparent" stroke="currentColor" strokeWidth="2.5" className="text-orange-500"
                      strokeDasharray="351" strokeDashoffset={351 - (351 * Math.min(100, progress)) / 100} strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 2s cubic-bezier(0.23, 1, 0.32, 1)' }}
                    />
                  </svg>
                  <div className="flex flex-col items-center">
                    <span className="text-7xl font-[1000] text-neutral-900 tracking-tighter">
                      {Math.round(progress)}<span className="text-2xl opacity-20">%</span>
                    </span>
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl font-[1000] tracking-tighter tabular-nums text-neutral-900">{goal.currentAmount.toLocaleString()}</span>
                    <span className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">FCFA</span>
                  </div>
                  <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-[0.2em]">CIBLE: {goal.targetAmount.toLocaleString()} F</p>
                </div>
             </div>
          </div>
        </div>

        {/* SCROLLABLE ACTIONS & HISTORY */}
        <div 
          ref={containerRef}
          className="flex-1 overflow-y-auto overscroll-none hide-scrollbar bg-white"
        >
          <div className="max-w-xl mx-auto portrait:px-6 portrait:pb-24 landscape:p-12 space-y-12">
            
            {/* Action Cards (Bento) */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-neutral-50 p-6 rounded-[32px] border border-neutral-100 shadow-sm space-y-1 group hover:bg-white hover:shadow-xl transition-all duration-500 cursor-default">
                <div className="flex items-center gap-2 text-neutral-400">
                  <Clock className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-widest">Échéance</span>
                </div>
                <p className="text-xl font-[1000] tracking-tight text-neutral-900">
                  {daysLeft !== null 
                    ? (daysLeft > 0 ? `${daysLeft} jours` : 'Terminé')
                    : 'Libre'}
                </p>
              </div>
              <div className="bg-neutral-50 p-6 rounded-[32px] border border-neutral-100 shadow-sm space-y-1 group hover:bg-white hover:shadow-xl transition-all duration-500 cursor-default">
                <div className="flex items-center gap-2 text-neutral-400">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-[9px] font-black uppercase tracking-widest">Mouvements</span>
                </div>
                <p className="text-xl font-[1000] tracking-tight text-neutral-900">{goalTransactions.length} étapes</p>
              </div>
            </div>

            {/* Quick Savings Actions */}
            <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400 text-center">Alimenter le projet</h3>
              <div className="grid grid-cols-3 gap-3">
                {[2000, 5000, 10000].map(amt => (
                  <Button 
                    key={amt}
                    onClick={() => {
                      updateAmount(goal.id, amt);
                      toast({ title: `+${amt.toLocaleString()} F` });
                    }}
                    variant="outline"
                    className="h-20 rounded-[28px] flex flex-col items-center justify-center gap-1 border-neutral-100 bg-neutral-50 hover:bg-orange-500 hover:text-white hover:border-orange-500 group transition-all duration-500 shadow-sm"
                  >
                    <span className="text-xl font-[1000] tracking-tighter">{amt/1000}k</span>
                    <span className="text-[8px] font-black opacity-30 group-hover:opacity-100 uppercase tracking-widest">F</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Transaction Timeline */}
            <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400 text-center">Dernières Activités</h3>
              <div className="space-y-3">
                {goalTransactions.length === 0 ? (
                  <div className="py-20 text-center border-2 border-dashed border-neutral-100 rounded-[40px]">
                    <p className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.3em]">Aucun mouvement</p>
                  </div>
                ) : (
                  goalTransactions.map((t) => (
                    <motion.div 
                      layout
                      key={t.id} 
                      className="bg-neutral-50 p-4 rounded-[24px] border border-neutral-100/50 flex items-center justify-between group shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "h-12 w-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm",
                          t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                        )}>
                          {t.amount > 0 ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-sm font-[1000] text-neutral-900 uppercase tracking-tight">
                            {t.amount > 0 ? 'Dépôt' : 'Retrait'}
                          </p>
                          <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-widest">
                            {format(new Date(t.timestamp), 'dd MMM • HH:mm', { locale: fr })}
                          </p>
                        </div>
                      </div>
                      <p className={cn(
                        "text-lg font-[1000] tracking-tighter",
                        t.amount > 0 ? 'text-emerald-600' : 'text-rose-600'
                      )}>
                        {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString()} <span className="text-[10px] font-bold opacity-30">F</span>
                      </p>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Danger Zone */}
            <div className="pt-8">
              <Button 
                variant="ghost" 
                onClick={handleDelete}
                className="w-full text-rose-500 font-black h-16 rounded-[28px] hover:bg-rose-50 hover:text-rose-600 border border-transparent hover:border-rose-100 transition-all text-[10px] uppercase tracking-[0.3em]"
              >
                <Trash2 className="h-4 w-4 mr-2" /> Supprimer le projet
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

