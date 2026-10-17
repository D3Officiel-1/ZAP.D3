'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  Target, 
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
import { Progress } from '@/components/ui/progress';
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
      {/* Layout adaptatif fixe sans rebond global */}
      <div className="flex flex-col landscape:flex-row h-full w-full overflow-hidden">
        
        {/* SECTION GAUCHE / HEADER - Toujours visible et stable */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full landscape:w-[35%] p-6 landscape:p-10 flex flex-col justify-center bg-white relative landscape:border-r border-neutral-50 shrink-0"
        >
          {/* Bouton retour subtil pour paysage */}
          <button 
            onClick={() => router.push('/')}
            className="hidden landscape:flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-neutral-300 hover:text-orange-500 transition-colors absolute top-10 left-10"
          >
            <ChevronLeft className="h-4 w-4" /> Retour
          </button>

          <div className="space-y-6 landscape:space-y-10">
            <div className="space-y-2">
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500/40">PROJET ACTUEL</p>
              <h1 className="text-4xl landscape:text-5xl font-[1000] tracking-tighter leading-none text-neutral-900 break-words">
                {goal.name}
              </h1>
            </div>

            <div className="flex items-center gap-6">
              <div className="relative h-24 w-24 landscape:h-32 landscape:w-32 flex items-center justify-center shrink-0">
                <svg className="absolute inset-0 h-full w-full -rotate-90">
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-neutral-50"
                  />
                  <circle
                    cx="50%"
                    cy="50%"
                    r="45%"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-orange-500"
                    strokeDasharray="283"
                    strokeDashoffset={283 - (283 * Math.min(100, progress)) / 100}
                    strokeLinecap="round"
                    style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                  />
                </svg>
                <div className="flex flex-col items-center">
                  <span className="text-xl landscape:text-2xl font-[1000] text-neutral-900 tracking-tighter">
                    {Math.round(progress)}%
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Total Épargné</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl landscape:text-3xl font-[1000] tracking-tighter tabular-nums text-neutral-900">
                    {goal.currentAmount.toLocaleString()}
                  </span>
                  <span className="text-[10px] font-black text-neutral-300">F</span>
                </div>
                <p className="text-[10px] font-bold text-neutral-400">sur {goal.targetAmount.toLocaleString()} F</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* SECTION DROITE / CONTENU - Défilement isolé (Native-like) */}
        <div className="flex-1 p-6 landscape:p-10 overflow-y-auto overscroll-contain hide-scrollbar space-y-8 pb-10">
          
          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-4">
            <div className="ios-glass p-5 rounded-[28px] border-neutral-100 bg-neutral-50/30 space-y-1">
              <div className="flex items-center gap-2 text-neutral-400">
                <Clock className="h-3.5 w-3.5" />
                <span className="text-[9px] font-black uppercase tracking-widest">Échéance</span>
              </div>
              <p className="text-lg font-[1000] tracking-tight text-neutral-900">
                {daysLeft !== null 
                  ? (daysLeft > 0 ? `${daysLeft} jours` : 'Terminé')
                  : 'Libre'}
              </p>
            </div>
            <div className="ios-glass p-5 rounded-[28px] border-neutral-100 bg-neutral-50/30 space-y-1">
              <div className="flex items-center gap-2 text-neutral-400">
                <TrendingUp className="h-3.5 w-3.5" />
                <span className="text-[9px] font-black uppercase tracking-widest">Activité</span>
              </div>
              <p className="text-lg font-[1000] tracking-tight text-neutral-900">{goalTransactions.length} étapes</p>
            </div>
          </div>

          {/* Actions rapides */}
          <div className="space-y-4">
            <div className="flex justify-between items-center px-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Alimenter le projet</p>
              <div className="h-px flex-1 bg-neutral-50 mx-4 hidden landscape:block" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[2000, 5000, 10000].map(amt => (
                <Button 
                  key={amt}
                  onClick={() => {
                    updateAmount(goal.id, amt);
                    toast({ title: `+${amt.toLocaleString()} F ajouté` });
                  }}
                  variant="outline"
                  className="h-16 rounded-[24px] flex flex-col items-center justify-center gap-0.5 border-neutral-100 bg-white hover:bg-orange-500 hover:text-white hover:border-orange-500 group transition-all duration-300 shadow-sm"
                >
                  <span className="text-[8px] font-black opacity-40 group-hover:opacity-100 uppercase tracking-widest">AJOUTER</span>
                  <span className="text-base font-[1000] tracking-tighter">{amt/1000}k <span className="text-[9px] font-bold opacity-30 uppercase">F</span></span>
                </Button>
              ))}
            </div>
          </div>

          {/* Historique */}
          <div className="space-y-5">
            <div className="flex justify-between items-center px-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Parcours</p>
              <span className="text-[9px] font-bold text-neutral-300 uppercase">Mouvements</span>
            </div>
            <div className="space-y-3">
              {goalTransactions.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-neutral-50 rounded-[32px]">
                  <p className="text-[10px] font-black text-neutral-300 uppercase tracking-[0.2em]">Aucun mouvement</p>
                </div>
              ) : (
                goalTransactions.map((t) => (
                  <motion.div 
                    layout
                    key={t.id} 
                    className="flex items-center justify-between p-2 rounded-2xl active:bg-neutral-50 transition-colors group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center transition-colors",
                        t.amount > 0 ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'
                      )}>
                        {t.amount > 0 ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-xs font-[1000] text-neutral-800 uppercase tracking-tight">
                          {t.amount > 0 ? 'Dépôt' : 'Retrait'}
                        </p>
                        <p className="text-[9px] text-neutral-400 font-bold uppercase tracking-widest">
                          {format(new Date(t.timestamp), 'dd MMMM HH:mm', { locale: fr })}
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
          <div className="pt-6">
            <Button 
              variant="ghost" 
              onClick={handleDelete}
              className="w-full text-rose-500 font-black h-14 rounded-[24px] hover:bg-rose-50 hover:text-rose-600 border border-transparent hover:border-rose-100 transition-all text-[10px] uppercase tracking-widest"
            >
              <Trash2 className="h-3.5 w-3.5 mr-2" /> Supprimer ce projet
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
