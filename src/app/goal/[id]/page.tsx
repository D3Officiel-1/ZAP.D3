#'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2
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
  const { 
    goals, 
    transactions, 
    updateAmount, 
    deleteGoal, 
    isLoaded 
  } = useSavingsGoals();

  if (!isLoaded) return null;

  const goal = goals.find(g => g.id === id);
  const goalTransactions = transactions.filter(t => t.goalId === id);

  if (!goal) {
    return (
      <div className="h-dvh flex flex-col items-center justify-center py-20 text-center bg-white">
        <p className="text-sm font-bold text-neutral-400">Projet introuvable</p>
        <Button variant="ghost" onClick={() => router.push('/')} className="mt-4">
          Retour à l'accueil
        </Button>
      </div>
    );
  }

  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  
  const daysLeft = goal.targetDate 
    ? differenceInDays(new Date(goal.targetDate), new Date()) 
    : null;

  const handleDelete = () => {
    deleteGoal(goal.id);
    toast({ title: "Projet supprimé" });
    router.push('/');
  };

  return (
    <div className="h-dvh w-full bg-white overflow-hidden overscroll-none select-none">
      <div className="flex flex-col landscape:flex-row h-full w-full overflow-hidden">
        
        {/* SECTION GAUCHE / HERO COMPACT */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full landscape:w-[35%] p-6 landscape:p-10 flex flex-col justify-center bg-white relative shrink-0 border-b landscape:border-b-0 landscape:border-r border-neutral-100"
        >
          <div className="space-y-5 flex flex-col items-center landscape:items-start max-w-sm mx-auto landscape:mx-0">
            <div className="space-y-0.5 text-center landscape:text-left">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300">Mon Objectif</p>
              <h1 className="text-3xl landscape:text-5xl font-[1000] tracking-tighter leading-none text-neutral-900 break-words">
                {goal.name}
              </h1>
            </div>

            <div className="relative h-40 w-40 landscape:h-52 landscape:w-52 flex items-center justify-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90">
                <circle
                  cx="50%"
                  cy="50%"
                  r="46%"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-neutral-50"
                />
                <circle
                  cx="50%"
                  cy="50%"
                  r="46%"
                  fill="transparent"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  className="text-orange-500"
                  strokeDasharray="289"
                  strokeDashoffset={289 - (289 * Math.min(100, progress)) / 100}
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dashoffset 2s cubic-bezier(0.23, 1, 0.32, 1)' }}
                />
              </svg>
              <div className="flex flex-col items-center">
                <span className="text-4xl landscape:text-6xl font-[1000] text-neutral-900 tracking-tighter">
                  {Math.round(progress)}<span className="text-xl landscape:text-2xl opacity-20">%</span>
                </span>
              </div>
            </div>

            <div className="w-full space-y-1 text-center landscape:text-left">
              <div className="flex items-baseline justify-center landscape:justify-start gap-1.5">
                <span className="text-2xl landscape:text-3xl font-[1000] tracking-tighter tabular-nums text-neutral-900">
                  {goal.currentAmount.toLocaleString()}
                </span>
                <span className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">FCFA</span>
              </div>
              <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">
                Cible: {goal.targetAmount.toLocaleString()} F
              </p>
            </div>
          </div>
        </motion.div>

        {/* SECTION DROITE / CONTENU & HISTORIQUE */}
        <div className="flex-1 p-6 landscape:p-10 overflow-y-auto overscroll-contain hide-scrollbar bg-neutral-50/20">
          <div className="max-w-xl mx-auto space-y-10 pb-12">
            
            {/* Bento-style Info Cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white p-5 rounded-[28px] border border-neutral-100/60 shadow-sm space-y-1">
                <div className="flex items-center gap-2 text-neutral-400">
                  <Clock className="h-3.5 w-3.5" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Échéance</span>
                </div>
                <p className="text-base font-[1000] tracking-tight text-neutral-900">
                  {daysLeft !== null 
                    ? (daysLeft > 0 ? `${daysLeft} jours` : 'Terminé')
                    : 'Libre'}
                </p>
              </div>
              <div className="bg-white p-5 rounded-[28px] border border-neutral-100/60 shadow-sm space-y-1">
                <div className="flex items-center gap-2 text-neutral-400">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span className="text-[8px] font-black uppercase tracking-widest">Progression</span>
                </div>
                <p className="text-base font-[1000] tracking-tight text-neutral-900">{goalTransactions.length} étapes</p>
              </div>
            </div>

            {/* Quick Savings Actions */}
            <div className="space-y-5">
              <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400 px-1">Alimenter le projet</p>
              <div className="grid grid-cols-3 gap-3">
                {[2000, 5000, 10000].map(amt => (
                  <Button 
                    key={amt}
                    onClick={() => {
                      updateAmount(goal.id, amt);
                      toast({ title: `+${amt.toLocaleString()} F ajouté` });
                    }}
                    variant="outline"
                    className="h-16 rounded-[24px] flex flex-col items-center justify-center gap-0.5 border-neutral-100 bg-white hover:bg-orange-500 hover:text-white hover:border-orange-500 group transition-all duration-500 shadow-sm"
                  >
                    <span className="text-[8px] font-black opacity-30 group-hover:opacity-100 uppercase tracking-widest">AJOUTER</span>
                    <span className="text-lg font-[1000] tracking-tighter">{amt/1000}k</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Transaction Timeline */}
            <div className="space-y-5">
              <div className="flex justify-between items-center px-1">
                <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400">Historique</p>
              </div>
              <div className="space-y-2.5">
                {goalTransactions.length === 0 ? (
                  <div className="py-16 text-center border-2 border-dashed border-neutral-100 rounded-[32px]">
                    <p className="text-[9px] font-black text-neutral-300 uppercase tracking-[0.2em]">Aucun mouvement</p>
                  </div>
                ) : (
                  goalTransactions.map((t) => (
                    <motion.div 
                      layout
                      key={t.id} 
                      className="bg-white p-3 pr-5 rounded-[20px] border border-neutral-100/50 flex items-center justify-between group shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center transition-colors",
                          t.amount > 0 ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'
                        )}>
                          {t.amount > 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[11px] font-[1000] text-neutral-900 uppercase tracking-tight">
                            {t.amount > 0 ? 'Dépôt' : 'Retrait'}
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
                        {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString()} <span className="text-[9px] font-bold opacity-30">F</span>
                      </p>
                    </motion.div>
                  ))
                )}
              </div>
            </div>

            {/* Danger Area */}
            <div className="pt-8">
              <Button 
                variant="ghost" 
                onClick={handleDelete}
                className="w-full text-rose-500 font-black h-14 rounded-[24px] hover:bg-rose-50 hover:text-rose-600 border border-transparent hover:border-rose-100 transition-all text-[9px] uppercase tracking-widest"
              >
                <Trash2 className="h-3.5 w-3.5 mr-2" /> Supprimer ce projet
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
