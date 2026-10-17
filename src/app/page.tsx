'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  PiggyBank, 
  Wallet, 
  ChevronRight, 
  Target,
  Calendar as CalendarIcon
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useSavingsGoals, SavingsGoal } from '@/lib/savings-store';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function HomePage() {
  const { 
    goals, 
    updateAmount, 
    deleteGoal, 
    totalSaved, 
    totalTarget, 
    isLoaded 
  } = useSavingsGoals();
  
  if (!isLoaded) return null;

  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-5"
    >
      <div className="orange-gradient rounded-[28px] p-5 text-white shadow-xl relative border border-white/20">
        <div className="relative z-10 flex justify-between items-start mb-4">
          <div className="space-y-0.5">
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/60">Épargne Totale</p>
            <div className="flex items-baseline gap-1.5">
              <h2 className="text-3xl font-[1000] tracking-tighter tabular-nums leading-none">
                {totalSaved.toLocaleString()}
              </h2>
              <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">FCFA</span>
            </div>
          </div>
          <div className="h-8 w-8 ios-glass rounded-lg flex items-center justify-center border-white/30 shadow-lg">
            <Wallet className="h-4 w-4 text-white" />
          </div>
        </div>
        <div className="relative z-10 ios-glass rounded-xl p-3 border-white/20">
          <div className="flex justify-between items-end mb-1.5">
            <span className="text-[11px] font-black tracking-tight">{Math.round(overallProgress)}% de l'objectif</span>
          </div>
          <div className="relative h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, overallProgress)}%` }}
              className="h-full bg-white rounded-full"
            />
          </div>
        </div>
      </div>

      <section className="space-y-2.5">
        <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 px-1">Mes Projets</p>
        {goals.length === 0 ? (
          <div className="py-10 text-center ios-glass rounded-[28px] border border-dashed border-neutral-200">
            <PiggyBank className="h-6 w-6 text-neutral-200 mx-auto mb-2" />
            <p className="text-[10px] font-bold text-neutral-400">Aucun projet actif</p>
          </div>
        ) : (
          goals.map((goal) => (
            <GoalCompactCard 
              key={goal.id} 
              goal={goal} 
              onUpdate={updateAmount}
            />
          ))
        )}
      </section>
    </motion.div>
  );
}

function GoalCompactCard({ 
  goal, 
  onUpdate 
}: { 
  goal: SavingsGoal; 
  onUpdate: (id: string, amt: number) => void;
}) {
  const router = useRouter();
  const [updateVal, setUpdateVal] = useState('');
  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const { toast } = useToast();

  return (
    <motion.div
      layout
      className="ios-glass rounded-2xl p-4 border-white/60 shadow-sm relative overflow-hidden group active:bg-orange-500/[0.02] transition-colors"
    >
      <div className="flex justify-between items-center mb-3">
        <div 
          className="flex gap-2.5 items-center cursor-pointer flex-1"
          onClick={() => router.push(`/goal/${goal.id}`)}
        >
          <div className="h-8 w-8 rounded-lg bg-orange-500/5 flex items-center justify-center border border-orange-500/10">
            <Target className="h-4 w-4 text-orange-500" />
          </div>
          <div className="overflow-hidden">
            <h4 className="font-black text-sm tracking-tight leading-none truncate">{goal.name}</h4>
            <div className="flex items-center gap-1.5 mt-1">
              <span className="text-[7px] font-black uppercase tracking-widest text-neutral-400">
                {goal.category}
              </span>
              {goal.targetDate && (
                <>
                  <span className="h-0.5 w-0.5 rounded-full bg-neutral-300" />
                  <div className="flex items-center gap-0.5">
                    <CalendarIcon className="h-[7px] w-[7px] text-neutral-400" />
                    <span className="text-[7px] font-black uppercase tracking-widest text-neutral-400">
                      {format(new Date(goal.targetDate), 'd MMM yy', { locale: fr })}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="text-right pl-2">
          <p className="text-md font-[1000] tracking-tighter leading-none">
            {goal.currentAmount.toLocaleString()} <span className="text-[9px] font-medium opacity-30">F</span>
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div 
          className="relative h-1 w-full bg-neutral-100/50 rounded-full overflow-hidden cursor-pointer"
          onClick={() => router.push(`/goal/${goal.id}`)}
        >
           <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            className="h-full bg-orange-500 rounded-full"
           />
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-1.5">
            {[5000, 10000].map(amt => (
              <button 
                key={amt}
                onClick={() => {
                  onUpdate(goal.id, amt);
                  toast({ title: `+${amt.toLocaleString()} F` });
                }}
                className="h-6 px-2.5 rounded-lg bg-orange-500/10 text-orange-600 text-[8px] font-black active:scale-95 transition-transform"
              >
                +{amt/1000}k
              </button>
            ))}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-6 w-6 rounded-lg ios-glass border-neutral-100">
                <ChevronRight className="h-3 w-3 text-neutral-400" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[32px] p-6 max-w-[85vw] border-none shadow-2xl">
              <DialogHeader className="mb-4">
                 <DialogTitle className="text-lg font-[1000] tracking-tighter flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-orange-500/10 flex items-center justify-center">
                       <Target className="h-3 w-3 text-orange-500" />
                    </div>
                    Action Rapide
                 </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <p className="text-xs font-bold text-neutral-500 text-center">Ajuster le montant de "{goal.name}"</p>
                <Input 
                  type="number" 
                  placeholder="Montant (FCFA)" 
                  value={updateVal}
                  onChange={e => setUpdateVal(e.target.value)}
                  className="rounded-xl h-12 px-4 text-md font-bold bg-neutral-50/50 border-none shadow-none focus-visible:ring-orange-500/20"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    className="rounded-xl font-black h-12 shadow-lg shadow-orange-500/20"
                    onClick={() => {
                      if (!updateVal) return;
                      onUpdate(goal.id, parseFloat(updateVal));
                      setUpdateVal('');
                    }}
                  >
                    Verser
                  </Button>
                  <Button 
                    variant="outline"
                    className="rounded-xl font-black h-12 bg-neutral-50/50 border-none"
                    onClick={() => {
                      if (!updateVal) return;
                      onUpdate(goal.id, -parseFloat(updateVal));
                      setUpdateVal('');
                    }}
                  >
                    Retirer
                  </Button>
                </div>
                <Button 
                  variant="ghost" 
                  className="w-full text-orange-500 font-black h-10 rounded-xl mt-2 hover:bg-orange-50"
                  onClick={() => router.push(`/goal/${goal.id}`)}
                >
                  Voir tous les détails
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </motion.div>
  );
}
