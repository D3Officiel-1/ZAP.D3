'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PiggyBank, 
  Plus, 
  Target, 
  TrendingUp, 
  Wallet, 
  Trash2, 
  ArrowUpRight,
  TrendingDown,
  LayoutGrid,
  Settings,
  History,
  Home,
  ChevronRight,
  CreditCard
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSavingsGoals, SavingsGoal } from '@/lib/savings-store';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function MobileSavingsApp() {
  const { goals, addGoal, updateAmount, deleteGoal, totalSaved, totalTarget, isLoaded } = useSavingsGoals();
  const [activeTab, setActiveTab] = useState('home');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', target: '', category: 'Général' });
  const { toast } = useToast();

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.name || !newGoal.target) return;
    addGoal(newGoal.name, parseFloat(newGoal.target), newGoal.category);
    setNewGoal({ name: '', target: '', category: 'Général' });
    setIsAddDialogOpen(false);
    toast({ title: "Objectif ajouté 🚀" });
  };

  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col min-h-screen bg-[#F8F9FB] text-neutral-900 pb-28">
      {/* Header Mobile */}
      <header className="px-6 pt-8 pb-4 flex justify-between items-center">
        <div>
          <p className="text-neutral-400 text-sm font-bold uppercase tracking-widest">Bienvenue</p>
          <h1 className="text-2xl font-black">Mon Épargne</h1>
        </div>
        <div className="h-12 w-12 rounded-2xl bg-white shadow-sm flex items-center justify-center border border-neutral-100">
          <Settings className="h-5 w-5 text-neutral-400" />
        </div>
      </header>

      <main className="flex-1 px-6 space-y-8">
        {/* Main Wallet Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          <div className="premium-gradient rounded-[32px] p-8 text-white shadow-[0_20px_40px_rgba(16,185,129,0.3)] overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10">
              <CreditCard size={120} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-2 w-2 rounded-full bg-emerald-300 animate-pulse" />
                <span className="text-emerald-100 text-xs font-bold uppercase tracking-widest">Solde Total Épargné</span>
              </div>
              <h2 className="text-4xl font-black mb-6 tabular-nums">{totalSaved.toLocaleString()} €</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-emerald-100">
                  <span>Progression Globale</span>
                  <span>{Math.round(overallProgress)}%</span>
                </div>
                <Progress value={overallProgress} className="h-2.5 bg-white/20" />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white rounded-[24px] p-5 shadow-sm border border-neutral-100/50">
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-500 flex items-center justify-center mb-3">
              <Target className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">Cible</p>
            <p className="text-lg font-black">{totalTarget.toLocaleString()} €</p>
          </div>
          <div className="bg-white rounded-[24px] p-5 shadow-sm border border-neutral-100/50">
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-500 flex items-center justify-center mb-3">
              <ArrowUpRight className="h-5 w-5" />
            </div>
            <p className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1">Restant</p>
            <p className="text-lg font-black">{Math.max(0, totalTarget - totalSaved).toLocaleString()} €</p>
          </div>
        </div>

        {/* Goals List */}
        <section className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-black">Objectifs Actifs</h3>
            <Button variant="ghost" size="sm" className="text-primary font-bold">Voir tout</Button>
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {goals.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-12 text-center bg-white rounded-[32px] border-2 border-dashed border-neutral-200"
                >
                  <PiggyBank className="h-12 w-12 text-neutral-200 mx-auto mb-3" />
                  <p className="text-neutral-400 font-bold uppercase text-xs tracking-widest">Aucun projet</p>
                </motion.div>
              ) : (
                goals.map((goal) => (
                  <GoalListItem 
                    key={goal.id} 
                    goal={goal} 
                    onUpdate={updateAmount}
                    onDelete={deleteGoal}
                  />
                ))
              )}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* Fixed Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 h-24 bg-white/80 backdrop-blur-2xl border-t border-neutral-100 flex items-center justify-around px-6 safe-bottom z-50">
        <NavButton active={activeTab === 'home'} icon={Home} label="Home" onClick={() => setActiveTab('home')} />
        
        {/* Floating Add Button */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              className="h-14 w-14 rounded-2xl premium-gradient text-white shadow-[0_10px_30px_rgba(16,185,129,0.4)] flex items-center justify-center -mt-12 border-4 border-white"
            >
              <Plus className="h-8 w-8" />
            </motion.button>
          </DialogTrigger>
          <DialogContent className="rounded-t-[32px] sm:rounded-[32px] border-none">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black">Nouvel Objectif</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddGoal} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label className="font-bold uppercase text-[10px] tracking-widest text-neutral-400">Nom du projet</Label>
                <Input 
                  className="rounded-2xl h-14 bg-neutral-50 border-none"
                  placeholder="ex: iPhone 16 Pro"
                  value={newGoal.name}
                  onChange={e => setNewGoal({...newGoal, name: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold uppercase text-[10px] tracking-widest text-neutral-400">Montant Cible (€)</Label>
                <Input 
                  type="number"
                  className="rounded-2xl h-14 bg-neutral-50 border-none"
                  placeholder="1200"
                  value={newGoal.target}
                  onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                  required
                />
              </div>
              <Button type="submit" className="w-full h-14 rounded-2xl text-lg font-bold">Créer l'objectif</Button>
            </form>
          </DialogContent>
        </Dialog>

        <NavButton active={activeTab === 'history'} icon={History} label="Historique" onClick={() => setActiveTab('history')} />
      </nav>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn(
      "flex flex-col items-center gap-1 transition-all",
      active ? "text-primary" : "text-neutral-300"
    )}>
      <Icon className={cn("h-6 w-6 transition-all", active && "scale-110")} />
      <span className="text-[10px] font-bold uppercase tracking-widest">{label}</span>
    </button>
  );
}

function GoalListItem({ 
  goal, 
  onUpdate, 
  onDelete 
}: { 
  goal: SavingsGoal; 
  onUpdate: (id: string, amt: number) => void;
  onDelete: (id: string) => void;
}) {
  const [showActions, setShowActions] = useState(false);
  const [updateVal, setUpdateVal] = useState('');
  const progress = (goal.currentAmount / goal.targetAmount) * 100;

  const handleQuickAdd = (amt: number) => {
    onUpdate(goal.id, amt);
    toast({ title: `+${amt}€ ajouté !` });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white rounded-[28px] p-5 shadow-sm border border-neutral-100 group relative overflow-hidden"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex gap-4 items-center">
          <div className="h-12 w-12 rounded-2xl bg-neutral-50 flex items-center justify-center">
            <PiggyBank className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h4 className="font-black text-lg leading-tight">{goal.name}</h4>
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400 bg-neutral-100 px-2 py-0.5 rounded-full">
              {goal.category}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-black leading-none">{goal.currentAmount.toLocaleString()} €</p>
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">sur {goal.targetAmount.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-3">
        <Progress value={progress} className="h-2 bg-neutral-50" />
        <div className="flex justify-between items-center pt-2">
          <div className="flex gap-2">
            {[10, 50].map(amt => (
              <Button 
                key={amt}
                variant="outline" 
                size="sm" 
                onClick={() => handleQuickAdd(amt)}
                className="h-8 rounded-xl text-[10px] font-bold border-neutral-100 hover:bg-neutral-50"
              >
                +{amt}€
              </Button>
            ))}
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm" variant="ghost" className="h-8 w-8 rounded-full p-0">
                <ChevronRight className="h-5 w-5 text-neutral-300" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-t-[32px] sm:rounded-[32px] border-none">
              <DialogHeader>
                <DialogTitle className="text-xl font-black">Gérer : {goal.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="flex justify-center gap-4">
                   <div className="text-center">
                      <p className="text-2xl font-black">{goal.currentAmount} €</p>
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Actuel</p>
                   </div>
                   <div className="h-10 w-px bg-neutral-100" />
                   <div className="text-center">
                      <p className="text-2xl font-black">{goal.targetAmount} €</p>
                      <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Cible</p>
                   </div>
                </div>
                
                <div className="space-y-3">
                  <Input 
                    type="number" 
                    placeholder="Montant à ajouter/retirer" 
                    value={updateVal}
                    onChange={e => setUpdateVal(e.target.value)}
                    className="h-14 rounded-2xl bg-neutral-50 border-none"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      className="h-14 rounded-2xl font-bold bg-emerald-500 hover:bg-emerald-600"
                      onClick={() => {
                        onUpdate(goal.id, parseFloat(updateVal));
                        setUpdateVal('');
                      }}
                    >
                      Ajouter
                    </Button>
                    <Button 
                      variant="outline"
                      className="h-14 rounded-2xl font-bold border-neutral-200"
                      onClick={() => {
                        onUpdate(goal.id, -parseFloat(updateVal));
                        setUpdateVal('');
                      }}
                    >
                      Retirer
                    </Button>
                  </div>
                </div>

                <div className="pt-4 border-t border-neutral-100">
                  <Button 
                    variant="ghost" 
                    className="w-full text-destructive hover:text-destructive hover:bg-destructive/5 font-bold h-12 rounded-xl"
                    onClick={() => onDelete(goal.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" /> Supprimer l'objectif
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {progress >= 100 && (
        <div className="absolute top-0 left-0 h-full w-1 bg-emerald-500" />
      )}
    </motion.div>
  );
}