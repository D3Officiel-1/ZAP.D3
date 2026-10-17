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
  Trash2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavingsGoals } from '@/lib/savings-store';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';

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
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-10"
    >
      {/* Header avec bouton retour */}
      <div className="flex items-center gap-3">
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => router.back()}
          className="rounded-full bg-white/80 border border-neutral-100 shadow-sm"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <h2 className="text-xl font-[1000] tracking-tighter truncate">{goal.name}</h2>
      </div>

      {/* Hero Card - Progress */}
      <div className="ios-glass rounded-[32px] p-6 border-white/60 shadow-xl overflow-hidden relative">
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <Target className="h-24 w-24" />
        </div>

        <div className="flex justify-between items-start mb-8 relative z-10">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-orange-500/70">Progression</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-4xl font-[1000] tracking-tighter tabular-nums">
                {Math.round(progress)}%
              </h3>
            </div>
          </div>
          <div className="text-right space-y-1">
            <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Cible</p>
            <p className="text-sm font-black tabular-nums">{goal.targetAmount.toLocaleString()} F</p>
          </div>
        </div>

        <div className="space-y-4 relative z-10">
          <Progress value={progress} className="h-3 bg-neutral-100/50" />
          <div className="flex justify-between text-[11px] font-bold text-neutral-500">
            <span>{goal.currentAmount.toLocaleString()} F épargnés</span>
            <span className="text-orange-600">{remaining.toLocaleString()} F restants</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3">
        <div className="ios-glass p-4 rounded-2xl border-white/60 space-y-1">
          <div className="flex items-center gap-2 text-neutral-400">
            <Clock className="h-3 w-3" />
            <span className="text-[9px] font-black uppercase tracking-widest">Échéance</span>
          </div>
          <p className="text-sm font-black tracking-tight">
            {daysLeft !== null 
              ? `${daysLeft} jours` 
              : 'Non définie'}
          </p>
        </div>
        <div className="ios-glass p-4 rounded-2xl border-white/60 space-y-1">
          <div className="flex items-center gap-2 text-neutral-400">
            <TrendingUp className="h-3 w-3" />
            <span className="text-[9px] font-black uppercase tracking-widest">Transactions</span>
          </div>
          <p className="text-sm font-black tracking-tight">{goalTransactions.length} entrées</p>
        </div>
      </div>

      {/* Actions de versement */}
      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 px-1">Actions rapides</p>
        <div className="grid grid-cols-3 gap-2">
          {[2000, 5000, 10000].map(amt => (
            <Button 
              key={amt}
              onClick={() => {
                updateAmount(goal.id, amt);
                toast({ title: `+${amt.toLocaleString()} F ajouté` });
              }}
              variant="outline"
              className="h-12 rounded-2xl font-black text-xs border-orange-100 bg-orange-50/30 text-orange-600 hover:bg-orange-50"
            >
              +{amt/1000}k
            </Button>
          ))}
        </div>
      </div>

      {/* Historique spécifique */}
      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 px-1">Historique du projet</p>
        <div className="space-y-2">
          {goalTransactions.length === 0 ? (
            <p className="text-[10px] font-bold text-neutral-300 text-center py-8">Aucun mouvement pour le moment</p>
          ) : (
            goalTransactions.map((t) => (
              <div key={t.id} className="ios-glass p-4 rounded-2xl flex items-center justify-between border-white/60">
                <div className="flex items-center gap-3">
                  <div className={`h-8 w-8 rounded-full flex items-center justify-center ${t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                    {t.amount > 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="text-[8px] text-neutral-400 font-bold uppercase">
                      {new Date(t.timestamp).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
                <p className={`text-sm font-[1000] tracking-tighter ${t.amount > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString()} F
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className="pt-4">
        <Button 
          variant="ghost" 
          onClick={handleDelete}
          className="w-full text-rose-500 font-black h-12 rounded-2xl hover:bg-rose-50 hover:text-rose-600"
        >
          <Trash2 className="h-4 w-4 mr-2" /> Supprimer définitivement le projet
        </Button>
      </div>
    </motion.div>
  );
}
