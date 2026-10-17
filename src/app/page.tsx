'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PiggyBank, 
  Plus, 
  Home, 
  History, 
  LayoutGrid, 
  Settings, 
  Wallet, 
  ChevronRight, 
  Trash2,
  TrendingUp,
  ArrowUpRight,
  Sparkles,
  Target
} from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSavingsGoals, SavingsGoal } from '@/lib/savings-store';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function IPhone12SavingsApp() {
  const { goals, addGoal, updateAmount, deleteGoal, totalSaved, totalTarget, isLoaded } = useSavingsGoals();
  const [activeTab, setActiveTab] = useState('home');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', target: '', category: 'Personnel' });
  const [greeting, setGreeting] = useState('Bonjour');
  const { toast } = useToast();

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Bonjour');
    else if (hour < 18) setGreeting('Bon après-midi');
    else setGreeting('Bonsoir');
  }, []);

  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.name || !newGoal.target) return;
    
    addGoal(newGoal.name, parseFloat(newGoal.target), newGoal.category);
    setNewGoal({ name: '', target: '', category: 'Personnel' });
    setIsAddDialogOpen(false);
    
    toast({
      title: "C'est parti ! 🇨🇮",
      description: `Projet "${newGoal.name}" créé.`,
    });
  };

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col min-h-screen text-neutral-900 pb-28 safe-area-all bg-background selection:bg-orange-100 overflow-x-hidden">
      
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-40">
        <div className="absolute top-[-5%] right-[-5%] w-[50%] h-[50%] bg-orange-500/10 blur-[80px] rounded-full animate-float" />
        <div className="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] bg-orange-400/10 blur-[70px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header Compact - Optimisé iPhone 12 */}
      <header className="px-5 pt-10 pb-4">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-end"
        >
          <div className="space-y-0.5">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500/70">
              {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            </p>
            <h1 className="text-3xl font-[1000] tracking-tighter leading-none">
              {greeting}.
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="h-8 px-3 ios-glass rounded-full flex items-center gap-1.5 border-white/40 shadow-sm">
              <TrendingUp className="h-3 w-3 text-orange-500" />
              <span className="text-[10px] font-black tracking-tight">+12%</span>
            </div>
          </div>
        </motion.div>
      </header>

      {/* Main Content - Ultra Compact */}
      <main className="flex-1 px-5 space-y-6">
        
        {/* Wallet Control Center */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <div className="orange-gradient rounded-[32px] p-6 text-white shadow-xl overflow-hidden relative border border-white/20">
            
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl animate-pulse-ring" />

            <div className="relative z-10 flex justify-between items-start mb-6">
              <div className="space-y-1">
                <p className="text-[9px] font-black uppercase tracking-[0.3em] text-white/60">Épargne Totale</p>
                <div className="flex items-baseline gap-2">
                  <h2 className="text-4xl font-[1000] tracking-tighter tabular-nums leading-none">
                    {totalSaved.toLocaleString()}
                  </h2>
                  <span className="text-sm font-black text-white/40 uppercase tracking-widest">FCFA</span>
                </div>
              </div>
              <div className="h-10 w-10 ios-glass rounded-xl flex items-center justify-center border-white/30 shadow-lg">
                <Wallet className="h-5 w-5 text-white" />
              </div>
            </div>

            <div className="relative z-10 ios-glass rounded-2xl p-4 border-white/20 shadow-inner">
              <div className="flex justify-between items-end mb-2">
                <div>
                  <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/50">Progression</p>
                  <p className="text-sm font-black tracking-tight">{totalTarget.toLocaleString()} F cible</p>
                </div>
                <span className="text-2xl font-[1000] tracking-tighter">{Math.round(overallProgress)}%</span>
              </div>
              
              <div className="relative h-2.5 w-full bg-white/15 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, overallProgress)}%` }}
                  transition={{ duration: 1.5 }}
                  className="h-full bg-white rounded-full shadow-sm"
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Small Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="ios-glass p-4 rounded-3xl border-white/60">
             <p className="text-[8px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-1">Reste à faire</p>
             <p className="text-lg font-[1000] tracking-tighter text-orange-500">
               {Math.max(0, totalTarget - totalSaved).toLocaleString()} F
             </p>
          </div>
          <div className="ios-glass p-4 rounded-3xl border-white/60">
             <p className="text-[8px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-1">Objectifs</p>
             <p className="text-lg font-[1000] tracking-tighter">
               {goals.length} <span className="text-[10px] text-neutral-300 font-bold">Actifs</span>
             </p>
          </div>
        </div>

        {/* Goals Feed - Inset Style */}
        <section className="space-y-3 pb-4">
          <AnimatePresence mode="popLayout">
            {goals.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-12 text-center ios-glass rounded-[32px] border-2 border-dashed border-neutral-200 flex flex-col items-center justify-center"
              >
                <PiggyBank className="h-8 w-8 text-neutral-200 mb-3" />
                <p className="text-xs font-bold text-neutral-400">Aucun projet en cours</p>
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

      {/* iPhone 12 Dock */}
      <nav className="fixed bottom-6 left-5 right-5 z-50 h-16 ios-glass-strong rounded-[28px] px-6 flex items-center justify-between border-white/50 shadow-2xl">
        <NavIcon active={activeTab === 'home'} icon={Home} onClick={() => setActiveTab('home')} />
        <NavIcon active={activeTab === 'history'} icon={History} onClick={() => setActiveTab('history')} />
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <motion.button 
              whileTap={{ scale: 0.9 }}
              className="h-12 w-12 rounded-2xl orange-gradient flex items-center justify-center shadow-lg border-2 border-white -mt-2"
            >
              <Plus className="h-6 w-6 stroke-[3]" />
            </motion.button>
          </DialogTrigger>
          <DialogContent className="rounded-[40px] border-none p-8 max-w-[90vw] mx-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-[1000] tracking-tighter">Nouveau Rêve</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddGoal} className="space-y-6 pt-4">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-orange-500 ml-2">Nom du projet</Label>
                <Input 
                  placeholder="Maison, Business..."
                  value={newGoal.name}
                  onChange={e => setNewGoal({...newGoal, name: e.target.value})}
                  required
                  className="rounded-2xl h-14 bg-neutral-50/50"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-orange-500 ml-2">Cible (FCFA)</Label>
                <Input 
                  type="number"
                  placeholder="Montant total"
                  value={newGoal.target}
                  onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                  required
                  className="rounded-2xl h-14 bg-neutral-50/50"
                />
              </div>
              <Button type="submit" className="w-full h-14 rounded-2xl text-md font-black shadow-lg">
                C'est parti ! 🇨🇮
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        <NavIcon active={activeTab === 'stats'} icon={LayoutGrid} onClick={() => setActiveTab('stats')} />
        <NavIcon active={activeTab === 'settings'} icon={Settings} onClick={() => setActiveTab('settings')} />
      </nav>
    </div>
  );
}

