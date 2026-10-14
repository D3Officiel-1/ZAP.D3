'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PiggyBank, 
  Plus, 
  Target, 
  Wallet, 
  Trash2, 
  ArrowUpRight,
  Settings,
  History,
  Home,
  ChevronRight,
  CreditCard,
  MapPin,
  Sparkles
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
  const [newGoal, setNewGoal] = useState({ name: '', target: '', category: 'Personnel' });
  const { toast } = useToast();

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.name || !newGoal.target) return;
    addGoal(newGoal.name, parseFloat(newGoal.target), newGoal.category);
    setNewGoal({ name: '', target: '', category: 'Personnel' });
    setIsAddDialogOpen(false);
    toast({ title: "Objectif créé ! 🇨🇮" });
  };

  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col min-h-screen text-neutral-900 pb-28 selection:bg-orange-100">
      {/* Header Liquid Style */}
      <header className="px-6 pt-10 pb-6 flex justify-between items-end">
        <div>
          <div className="flex items-center gap-1.5 mb-1 bg-orange-50 w-fit px-2 py-0.5 rounded-full border border-orange-100">
            <MapPin className="h-3 w-3 text-orange-500" />
            <p className="text-orange-600 text-[9px] font-bold uppercase tracking-[0.2em]">CÔTE D'IVOIRE</p>
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Mon Épargne</h1>
        </div>
        <div className="h-12 w-12 rounded-[20px] bg-white/50 backdrop-blur-xl shadow-sm flex items-center justify-center border border-white">
          <Settings className="h-5 w-5 text-neutral-400" />
        </div>
      </header>

      <main className="flex-1 px-6 space-y-8">
        {/* Main Wallet Card - Liquid Glass & Orange */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative group"
        >
          <div className="orange-gradient rounded-[36px] p-8 text-white shadow-[0_25px_50px_rgba(255,149,0,0.25)] overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform duration-700">
              <Sparkles size={140} />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
                <span className="text-white/80 text-[10px] font-bold uppercase tracking-[0.15em]">Économies Totales</span>
              </div>
              <h2 className="text-4xl font-bold mb-8 tabular-nums tracking-tighter">
                {totalSaved.toLocaleString()} <span className="text-xl font-medium opacity-60">FCFA</span>
              </h2>
              <div className="space-y-4">
                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/80">
                  <span>Progression Globale</span>
                  <span>{Math.round(overallProgress)}%</span>
                </div>
                <Progress value={overallProgress} className="h-3 bg-black/10 border border-white/10" />
              </div>
            </div>
            {/* Effet de reflet Liquid Glass */}
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent pointer-events-none" />
          </div>
        </motion.div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <Card variant="glass" className="p-6">
            <div className="h-10 w-10 rounded-[16px] bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
              <Target className="h-5 w-5" />
            </div>
            <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">CIBLE TOTALE</p>
            <p className="text-base font-bold tracking-tight">{totalTarget.toLocaleString()} <span className="text-[10px] font-medium opacity-40">F</span></p>
          </Card>
          <Card variant="glass" className="p-6">
            <div className="h-10 w-10 rounded-[16px] bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4">
              <ArrowUpRight className="h-5 w-5" />
            </div>
            <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mb-1">RESTANT</p>
            <p className="text-base font-bold tracking-tight">{Math.max(0, totalTarget - totalSaved).toLocaleString()} <span className="text-[10px] font-medium opacity-40">F</span></p>
          </Card>
        </div>

        {/* Goals List Section */}
        <section className="space-y-5">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold tracking-tight">Mes Projets</h3>
            <span className="text-[10px] font-bold text-orange-500 bg-orange-50 px-3 py-1 rounded-full border border-orange-100 uppercase tracking-widest">
              {goals.length} Projets
            </span>
          </div>

          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {goals.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-16 text-center bg-white/50 rounded-[40px] border-2 border-dashed border-neutral-200"
                >
                  <PiggyBank className="h-12 w-12 text-neutral-200 mx-auto mb-4" />
                  <p className="text-neutral-400 font-medium text-sm px-10">Commence à épargner pour tes rêves ici, au pays. 🇨🇮</p>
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

      {/* Apple-Style Glass Bottom Nav */}
      <nav className="fixed bottom-6 inset-x-6 h-20 bg-white/60 backdrop-blur-[30px] border border-white/80 rounded-[32px] shadow-[0_20px_40px_rgba(0,0,0,0.08)] flex items-center justify-around px-8 z-50">
        <NavButton active={activeTab === 'home'} icon={Home} label="Accueil" onClick={() => setActiveTab('home')} />
        
        {/* Floating Action Button */}
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              className="h-14 w-14 rounded-[22px] orange-gradient text-white shadow-[0_12px_30px_rgba(255,149,0,0.4)] flex items-center justify-center -mt-20 border-4 border-white active:scale-90 transition-all"
            >
              <Plus className="h-7 w-7" />
            </motion.button>
          </DialogTrigger>
          <DialogContent className="rounded-[40px] border-none bg-white/90 backdrop-blur-2xl p-8 max-w-[90vw] sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-3xl font-bold tracking-tight">Nouveau Projet</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddGoal} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label className="font-bold text-[10px] tracking-widest text-neutral-400 uppercase ml-2">QUOI ÉPARGNER ?</Label>
                <Input 
                  placeholder="ex: Terrain à Assinie, Voyage, Dot..."
                  value={newGoal.name}
                  onChange={e => setNewGoal({...newGoal, name: e.target.value})}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold text-[10px] tracking-widest text-neutral-400 uppercase ml-2">MONTANT CIBLE (FCFA)</Label>
                <Input 
                  type="number"
                  placeholder="1.000.000"
                  value={newGoal.target}
                  onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                  required
                />
              </div>
              <Button type="submit" className="w-full h-15 rounded-[22px] text-lg font-bold shadow-xl">
                C'est parti !
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <NavButton active={activeTab === 'history'} icon={History} label="Archives" onClick={() => setActiveTab('history')} />
      </nav>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className={cn(
      "flex flex-col items-center gap-1.5 transition-all duration-300",
      active ? "text-orange-500 scale-110" : "text-neutral-300"
    )}>
      <Icon className={cn("h-6 w-6")} />
      <span className="text-[9px] font-bold uppercase tracking-widest">{label}</span>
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
  const [updateVal, setUpdateVal] = useState('');
  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const { toast } = useToast();

  const handleQuickAdd = (amt: number) => {
    onUpdate(goal.id, amt);
    toast({ title: `+${amt.toLocaleString()} FCFA` });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="bg-white/80 backdrop-blur-xl rounded-[36px] p-6 border border-white shadow-[0_8px_32px_rgba(0,0,0,0.03)] relative overflow-hidden"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex gap-4 items-center">
          <div className="h-14 w-14 rounded-[22px] bg-orange-50 flex items-center justify-center border border-orange-100">
            <PiggyBank className="h-7 w-7 text-orange-500" />
          </div>
          <div>
            <h4 className="font-bold text-xl leading-tight tracking-tight">{goal.name}</h4>
            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-orange-500 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">
              {goal.category}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-xl font-bold leading-none tracking-tight">{goal.currentAmount.toLocaleString()} <span className="text-xs font-medium opacity-30">F</span></p>
          <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-widest mt-2">OBJ: {goal.targetAmount.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-4">
        <Progress value={progress} className="h-3 bg-neutral-100" />
        <div className="flex justify-between items-center pt-2">
          <div className="flex gap-2">
            {[10000, 50000].map(amt => (
              <Button 
                key={amt}
                variant="outline" 
                size="sm" 
                onClick={() => handleQuickAdd(amt)}
                className="h-9 rounded-[14px] text-[10px] font-bold bg-white/50"
              >
                +{amt.toLocaleString()} F
              </Button>
            ))}
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="rounded-full bg-neutral-50 border border-neutral-100">
                <ChevronRight className="h-5 w-5 text-neutral-400" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[40px] border-none bg-white/95 backdrop-blur-3xl p-8 max-w-[90vw] sm:max-w-md">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold tracking-tight">Gestion: {goal.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-8 py-4">
                <div className="grid grid-cols-2 gap-6">
                   <div className="bg-neutral-50 p-4 rounded-[22px] border border-neutral-100">
                      <p className="text-xl font-bold tracking-tight">{goal.currentAmount.toLocaleString()} F</p>
                      <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Actuel</p>
                   </div>
                   <div className="bg-neutral-50 p-4 rounded-[22px] border border-neutral-100">
                      <p className="text-xl font-bold tracking-tight">{goal.targetAmount.toLocaleString()} F</p>
                      <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Objectif</p>
                   </div>
                </div>
                
                <div className="space-y-4">
                  <Input 
                    type="number" 
                    placeholder="Montant (FCFA)" 
                    value={updateVal}
                    onChange={e => setUpdateVal(e.target.value)}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Button 
                      className="rounded-[20px] font-bold h-14"
                      onClick={() => {
                        onUpdate(goal.id, parseFloat(updateVal));
                        setUpdateVal('');
                      }}
                    >
                      Verser
                    </Button>
                    <Button 
                      variant="outline"
                      className="rounded-[20px] font-bold h-14"
                      onClick={() => {
                        onUpdate(goal.id, -parseFloat(updateVal));
                        setUpdateVal('');
                      }}
                    >
                      Retirer
                    </Button>
                  </div>
                </div>

                <Button 
                  variant="ghost" 
                  className="w-full text-destructive hover:bg-destructive/5 font-bold h-12 rounded-[18px]"
                  onClick={() => onDelete(goal.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Supprimer le projet
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {progress >= 100 && (
        <div className="absolute top-0 right-0 h-1.5 w-full bg-orange-400" />
      )}
    </motion.div>
  );
}