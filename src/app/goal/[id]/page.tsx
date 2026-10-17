'use client';

import React, { use, useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  Zap,
  CalendarDays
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
    updateAmount, 
    deleteGoal, 
    isLoaded 
  } = useSavingsGoals();

  // Scroll animations linked to the container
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
        <Button variant="ghost" onClick={() => router.push('/')} className="mt-4">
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

  // Real-time calculation logic
  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
  const dailyTarget = (daysLeft && daysLeft > 0) ? Math.ceil(remainingAmount / daysLeft) : null;

  // SVG Circle Constants for a real functional progress ring
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clampedProgress / 100) * circumference;

  const handleDelete = () => {
    deleteGoal(goal.id);
    toast({ title: "Projet supprimé" });
    router.push('/');
  };

  return (
    <div className="h-dvh w-full bg-white overflow-hidden select-none font-sans relative">
      
      {/* PORTRAIT: STICKY COMPACT HEADER */}
      <motion.div 
        style={{ opacity: compactHeaderOpacity, y: compactHeaderY }}
        className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/80 backdrop-blur-xl border-b border-neutral-100 flex items-center px-5 landscape:hidden pointer-events-none"
      >
        <div className="flex-1 text-center">
          <p className="text-[10px] font-[1000] uppercase tracking-widest text-neutral-900">{goal.name}</p>
          <div className="flex items-center justify-center gap-2 mt-1">
            <div className="h-1 w-24 bg-neutral-100 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${clampedProgress}%` }}
                className="h-full bg-orange-500" 
                transition={{ duration: 1 }}
              />
            </div>
            <span className="text-[9px] font-black text-orange-500">{Math.round(progress)}%</span>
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
                  strokeWidth="2.5" 
                  className="text-neutral-50" 
                />
                <motion.circle 
                  cx="50" cy="50" r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="3.5" 
                  className="text-orange-500"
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
                <span className="text-3xl font-[1000] tracking-tighter tabular-nums text-neutral-900">{goal.currentAmount.toLocaleString()}</span>
                <span className="text-[9px] font-black text-neutral-300 uppercase tracking-widest leading-none">FCFA</span>
              </div>
              <p className="text-[8px] font-bold text-neutral-400 uppercase tracking-widest opacity-80">Objectif: {goal.targetAmount.toLocaleString()} F</p>
            </div>
          </div>
        </div>

        {/* UNIQUE SCROLLABLE CONTAINER */}
        <div 
          ref={containerRef}
          className="flex-1 overflow-y-auto overscroll-none hide-scrollbar bg-white h-full"
        >
          {/* Portrait Hero */}
          <motion.div 
            style={{ opacity: headerOpacity, scale: headerScale }}
            className="portrait:pt-16 portrait:pb-12 portrait:px-6 landscape:hidden flex flex-col items-center text-center"
          >
            <h1 className="text-4xl font-[1000] tracking-tighter text-neutral-900 mb-8">{goal.name}</h1>
            
            <div className="relative h-48 w-48 flex items-center justify-center mb-8">
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full -rotate-90">
                <circle 
                  cx="50" cy="50" r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  className="text-neutral-50" 
                />
                <motion.circle 
                  cx="50" cy="50" r={radius} 
                  fill="transparent" 
                  stroke="currentColor" 
                  strokeWidth="3" 
                  className="text-orange-500"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ duration: 2, ease: [0.23, 1, 0.32, 1] }}
                  strokeLinecap="round"
                />
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-6xl font-[1000] text-neutral-900 tracking-tighter">
                  {Math.round(progress)}<span className="text-xl opacity-20">%</span>
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-baseline justify-center gap-1.5">
                <span className="text-3xl font-[1000] tracking-tighter tabular-nums text-neutral-900">{goal.currentAmount.toLocaleString()}</span>
                <span className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">FCFA</span>
              </div>
              <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Cible: {goal.targetAmount.toLocaleString()} F</p>
            </div>
          </motion.div>

          {/* MAIN CONTENT AREA */}
          <div className="max-w-xl mx-auto portrait:px-6 portrait:pb-24 landscape:p-12 space-y-10">
            
            {/* Quick Stats (Bento) */}
            <div className="grid grid-cols-2 gap-4">
              <motion.div 
                whileHover={{ y: -4 }}
                className="relative overflow-hidden ios-glass p-6 rounded-[32px] border-white/60 shadow-lg space-y-3 group cursor-default"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <Zap className="h-12 w-12 text-orange-500" />
                </div>
                <div className="space-y-1 relative z-10">
                  <div className="flex items-center gap-2 text-orange-500">
                    <Zap className="h-3.5 w-3.5 stroke-[3]" />
                    <span className="text-[8px] font-black uppercase tracking-[0.2em]">Effort quotidien</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <p className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">
                      {dailyTarget ? dailyTarget.toLocaleString() : remainingAmount.toLocaleString()}
                    </p>
                    <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">
                      {dailyTarget ? 'F / jour' : 'F restants'}
                    </span>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                whileHover={{ y: -4 }}
                className="relative overflow-hidden ios-glass p-6 rounded-[32px] border-white/60 shadow-lg space-y-3 group cursor-default"
              >
                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                  <CalendarDays className="h-12 w-12 text-emerald-500" />
                </div>
                <div className="space-y-1 relative z-10">
                  <div className="flex items-center gap-2 text-emerald-500">
                    <CalendarDays className="h-3.5 w-3.5 stroke-[3]" />
                    <span className="text-[8px] font-black uppercase tracking-[0.2em]">Temps restant</span>
                  </div>
                  <div className="flex items-baseline gap-1">
                    <p className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">
                      {daysLeft !== null 
                        ? (daysLeft > 0 ? daysLeft : '0')
                        : '∞'}
                    </p>
                    <span className="text-[9px] font-black text-neutral-400 uppercase tracking-widest">
                      {daysLeft !== null ? 'jours' : 'illimité'}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>

            {/* ACTION CENTER */}
            <div className="ios-glass p-8 rounded-[40px] border-white/60 shadow-2xl space-y-8 relative overflow-hidden group">
              <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-500/5 blur-3xl rounded-full" />
              
              <div className="text-center space-y-2 relative z-10">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400">Montant</p>
                <div className="flex items-baseline justify-center gap-2">
                  <Input 
                    type="number" 
                    placeholder="0" 
                    value={updateVal}
                    onChange={e => setUpdateVal(e.target.value)}
                    className="w-full max-w-[200px] bg-transparent border-none text-5xl font-[1000] tracking-tighter text-center focus-visible:ring-0 placeholder:text-neutral-100 tabular-nums h-auto p-0"
                  />
                  <span className="text-xs font-black text-neutral-300 uppercase tracking-widest">FCFA</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 relative z-10">
                {[5000, 10000, 25000].map(amt => (
                  <Button 
                    key={amt}
                    onClick={() => setUpdateVal(amt.toString())}
                    variant="outline"
                    className="h-12 rounded-2xl bg-white/50 border-neutral-100 hover:bg-orange-500 hover:text-white hover:border-orange-500 transition-all text-[10px] font-black uppercase tracking-widest shadow-sm"
                  >
                    +{amt/1000}k
                  </Button>
                ))}
              </div>

              <div className="flex gap-4 relative z-10">
                <Button 
                  onClick={() => {
                    if (!updateVal) return;
                    const val = parseFloat(updateVal);
                    updateAmount(goal.id, val);
                    toast({ title: `Versement de ${val.toLocaleString()} F` });
                    setUpdateVal('');
                  }}
                  className="flex-1 h-16 rounded-[28px] orange-gradient shadow-xl shadow-orange-500/20 text-xs font-black uppercase tracking-[0.2em]"
                >
                  <ArrowUpRight className="mr-2 h-5 w-5" /> Verser
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => {
                    if (!updateVal) return;
                    const val = parseFloat(updateVal);
                    updateAmount(goal.id, -val);
                    toast({ title: `Retrait de ${val.toLocaleString()} F` });
                    setUpdateVal('');
                  }}
                  className="h-16 w-16 rounded-[28px] border-neutral-100 bg-white hover:bg-rose-50 hover:text-rose-500 hover:border-rose-100 transition-all flex items-center justify-center shadow-sm"
                >
                  <ArrowDownLeft className="h-6 w-6" />
                </Button>
              </div>
            </div>

            {/* Transaction Timeline */}
            <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400 text-center">Historique</h3>
              <div className="space-y-3">
                {goalTransactions.length === 0 ? (
                  <div className="py-20 text-center border-2 border-dashed border-neutral-100 rounded-[40px]">
                    <p className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.3em]">Aucune activité</p>
                  </div>
                ) : (
                  goalTransactions.map((t) => (
                    <motion.div 
                      layout
                      key={t.id} 
                      className="bg-neutral-50 p-4 rounded-[24px] border border-neutral-100/50 flex items-center justify-between group shadow-sm"
                    >
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "h-10 w-10 rounded-2xl flex items-center justify-center shadow-sm",
                          t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                        )}>
                          {t.amount > 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-[1000] text-neutral-900 uppercase tracking-tight">
                            {t.amount > 0 ? 'Versement' : 'Retrait'}
                          </p>
                          <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-widest">
                            {format(new Date(t.timestamp), 'dd MMM • HH:mm', { locale: fr })}
                          </p>
                        </div>
                      </div>
                      <p className={cn(
                        "text-base font-[1000] tracking-tighter",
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
                className="w-full text-rose-500 font-black h-14 rounded-[24px] hover:bg-rose-50 hover:text-rose-600 text-[10px] uppercase tracking-[0.3em]"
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
