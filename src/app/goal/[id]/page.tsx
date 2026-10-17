'use client';

import React, { use } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  ChevronLeft, 
  Target, 
  Calendar as CalendarIcon, 
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Trash2,
  Heart,
  Plane,
  Home,
  Briefcase,
  Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavingsGoals } from '@/lib/savings-store';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const CATEGORY_ICONS: Record<string, any> = {
  'Personnel': Heart,
  'Voyage': Plane,
  'Maison': Home,
  'Business': Briefcase,
  'Autre': Sparkles,
};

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
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <p className="text-sm font-bold text-neutral-400">Projet introuvable</p>
        <Button variant="ghost" onClick={() => router.push('/')} className="mt-4">
          Retour à l'accueil
        </Button>
      </div>
    );
  }

  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const CategoryIcon = CATEGORY_ICONS[goal.category] || Target;
  
  const daysLeft = goal.targetDate 
    ? differenceInDays(new Date(goal.targetDate), new Date()) 
    : null;

  const handleDelete = () => {
    deleteGoal(goal.id);
    toast({ title: "Projet supprimé" });
    router.push('/');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-20"
    >
      {/* Super Header Radical */}
      <div className="relative pt-10 pb-6 overflow-hidden">
        {/* Aura de fond */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[200%] h-[300px] bg-gradient-to-b from-orange-500/10 to-transparent blur-[80px] -z-10" />
        
        <div className="flex flex-col items-center text-center space-y-4">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", damping: 12 }}
            className="h-16 w-16 rounded-[22px] bg-white shadow-xl shadow-orange-500/10 flex items-center justify-center border border-orange-100 relative"
          >
            <CategoryIcon className="h-7 w-7 text-orange-500" />
            <div className="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-orange-500 border-2 border-white" />
          </motion.div>
          
          <div className="space-y-1">
            <motion.p 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500/60"
            >
              {goal.category}
            </motion.p>
            <motion.h1 
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-5xl font-[1000] tracking-tighter leading-tight text-neutral-900"
            >
              {goal.name}
            </motion.h1>
          </div>
        </div>

        {/* Bouton retour flottant */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.back()}
          className="absolute top-8 left-0 rounded-full h-10 w-10 bg-white/60 backdrop-blur-md border border-neutral-100 shadow-sm active:scale-90 transition-transform"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
      </div>

      {/* Hero Card - Progress */}
      <div className="ios-glass rounded-[40px] p-8 border-white/60 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 opacity-[0.03]">
          <Target className="h-40 w-40" />
        </div>

        <div className="flex justify-between items-end mb-10 relative z-10">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Total épargné</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl font-[1000] tracking-tighter tabular-nums text-neutral-900">
                {goal.currentAmount.toLocaleString()}
              </h3>
              <span className="text-xs font-black text-neutral-300">FCFA</span>
            </div>
          </div>
          <div className="text-right">
            <div className="h-12 w-12 rounded-full border-4 border-orange-500/10 flex items-center justify-center relative">
               <span className="text-[10px] font-[1000]">{Math.round(progress)}%</span>
               <svg className="absolute inset-0 h-full w-full -rotate-90">
                  <circle
                    cx="24"
                    cy="24"
                    r="20"
                    fill="transparent"
                    stroke="currentColor"
                    strokeWidth="4"
                    className="text-orange-500"
                    strokeDasharray={125.6}
                    strokeDashoffset={125.6 - (125.6 * Math.min(100, progress)) / 100}
                    strokeLinecap="round"
                  />
               </svg>
            </div>
          </div>
        </div>

        <div className="space-y-5 relative z-10">
          <Progress value={progress} className="h-3 bg-neutral-100/50" />
          <div className="flex justify-between items-center">
            <div className="space-y-0.5">
              <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400">Objectif</p>
              <p className="text-sm font-black text-neutral-700">{goal.targetAmount.toLocaleString()} F</p>
            </div>
            <div className="text-right space-y-0.5">
              <p className="text-[9px] font-black uppercase tracking-widest text-orange-500/60">Reste à collecter</p>
              <p className="text-sm font-black text-orange-600">-{remaining.toLocaleString()} F</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="ios-glass p-5 rounded-[32px] border-white/60 space-y-2 group active:scale-95 transition-transform">
          <div className="flex items-center gap-2 text-neutral-400 group-active:text-orange-500 transition-colors">
            <Clock className="h-3.5 w-3.5" />
            <span className="text-[9px] font-black uppercase tracking-widest">Échéance</span>
          </div>
          <p className="text-md font-black tracking-tight text-neutral-900">
            {daysLeft !== null 
              ? (daysLeft > 0 ? `${daysLeft} jours` : 'Terminé')
              : 'Libre'}
          </p>
        </div>
        <div className="ios-glass p-5 rounded-[32px] border-white/60 space-y-2 group active:scale-95 transition-transform">
          <div className="flex items-center gap-2 text-neutral-400 group-active:text-orange-500 transition-colors">
            <TrendingUp className="h-3.5 w-3.5" />
            <span className="text-[9px] font-black uppercase tracking-widest">Activité</span>
          </div>
          <p className="text-md font-black tracking-tight text-neutral-900">{goalTransactions.length} étapes</p>
        </div>
      </div>

      {/* Actions de versement Radical */}
      <div className="space-y-4">
        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 px-1">Alimenter le projet</p>
        <div className="grid grid-cols-3 gap-3">
          {[2000, 5000, 10000].map(amt => (
            <Button 
              key={amt}
              onClick={() => {
                updateAmount(goal.id, amt);
                toast({ title: `+${amt.toLocaleString()} F ajouté` });
              }}
              variant="outline"
              className="h-16 rounded-[24px] flex flex-col items-center justify-center gap-1 border-neutral-100 bg-white shadow-sm hover:bg-orange-50/50 hover:border-orange-100 group transition-all"
            >
              <span className="text-[10px] font-black text-neutral-400 group-hover:text-orange-400">AJOUTER</span>
              <span className="text-sm font-[1000] text-neutral-900 group-hover:text-orange-600">{amt/1000}k <span className="text-[8px] font-bold opacity-30 uppercase tracking-tighter">F</span></span>
            </Button>
          ))}
        </div>
      </div>

      {/* Historique spécifique */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Parcours</p>
          <span className="text-[9px] font-bold text-neutral-300 uppercase">Derniers mouvements</span>
        </div>
        <div className="space-y-3">
          {goalTransactions.length === 0 ? (
            <div className="py-12 text-center ios-glass rounded-[32px] border-dashed border-neutral-200">
              <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">Le voyage commence ici</p>
            </div>
          ) : (
            goalTransactions.map((t) => (
              <div key={t.id} className="ios-glass px-5 py-4 rounded-[28px] flex items-center justify-between border-white/60 group active:bg-neutral-50/50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={cn(
                    "h-10 w-10 rounded-2xl flex items-center justify-center transition-colors",
                    t.amount > 0 ? 'bg-emerald-50 text-emerald-500' : 'bg-rose-50 text-rose-500'
                  )}>
                    {t.amount > 0 ? <ArrowUpRight className="h-5 w-5" /> : <ArrowDownLeft className="h-5 w-5" />}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-black text-neutral-800 uppercase tracking-tight">
                      {t.amount > 0 ? 'Dépôt' : 'Retrait'}
                    </p>
                    <p className="text-[8px] text-neutral-400 font-bold uppercase tracking-widest">
                      {format(new Date(t.timestamp), 'dd MMM HH:mm', { locale: fr })}
                    </p>
                  </div>
                </div>
                <p className={cn(
                  "text-md font-[1000] tracking-tighter",
                  t.amount > 0 ? 'text-emerald-600' : 'text-rose-600'
                )}>
                  {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString()} <span className="text-[10px] font-medium opacity-30">F</span>
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="pt-8 border-t border-neutral-100">
        <Button 
          variant="ghost" 
          onClick={handleDelete}
          className="w-full text-rose-500 font-black h-14 rounded-[24px] hover:bg-rose-50 hover:text-rose-600 border border-transparent hover:border-rose-100 transition-all"
        >
          <Trash2 className="h-4 w-4 mr-2" /> Supprimer ce projet
        </Button>
      </div>
    </motion.div>
  );
}
