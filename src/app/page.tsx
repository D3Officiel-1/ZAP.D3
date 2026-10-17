'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  PiggyBank, 
  Wallet, 
  ChevronRight, 
  Target,
  Calendar as CalendarIcon,
  Heart,
  Plane,
  Home,
  Briefcase,
  Sparkles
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

const CATEGORY_ICONS: Record<string, any> = {
  'Personnel': Heart,
  'Voyage': Plane,
  'Maison': Home,
  'Business': Briefcase,
  'Autre': Sparkles,
};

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
      className="space-y-6"
    >
      <div className="orange-gradient rounded-[32px] p-6 text-white shadow-2xl relative border border-white/20 overflow-hidden">
        {/* Effet de brillance en fond */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-white/20 blur-[60px] rounded-full" />
        
        <div className="relative z-10 flex justify-between items-start mb-6">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50">Fortune Épargnée</p>
            <div className="flex items-baseline gap-2">
              <h2 className="text-4xl font-[1000] tracking-tighter tabular-nums leading-none">
                {totalSaved.toLocaleString()}
              </h2>
              <span className="text-[11px] font-black text-white/40 uppercase tracking-widest">FCFA</span>
            </div>
          </div>
          <div className="h-10 w-10 ios-glass rounded-[14px] flex items-center justify-center border-white/30 shadow-lg">
            <Wallet className="h-5 w-5 text-white" />
          </div>
        </div>
        
        <div className="relative z-10 ios-glass rounded-2xl p-4 border-white/20">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-white/80">Progression Globale</span>
            <span className="text-xs font-[1000] tabular-nums">{Math.round(overallProgress)}%</span>
          </div>
          <div className="relative h-2 w-full bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, overallProgress)}%` }}
              className="h-full bg-white rounded-full shadow-[0_0_12px_rgba(255,255,255,0.5)]"
            />
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex justify-between items-center px-1">
           <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Portefeuille Projets</p>
           <span className="text-[9px] font-bold text-neutral-300 uppercase tracking-tighter">{goals.length} Actifs</span>
        </div>
        
        {goals.length === 0 ? (
          <div className="py-16 text-center ios-glass rounded-[40px] border border-dashed border-neutral-200">
            <PiggyBank className="h-10 w-10 text-neutral-200 mx-auto mb-4" />
            <p className="text-[11px] font-black text-neutral-400 uppercase tracking-widest">Lance ton premier défi</p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => (
              <GoalCompactCard 
                key={goal.id} 
                goal={goal} 
                onUpdate={updateAmount}
              />
            ))}
          </div>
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
  const Icon = CATEGORY_ICONS[goal.category] || Target;

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className="ios-glass rounded-[28px] p-5 border-white/60 shadow-sm relative overflow-hidden group transition-all duration-300 active:bg-orange-500/[0.03]"
    >
      <div className="flex justify-between items-center mb-4">
        <div 
          className="flex gap-4 items-center cursor-pointer flex-1"
          onClick={() => router.push(`/goal/${goal.id}`)}
        >
          <div className="h-11 w-11 rounded-[18px] bg-orange-500/5 flex items-center justify-center border border-orange-500/10 group-hover:bg-orange-500 group-hover:text-white transition-all duration-500 shadow-sm">
            <Icon className="h-5 w-5 transition-transform duration-500 group-hover:scale-110" />
          </div>
          <div className="overflow-hidden space-y-0.5">
            <h4 className="font-[1000] text-base tracking-tight leading-none text-neutral-900 truncate">
              {goal.name}
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-orange-500/60">
                {goal.category}
              </span>
              {goal.targetDate && (
                <div className="flex items-center gap-1 text-[8px] font-black uppercase text-neutral-400">
                  <span className="h-1 w-1 rounded-full bg-neutral-200" />
                  <span>{format(new Date(goal.targetDate), 'd MMM yy', { locale: fr })}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="text-right pl-4">
          <p className="text-lg font-[1000] tracking-tighter leading-none text-neutral-900">
            {goal.currentAmount.toLocaleString()}
            <span className="text-[10px] font-medium opacity-20 ml-1">F</span>
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div 
          className="relative h-1.5 w-full bg-neutral-100/50 rounded-full overflow-hidden cursor-pointer"
          onClick={() => router.push(`/goal/${goal.id}`)}
        >
           <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            className="h-full bg-orange-500 rounded-full"
           />
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {[5000, 10000].map(amt => (
              <button 
                key={amt}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdate(goal.id, amt);
                  toast({ title: `+${amt.toLocaleString()} F` });
                }}
                className="h-7 px-3 rounded-xl bg-orange-500 text-white text-[9px] font-black shadow-lg shadow-orange-500/20 active:scale-90 transition-transform"
              >
                +{amt/1000}k
              </button>
            ))}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-[12px] ios-glass border-neutral-100 active:scale-90 transition-transform">
                <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[40px] p-8 max-w-[90vw] border-none shadow-3xl bg-white/95 backdrop-blur-2xl [&>button]:hidden">
              <DialogHeader className="mb-6">
                 <DialogTitle className="text-2xl font-[1000] tracking-tighter flex items-center gap-3">
                    <div className="h-10 w-10 rounded-[14px] bg-orange-500/10 flex items-center justify-center">
                       <Icon className="h-5 w-5 text-orange-500" />
                    </div>
                    {goal.name}
                 </DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <div className="space-y-2">
                  <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 text-center">Montant de la transaction</p>
                  <Input 
                    type="number" 
                    placeholder="Somme en FCFA" 
                    value={updateVal}
                    onChange={e => setUpdateVal(e.target.value)}
                    className="rounded-[22px] h-16 px-6 text-xl font-black text-center bg-neutral-50/50 border-none shadow-inner focus-visible:ring-orange-500/20 tabular-nums"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    className="rounded-[22px] font-black h-16 shadow-xl shadow-orange-500/20 text-md"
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
                    className="rounded-[22px] font-black h-16 bg-neutral-50/50 border-none text-md"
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
                  className="w-full text-orange-500 font-black h-12 rounded-[18px] hover:bg-orange-50/50 transition-colors uppercase tracking-widest text-[10px]"
                  onClick={() => router.push(`/goal/${goal.id}`)}
                >
                  Détails complets du projet
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </motion.div>
  );
}