function NavIcon({ icon: Icon, active, onClick }: { icon: any, active: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className="relative p-2 transition-all active:scale-90">
      <Icon className={cn("h-5 w-5", active ? "text-orange-500 stroke-[2.5]" : "text-neutral-400")} />
      {active && (
        <motion.div layoutId="nav-glow" className="absolute inset-0 bg-orange-500/10 blur-xl rounded-full -z-10" />
      )}
    </button>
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
      className="ios-glass rounded-3xl p-5 border-white/60 shadow-sm relative overflow-hidden group active:bg-orange-500/[0.02] transition-colors"
    >
      <div className="flex justify-between items-center mb-4">
        <div className="flex gap-3 items-center">
          <div className="h-10 w-10 rounded-xl bg-orange-500/5 flex items-center justify-center border border-orange-500/10">
            <Target className="h-5 w-5 text-orange-500" />
          </div>
          <div>
            <h4 className="font-black text-md tracking-tight leading-none">{goal.name}</h4>
            <span className="text-[8px] font-black uppercase tracking-widest text-neutral-400">
              {goal.category}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-lg font-[1000] tracking-tighter leading-none">
            {goal.currentAmount.toLocaleString()} <span className="text-[10px] font-medium opacity-30">F</span>
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="relative h-2 w-full bg-neutral-100/50 rounded-full overflow-hidden">
           <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            className="h-full bg-orange-500 rounded-full"
           />
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {[10000, 50000].map(amt => (
              <button 
                key={amt}
                onClick={() => {
                  onUpdate(goal.id, amt);
                  toast({ title: `+${amt.toLocaleString()} FCFA` });
                }}
                className="h-8 px-3 rounded-lg bg-orange-500/10 text-orange-600 text-[10px] font-black active:scale-95 transition-transform"
              >
                +{amt/1000}k
              </button>
            ))}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg ios-glass border-neutral-100">
                <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[40px] p-8 max-w-[90vw]">
              <DialogHeader>
                <DialogTitle className="text-xl font-[1000] tracking-tighter">Gérer {goal.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <Input 
                  type="number" 
                  placeholder="Montant" 
                  value={updateVal}
                  onChange={e => setUpdateVal(e.target.value)}
                  className="rounded-2xl h-14 px-6 text-lg font-bold bg-neutral-50/50"
                />
                <div className="grid grid-cols-2 gap-4">
                  <Button 
                    className="rounded-2xl font-black h-14"
                    onClick={() => {
                      onUpdate(goal.id, parseFloat(updateVal));
                      setUpdateVal('');
                    }}
                  >
                    Verser
                  </Button>
                  <Button 
                    variant="outline"
                    className="rounded-2xl font-black h-14"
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
                  className="w-full text-destructive font-black h-14 rounded-2xl border-2 border-dashed border-destructive/10"
                  onClick={() => onDelete(goal.id)}
                >
                  <Trash2 className="h-4 w-4 mr-2" /> Supprimer
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </motion.div>
  );
}
