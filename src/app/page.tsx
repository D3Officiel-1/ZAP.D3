'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PiggyBank, 
  Wallet, 
  ChevronRight, 
  Trash2,
  TrendingUp,
  Target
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
import { NavigationDock } from '@/components/NavigationDock';

export default function IPhone12SavingsApp() {
  const { goals, addGoal, updateAmount, deleteGoal, totalSaved, totalTarget, isLoaded } = useSavingsGoals();
  const [activeTab, setActiveTab] = useState('home');
  const [greeting, setGreeting] = useState('Bonjour');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Bonjour');
    else if (hour < 18) setGreeting('Bon après-midi');
    else setGreeting('Bonsoir');
  }, []);

  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col min-h-screen text-neutral-900 portrait:pb-28 landscape:pr-28 safe-area-all bg-background selection:bg-orange-100 overflow-x-hidden">
      
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-40">
        <div className="absolute top-[-5%] right-[-5%] w-[50%] h-[50%] bg-orange-500/10 blur-[80px] rounded-full animate-float" />
        <div className="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] bg-orange-400/10 blur-[70px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header Compact - Optimisé iPhone 12 */}
      <header className="px-5 pt-8 pb-4">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-end"
        >
          <div className="space-y-0.5">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-orange-500/70">
              {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            </p>
            <h1 className="text-2xl font-[1000] tracking-tighter leading-none">
              {greeting}.
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="h-7 px-2.5 ios-glass rounded-full flex items-center gap-1.5 border-white/40 shadow-sm">
              <TrendingUp className="h-3 w-3 text-orange-500" />
              <span className="text-[9px] font-black tracking-tight">+12%</span>
            </div>
          </div>
        </motion.div>
      </header>

      {/* Main Content - iOS 27 Layout */}
      <main className="flex-1 px-5 portrait:space-y-5 landscape:flex landscape:gap-6 landscape:items-start">
        
        {/* Wallet Control Center (Fixed on left in Landscape) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="portrait:w-full landscape:w-[320px] landscape:sticky landscape:top-8 space-y-4"
        >
          <div className="orange-gradient rounded-[28px] p-5 text-white shadow-xl overflow-hidden relative border border-white/20">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-2xl animate-pulse-ring" />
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
            <div className="relative z-10 ios-glass rounded-xl p-3 border-white/20 shadow-inner">
              <div className="flex justify-between items-end mb-1.5">
                <div>
                  <p className="text-[7px] font-black uppercase tracking-[0.2em] text-white/50">Progression</p>
                  <p className="text-[11px] font-black tracking-tight">{totalTarget.toLocaleString()} cible</p>
                </div>
                <span className="text-xl font-[1000] tracking-tighter">{Math.round(overallProgress)}%</span>
              </div>
              <div className="relative h-2 w-full bg-white/15 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, overallProgress)}%` }}
                  transition={{ duration: 1.5 }}
                  className="h-full bg-white rounded-full shadow-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="ios-glass p-3 rounded-2xl border-white/60">
               <p className="text-[7px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-0.5">Reste</p>
               <p className="text-md font-[1000] tracking-tighter text-orange-500">
                 {Math.max(0, totalTarget - totalSaved).toLocaleString()} F
               </p>
            </div>
            <div className="ios-glass p-3 rounded-2xl border-white/60">
               <p className="text-[7px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-0.5">Objectifs</p>
               <p className="text-md font-[1000] tracking-tighter">
                 {goals.length} <span className="text-[9px] text-neutral-300 font-bold">Actifs</span>
               </p>
            </div>
          </div>
        </motion.div>

        {/* Goals Feed (Scrollable in Landscape) */}
        <section className="flex-1 space-y-2.5 portrait:pb-4 landscape:pt-0">
          <AnimatePresence mode="popLayout">
            {goals.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-10 text-center ios-glass rounded-[28px] border border-dashed border-neutral-200 flex flex-col items-center justify-center"
              >
                <PiggyBank className="h-6 w-6 text-neutral-200 mb-2" />
                <p className="text-[10px] font-bold text-neutral-400">Aucun projet en cours</p>
              </motion.div>
            ) : (
              goals.map((goal) => (
                <GoalCompactCard 
                  key={goal.id} 
                  goal={goal} 
                  onUpdate={updateAmount}
                  onDelete={deleteGoal}
                />
              ))
            )}
          </AnimatePresence>
        </section>
      </main>

      {/* Reusable Navigation Dock - Now orientation aware */}
      <NavigationDock 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        onAddGoal={addGoal}
      />
    </div>
  );
}

function GoalCompactCard({ 
  goal, 
  onUpdate, 
  onDelete 
}: { 
  goal: SavingsGoal; 
  onUpdate: (id: string, amt: number) => void;
  onDelete: (id: string) => void;
}) {
  const [updateVal, setUpdateVal] = useState('');
  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const { toast } = useToast();

  return (
    <motion.div
      layout
      className="ios-glass rounded-2xl p-4 border-white/60 shadow-sm relative overflow-hidden group active:bg-orange-500/[0.02] transition-colors"
    >
      <div className="flex justify-between items-center mb-3">
        <div className="flex gap-2.5 items-center">
          <div className="h-8 w-8 rounded-lg bg-orange-500/5 flex items-center justify-center border border-orange-500/10">
            <Target className="h-4 w-4 text-orange-500" />
          </div>
          <div>
            <h4 className="font-black text-sm tracking-tight leading-none">{goal.name}</h4>
            <span className="text-[7px] font-black uppercase tracking-widest text-neutral-400">
              {goal.category}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-md font-[1000] tracking-tighter leading-none">
            {goal.currentAmount.toLocaleString()} <span className="text-[9px] font-medium opacity-30">F</span>
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="relative h-1.5 w-full bg-neutral-100/50 rounded-full overflow-hidden">
           <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            className="h-full bg-orange-500 rounded-full"
           />
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-1.5">
            {[10000, 50000].map(amt => (
              <button 
                key={amt}
                onClick={() => {
                  onUpdate(goal.id, amt);
                  toast({ title: `+${amt.toLocaleString()} FCFA` });
                }}
                className="h-7 px-2.5 rounded-lg bg-orange-500/10 text-orange-600 text-[9px] font-black active:scale-95 transition-transform"
              >
                +{amt/1000}k
              </button>
            ))}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-7 w-7 rounded-lg ios-glass border-neutral-100">
                <ChevronRight className="h-3.5 w-3.5 text-neutral-400" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[32px] p-6 max-w-[85vw]">
              <DialogHeader>
                <DialogTitle className="text-lg font-[1000] tracking-tighter">Gérer {goal.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <Input 
                  type="number" 
                  placeholder="Montant" 
                  value={updateVal}
                  onChange={e => setUpdateVal(e.target.value)}
                  className="rounded-xl h-12 px-4 text-md font-bold bg-neutral-50/50"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    className="rounded-xl font-black h-12"
                    onClick={() => {
                      onUpdate(goal.id, parseFloat(updateVal));
                      setUpdateVal('');
                    }}
                  >
                    Verser
                  </Button>
                  <Button 
                    variant="outline"
                    className="rounded-xl font-black h-12"
                    onClick={() => {
                      onUpdate(goal.id, -parseFloat(updateVal));
                      setUpdateVal('');
                    }}
                  >
                    Retirer
                  </Button>
                </div>
                <Button 
                  variant="ghost" 
                  className="w-full text-destructive font-black h-12 rounded-xl border border-dashed border-destructive/10"
                  onClick={() => onDelete(goal.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Supprimer
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </motion.div>
  );
}
