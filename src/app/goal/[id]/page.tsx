'use client';

import React, { use, useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { 
  ArrowUpRight,
  ArrowDownLeft,
  ArrowLeftRight,
  Trash2,
  ChevronLeft,
  Calendar as CalendarIcon,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavingsGoals } from '@/lib/savings-store';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';

export default function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const containerRef = useRef<HTMLDivElement>(null);
  const [updateVal, setUpdateVal] = useState('');
  
  const { 
    goals, 
    transactions, 
    currency,
    updateAmount, 
    deleteGoal, 
    deleteTransaction,
    isLoaded 
  } = useSavingsGoals();

  const { scrollY } = useScroll({
    container: containerRef,
  });

  const headerOpacity = useTransform(scrollY, [0, 150], [1, 0]);
  const headerScale = useTransform(scrollY, [0, 150], [1, 0.8]);
  const compactHeaderOpacity = useTransform(scrollY, [100, 160], [0, 1]);
  const compactHeaderY = useTransform(scrollY, [100, 160], [10, 0]);

  if (!isLoaded) return null;

  const goal = goals.find(g => g.id === id);
  const goalTransactions = transactions.filter(t => t.goalId === id);

  if (!goal) {
    return (
      <div className="h-dvh flex flex-col items-center justify-center py-20 text-center bg-white">
        <p className="text-sm font-bold text-neutral-400 font-sans">Projet introuvable</p>
        <Button variant="ghost" onClick={() => router.push('/home')} className="mt-4">
          Retour à l'accueil
        </Button>
      </div>
    );
  }

  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const daysLeft = goal.targetDate 
    ? differenceInDays(new Date(goal.targetDate), new Date()) 
    : null;

  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
  const dailyTarget = (daysLeft && daysLeft > 0) ? Math.ceil(remainingAmount / daysLeft) : null;

  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clampedProgress / 100) * circumference;

  const handleDeposit = () => {
    if (!updateVal) return;
    const val = parseFloat(updateVal);
    if (val <= 0) return;

    if (val > remainingAmount) {
      toast({ 
        variant: 'destructive',
        title: "Limite atteinte", 
        description: `Vous ne pouvez pas verser plus de ${remainingAmount.toLocaleString()} ${currency}.` 
      });
      return;
    }

    updateAmount(goal.id, val);
    toast({ title: `Versement de ${val.toLocaleString()} ${currency}` });
    setUpdateVal('');
  };

  const handleWithdraw = () => {
    if (!updateVal) return;
    const val = parseFloat(updateVal);
    if (val <= 0) return;

    if (val > goal.currentAmount) {
      toast({ 
        variant: 'destructive',
        title: "Solde insuffisant", 
        description: `Vous ne disposez que de ${goal.currentAmount.toLocaleString()} ${currency}.` 
      });
      return;
    }

    updateAmount(goal.id, -val);
    toast({ title: `Retrait de ${val.toLocaleString()} ${currency}` });
    setUpdateVal('');
  };

  const removeTransaction = (tid: string) => {
    deleteTransaction(tid);
  };

  return (
    <div className="h-dvh w-full bg-white overflow-hidden select-none font-sans relative">
      
      {/* PORTRAIT: STICKY COMPACT HEADER */}
      <motion.div 
        style={{ opacity: compactHeaderOpacity, y: compactHeaderY }}
        className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/80 backdrop-blur-xl border-b border-neutral-100 flex items-center px-5 landscape:hidden"
      >
        <button onClick={() => router.back()} className="mr-4 h-10 w-10 flex items-center justify-center rounded-2xl bg-neutral-50 active:scale-90 transition-all">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <div className="flex-1 text-center pr-10">
          <p className="text-[10px] font-[1000] uppercase tracking-widest text-neutral-900 truncate">{goal.name}</p>
          <div className="flex items-center justify-center gap-2 mt-1">
            <div className="h-1 w-24 bg-neutral-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${clampedProgress}%` }}
                className="h-full bg-primary" 
                transition={{ duration: 1 }}
              />
            </div>
            <span className="text-[9px] font-black text-primary">{Math.round(progress)}%</span>
          </div>
        </div>
      </motion.div>

      <div className="flex flex-col landscape:flex-row h-full w-full overflow-hidden">
        
        {/* LANDSCAPE SIDEBAR */}
        <div className="hidden landscape:flex w-[35%] h-full bg-white border-r border-neutral-100 z-10 flex-col justify-center items-center p-8 shrink-0">
          <div className="space-y-6 max-w-sm w-full text-center">
            <h1 className="text-4xl font-[1000] tracking-tighter text-neutral-900 leading-[0.9]">{goal.name}</h1>
            
            <div className="relative h-40 w-40 flex items-center justify-center mx-auto">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
                <circle 
                  cx="50" cy="50" r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="1.5" 
                  className="text-neutral-50" 
                />
                <motion.circle 
                  cx="50" cy="50" r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="2.5" 
                  className="text-primary"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 2, ease: [0.23, 1, 0.32, 1] }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-4xl font-[1000] text-neutral-900 tracking-tighter">
                  {Math.round(progress)}<span className="text-xl opacity-20">%</span>
                </span>
              </div>
            </div>

            <div className="space-y-0.5">
              <div className="flex items-baseline justify-center gap-1.5">
                <span className="text-3xl font-[1000] tracking-tighter tabular-nums text-neutral-900">
                  {goal.currentAmount.toLocaleString()}
                </span>
                <span className="text-[9px] font-black text-neutral-300 uppercase tracking-widest leading-none">{currency}</span>
              </div>
              <p className="text-[8px] font-bold text-neutral-400 uppercase tracking-widest opacity-80">
                Cible: {goal.targetAmount.toLocaleString()} {currency}
              </p>
            </div>
          </div>
        </div>

        {/* SCROLLABLE CONTENT */}
        <div 
          ref={containerRef}
          className="flex-1 overflow-y-auto overscroll-none hide-scrollbar bg-white h-full"
        >
          {/* Portrait Hero */}
          <motion.div 
            style={{ opacity: headerOpacity, scale: headerScale }}
            className="portrait:pt-20 portrait:pb-10 portrait:px-6 landscape:hidden flex flex-col items-center text-center"
          >
            <button onClick={() => router.back()} className="absolute left-6 top-[env(safe-area-inset-top)] h-12 w-12 flex items-center justify-center rounded-2xl bg-neutral-50 active:scale-90 transition-all mt-4">
              <ChevronLeft size={24} className="text-neutral-400" />
            </button>

            <h1 className="text-4xl font-[1000] tracking-tighter text-neutral-900 mb-6 mt-16">{goal.name}</h1>
            
            <div className="relative h-44 w-44 flex items-center justify-center mb-6">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
                <circle 
                  cx="50" cy="50" r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="1.5" 
                  className="text-neutral-50" 
                />
                <motion.circle 
                  cx="50" cy="50" r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="2.5" 
                  className="text-primary"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 2, ease: [0.23, 1, 0.32, 1] }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-5xl font-[1000] text-neutral-900 tracking-tighter">
                  {Math.round(progress)}<span className="text-xl opacity-20">%</span>
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline justify-center gap-1.5">
                <span className="text-3xl font-[1000] tracking-tighter tabular-nums text-neutral-900">
                  {goal.currentAmount.toLocaleString()}
                </span>
                <span className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">{currency}</span>
              </div>
              <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">
                Cible: {goal.targetAmount.toLocaleString()} {currency}
              </p>
            </div>
          </motion.div>

          <div className="max-w-xl mx-auto portrait:px-6 portrait:pb-32 landscape:p-12 space-y-12">
            
            {/* Real-time Stats Cards - Fluid Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-neutral-50/40 p-5 rounded-[28px] border border-neutral-100/50 flex flex-col justify-center min-h-[90px]"
              >
                <div className="space-y-1 text-center">
                  <p className="text-2xl font-[1000] tracking-tighter text-neutral-900 tabular-nums">
                    {(dailyTarget ? dailyTarget.toLocaleString() : remainingAmount.toLocaleString())}
                    <span className="text-[10px] font-black text-neutral-300 ml-1 uppercase">{currency.slice(0, 1)}</span>
                  </p>
                  <p className="text-[8px] font-black text-neutral-300 uppercase tracking-widest flex items-center justify-center gap-1">
                    <TrendingUp size={8} /> À verser / jour
                  </p>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-neutral-50/40 p-5 rounded-[28px] border border-neutral-100/50 flex flex-col justify-center min-h-[90px]"
              >
                <div className="space-y-1 text-center">
                  <p className="text-2xl font-[1000] tracking-tighter text-neutral-900 tabular-nums">
                    {daysLeft !== null ? (daysLeft > 0 ? daysLeft : '0') : '∞'}
                    <span className="text-[10px] font-black text-neutral-300 ml-1 uppercase tracking-wider">
                      {daysLeft !== null ? 'Jours' : ''}
                    </span>
                  </p>
                  <p className="text-[8px] font-black text-neutral-300 uppercase tracking-widest flex items-center justify-center gap-1">
                    <CalendarIcon size={8} /> Temps Restant
                  </p>
                </div>
              </motion.div>
            </div>

            {/* ACTION CENTER - Integrated Keypad Feel */}
            <div className="space-y-8">
              <div className="text-center space-y-2">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-300">Saisir un montant</p>
                <div className="flex items-center justify-center gap-2">
                  <Input 
                    type="number" 
                    placeholder="0" 
                    value={updateVal}
                    onChange={e => setUpdateVal(e.target.value)}
                    autoFocus
                    className="w-full max-w-[280px] bg-transparent border-none text-6xl font-[1000] tracking-tighter text-center focus-visible:ring-0 placeholder:text-neutral-50 tabular-nums h-auto p-0"
                  />
                  <span className="text-sm font-black text-neutral-200 uppercase tracking-widest mt-4">{currency}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button 
                  onClick={handleDeposit}
                  className="h-16 rounded-[28px] bg-primary text-white shadow-2xl shadow-primary/20 text-sm font-black uppercase tracking-[0.2em] active:scale-95 transition-transform"
                >
                  <ArrowUpRight className="mr-2 h-5 w-5" /> Verser
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleWithdraw}
                  className="h-16 rounded-[28px] border-neutral-100 bg-white active:bg-rose-50 active:text-rose-500 active:border-rose-100 transition-all text-sm font-black uppercase tracking-[0.2em] active:scale-95"
                >
                  <ArrowDownLeft className="mr-2 h-5 w-5" /> Retirer
                </Button>
              </div>
            </div>

            {/* Transaction Timeline */}
            <div className="space-y-6">
              <div className="flex justify-between items-center px-2">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-300">Activité récente</p>
                <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">{goalTransactions.length} entrées</p>
              </div>
              <div className="space-y-2.5">
                {goalTransactions.length === 0 ? (
                  <div className="py-20 text-center bg-neutral-50/50 rounded-[40px] border border-dashed border-neutral-100">
                    <p className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.3em]">Aucune activité</p>
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {goalTransactions.map((t) => {
                      const isTransfer = t.type === 'transfer';
                      const isPositive = t.amount > 0;
                      return (
                        <motion.div 
                          key={t.id}
                          layout
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, x: -100 }}
                          className="relative overflow-hidden rounded-[24px] group"
                        >
                          {/* Delete Background */}
                          <div className="absolute inset-0 bg-rose-500 flex items-center justify-end px-6">
                             <Trash2 className="text-white h-5 w-5" />
                          </div>
                          
                          {/* Draggable Card */}
                          <motion.div
                            drag="x"
                            dragConstraints={{ left: -100, right: 0 }}
                            dragSnapToOrigin
                            dragElastic={0.1}
                            onDragEnd={(_, info) => {
                              if (info.offset.x < -70) {
                                removeTransaction(t.id);
                              }
                            }}
                            className="bg-white p-4 rounded-[24px] border border-neutral-100 flex items-center justify-between shadow-sm relative z-10 active:bg-neutral-50 transition-colors"
                          >
                            <div className="flex items-center gap-4">
                              <div className={cn(
                                "h-10 w-10 rounded-2xl flex items-center justify-center",
                                isTransfer ? 'bg-blue-50 text-primary' : isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                              )}>
                                {isTransfer ? <ArrowLeftRight className="h-4 w-4" /> : isPositive ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                              </div>
                              <div className="space-y-0.5">
                                <p className="text-[11px] font-[1000] text-neutral-900 uppercase tracking-tight">
                                  {isTransfer && t.otherGoalName ? (isPositive ? `Depuis ${t.otherGoalName}` : `Vers ${t.otherGoalName}`) : (isPositive ? 'Versement' : 'Retrait')}
                                </p>
                                <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-widest">
                                  {format(new Date(t.timestamp), 'dd MMM • HH:mm', { locale: fr })}
                                </p>
                              </div>
                            </div>
                            <p className={cn(
                              "text-base font-[1000] tracking-tighter",
                              isTransfer ? "text-neutral-900" : isPositive ? 'text-emerald-600' : 'text-rose-600'
                            )}>
                              {(isPositive && !isTransfer ? '+' : isTransfer ? '' : '-') + Math.abs(Math.round(t.amount)).toLocaleString()} <span className="text-[10px] font-bold opacity-30">{currency}</span>
                            </p>
                          </motion.div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                )}
              </div>
            </div>

            <Button 
              variant="ghost" 
              onClick={() => {
                if(confirm("Supprimer définitivement ce projet ?")) {
                  deleteGoal(goal.id);
                  router.push('/projects');
                }
              }}
              className="w-full text-rose-500 active:text-rose-600 active:bg-rose-50 rounded-2xl h-14 font-black uppercase tracking-widest text-[10px]"
            >
              <Trash2 className="mr-2 h-4 w-4" /> Supprimer le projet
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
