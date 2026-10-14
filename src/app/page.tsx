'use client';

import React, { useState, useEffect } from 'react';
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
  LayoutGrid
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

export default function MobileSavingsApp() {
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
      title: "Projet lancé ! 🇨🇮",
      description: `L'objectif "${newGoal.name}" a été créé avec succès.`,
    });
  };

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col min-h-screen text-neutral-900 pb-24 portrait:pb-32 landscape:pb-0 landscape:pr-24 selection:bg-orange-100 bg-neutral-50/50 safe-area-container transition-all duration-500 overflow-x-hidden">
      {/* Header Adaptatif */}
      <header className="px-6 relative transition-all duration-500 pt-8 pb-6 landscape:pt-4 landscape:pb-2">
        <div className="absolute top-0 right-0 w-80 h-80 bg-orange-400/5 blur-[120px] -z-10 rounded-full" />
        
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col space-y-1 landscape:flex-row landscape:items-center landscape:justify-between w-full"
        >
          <div className="flex flex-col">
            <h1 className="text-4xl font-[1000] tracking-tighter text-neutral-900 leading-none py-1">
              {greeting},
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Suivi d'épargne</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4 landscape:mt-0 mt-4">
            <span className="font-black text-neutral-900 tracking-tighter text-[20px] landscape:text-sm">
              {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            </span>
          </div>
        </motion.div>
      </header>

      {/* Main Content Adaptatif */}
      <main className="flex-1 px-6 space-y-10 portrait:space-y-10 landscape:flex landscape:flex-row landscape:space-y-0 landscape:gap-10 landscape:px-10 landscape:items-start transition-all duration-500">
        
        {/* Section Gauche : Wallet & Stats */}
        <div className="portrait:space-y-10 landscape:w-[42%] landscape:space-y-6 landscape:sticky landscape:top-4">
          {/* Main Wallet Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="orange-gradient rounded-[32px] portrait:rounded-[48px] p-6 portrait:p-8 text-white shadow-[0_40px_80px_rgba(255,149,0,0.25)] overflow-hidden relative min-h-[200px] portrait:min-h-[280px] flex flex-col justify-between transition-all duration-700">
              
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-black/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

              <div className="relative z-20">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-white/60 mb-2">Solde Total</p>
                    <div className="flex items-baseline gap-2">
                      <h2 className="text-4xl portrait:text-6xl font-[1000] tracking-tighter tabular-nums leading-none">
                        {totalSaved.toLocaleString()}
                      </h2>
                      <span className="text-sm portrait:text-xl font-black text-white/40">FCFA</span>
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-2 portrait:p-3 rounded-[18px] portrait:rounded-[22px] border border-white/20 shadow-lg">
                    <Wallet className="h-5 w-5 portrait:h-6 portrait:w-6" />
                  </div>
                </div>
              </div>

              <div className="relative z-20 bg-white/10 backdrop-blur-2xl rounded-[28px] portrait:rounded-[36px] p-4 portrait:p-6 border border-white/20 shadow-2xl mt-4 portrait:mt-8">
                <div className="flex justify-between items-end mb-3 portrait:mb-4">
                  <div>
                    <p className="text-[8px] portrait:text-[9px] font-black uppercase tracking-widest text-white/50 mb-1">Objectif Global</p>
                    <p className="text-sm portrait:text-lg font-black tracking-tighter leading-none">{totalTarget.toLocaleString()} F</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl portrait:text-3xl font-[1000] tracking-tighter leading-none">{Math.round(overallProgress)}%</span>
                  </div>
                </div>
                
                <div className="relative h-2 portrait:h-3 w-full bg-white/10 rounded-full overflow-hidden border border-white/5">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, overallProgress)}%` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    className="h-full bg-white shadow-[0_0_15px_rgba(255,255,255,0.8)] relative"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-fluid" />
                  </motion.div>
                </div>
              </div>
              <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent pointer-events-none" />
            </div>
          </motion.div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-4 portrait:gap-5">
            <Card variant="premium" className="p-5 portrait:p-7 group hover:bg-white transition-all duration-300">
              <div className="h-10 w-10 portrait:h-12 portrait:w-12 rounded-[18px] portrait:rounded-[20px] bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4 portrait:mb-5 group-hover:scale-110 transition-transform">
                <Target className="h-5 w-5 portrait:h-6 portrait:w-6" />
              </div>
              <p className="text-[9px] portrait:text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-1.5">Cible Totale</p>
              <p className="text-lg portrait:text-xl font-black tracking-tighter">{totalTarget.toLocaleString()} <span className="text-[10px] font-medium opacity-30">F</span></p>
            </Card>
            <Card variant="premium" className="p-5 portrait:p-7 group hover:bg-white transition-all duration-300">
              <div className="h-10 w-10 portrait:h-12 portrait:w-12 rounded-[18px] portrait:rounded-[20px] bg-orange-500/10 text-orange-500 flex items-center justify-center mb-4 portrait:mb-5 group-hover:scale-110 transition-transform">
                <ArrowUpRight className="h-5 w-5 portrait:h-6 portrait:w-6" />
              </div>
              <p className="text-[9px] portrait:text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mb-1.5">Restant</p>
              <p className="text-lg portrait:text-xl font-black tracking-tighter">{Math.max(0, totalTarget - totalSaved).toLocaleString()} <span className="text-[10px] font-medium opacity-30">F</span></p>
            </Card>
          </div>
        </div>

        {/* Section Droite : Goals List */}
        <section className="space-y-6 pt-2 portrait:pb-0 landscape:flex-1 landscape:max-h-[calc(100vh-120px)] landscape:overflow-y-auto landscape:hide-scrollbar landscape:pr-4">
          <div className="flex justify-between items-end landscape:sticky landscape:top-0 landscape:bg-neutral-50/95 landscape:backdrop-blur-md landscape:z-10 landscape:pb-4">
            <div>
              <h3 className="text-xl portrait:text-2xl font-black tracking-tighter">Mes Projets</h3>
              <p className="text-[10px] portrait:text-xs text-neutral-400 font-medium">Tes rêves prennent vie ici. 🇨🇮</p>
            </div>
            <span className="text-[9px] portrait:text-[11px] font-black text-orange-500 bg-orange-50 px-3 portrait:px-4 py-1 portrait:py-1.5 rounded-full border border-orange-100 uppercase tracking-widest shadow-sm">
              {goals.length} Actifs
            </span>
          </div>

          <div className="space-y-5">
            <AnimatePresence mode="popLayout">
              {goals.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-16 portrait:py-20 text-center bg-white/40 backdrop-blur-xl rounded-[32px] portrait:rounded-[48px] border-2 border-dashed border-neutral-200"
                >
                  <div className="h-12 w-12 portrait:h-16 portrait:w-16 bg-orange-50 rounded-[22px] portrait:rounded-[28px] flex items-center justify-center mx-auto mb-4 portrait:mb-5">
                    <PiggyBank className="h-6 w-6 portrait:h-8 portrait:w-8 text-orange-200" />
                  </div>
                  <p className="text-neutral-400 font-bold text-xs portrait:text-sm px-12 leading-relaxed">Commence à épargner pour tes rêves.</p>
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

      {/* Navigation Réinventée (Portrait: Dock Flottant | Paysage: Pill Verticale) */}
      <nav className={cn(
        "fixed z-50 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "bg-white/70 backdrop-blur-[50px] border border-white/50 shadow-[0_25px_60px_rgba(0,0,0,0.1)]",
        "portrait:bottom-6 portrait:left-1/2 portrait:-translate-x-1/2 portrait:w-[92vw] portrait:h-20 portrait:rounded-[32px] portrait:px-8",
        "landscape:right-6 landscape:top-1/2 landscape:-translate-y-1/2 landscape:w-20 landscape:h-[80vh] landscape:rounded-[32px] landscape:flex-col landscape:py-8 landscape:safe-area-container"
      )}>
        <div className={cn(
          "flex items-center justify-between h-full w-full mx-auto",
          "landscape:flex-col landscape:justify-start landscape:gap-10"
        )}>
          <div className={cn(
            "flex items-center portrait:flex-1 portrait:justify-center portrait:gap-x-2",
            "landscape:flex-col landscape:gap-8"
          )}>
            <NavButton active={activeTab === 'home'} icon={Home} label="Accueil" onClick={() => setActiveTab('home')} />
            <NavButton active={activeTab === 'history'} icon={History} label="Archives" onClick={() => setActiveTab('history')} />
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <motion.button 
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className={cn(
                  "rounded-[24px] orange-gradient text-white shadow-[0_15px_30px_rgba(255,149,0,0.4)] flex items-center justify-center border-2 border-white/50 active:scale-90 transition-all z-20 shrink-0 mx-2",
                  "portrait:h-14 portrait:w-14",
                  "landscape:h-14 landscape:w-14 landscape:my-4"
                )}
              >
                <Plus className="h-6 w-6 portrait:h-7 portrait:w-7 stroke-[3]" />
              </motion.button>
            </DialogTrigger>
            <DialogContent className="rounded-[40px] border-none bg-white/95 backdrop-blur-3xl p-8 max-w-[92vw] sm:max-w-md shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-3xl font-[900] tracking-tighter">Nouveau Projet</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddGoal} className="space-y-6 pt-6">
                <div className="space-y-2">
                  <Label className="font-black text-[11px] tracking-[0.2em] text-neutral-400 uppercase ml-3">Quel est ton projet ?</Label>
                  <Input 
                    placeholder="ex: Maison à Cocody, Dot..."
                    value={newGoal.name}
                    onChange={e => setNewGoal({...newGoal, name: e.target.value})}
                    required
                    className="rounded-[24px] bg-neutral-50/50 h-16 px-7"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="font-black text-[11px] tracking-[0.2em] text-neutral-400 uppercase ml-3">Montant cible (FCFA)</Label>
                  <Input 
                    type="number"
                    placeholder="5.000.000"
                    value={newGoal.target}
                    onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                    required
                    className="rounded-[24px] bg-neutral-50/50 h-16 px-7"
                  />
                </div>
                <Button type="submit" className="w-full h-16 rounded-[24px] text-lg font-black shadow-2xl">
                  Lancer le projet 🇨🇮
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <div className={cn(
            "flex items-center portrait:flex-1 portrait:justify-center portrait:gap-x-2",
            "landscape:flex-col landscape:gap-8"
          )}>
            <NavButton active={activeTab === 'stats'} icon={LayoutGrid} label="Stats" onClick={() => setActiveTab('stats')} />
            <NavButton active={activeTab === 'settings'} icon={Settings} label="Réglages" onClick={() => setActiveTab('settings')} />
          </div>
        </div>
      </nav>
    </div>
  );
}

function NavButton({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick} 
      className="relative flex flex-col items-center justify-center py-2 px-2 transition-all duration-300 active:scale-90 group portrait:flex-1"
    >
      <div className={cn(
        "relative z-10 p-2 rounded-xl transition-all duration-500",
        active ? "bg-orange-500/10 text-orange-500 scale-110" : "text-neutral-400 group-hover:text-neutral-600"
      )}>
        <Icon className={cn("h-6 w-6", active && "stroke-[2.5]")} />
      </div>
      <span className={cn(
        "text-[8px] font-black uppercase tracking-[0.15em] mt-1 transition-all duration-300 landscape:hidden",
        active ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"
      )}>{label}</span>
      
      {active && (
        <motion.div 
          layoutId="nav-indicator"
          className="absolute -bottom-1 w-1 h-1 bg-orange-500 rounded-full portrait:block landscape:hidden"
        />
      )}
      {active && (
        <motion.div 
          layoutId="nav-glow"
          className="absolute inset-0 bg-orange-500/5 blur-xl rounded-full -z-10"
        />
      )}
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
    toast({ title: `+${amt.toLocaleString()} FCFA versés !` });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="bg-white/90 backdrop-blur-2xl rounded-[32px] portrait:rounded-[42px] p-5 portrait:p-7 border border-white/80 shadow-[0_12px_40px_rgba(0,0,0,0.04)] relative overflow-hidden group"
    >
      <div className="flex justify-between items-start mb-6 portrait:mb-8">
        <div className="flex gap-3 portrait:gap-5 items-center">
          <div className="h-12 w-12 portrait:h-16 portrait:w-16 rounded-[20px] portrait:rounded-[28px] bg-orange-50/50 flex items-center justify-center border border-orange-100/50 group-hover:scale-105 transition-transform duration-500">
            <PiggyBank className="h-6 w-6 portrait:h-8 portrait:w-8 text-orange-500" />
          </div>
          <div className="space-y-0.5 portrait:space-y-1">
            <h4 className="font-black text-lg portrait:text-2xl tracking-tighter text-neutral-900 leading-tight">{goal.name}</h4>
            <div className="flex items-center gap-2">
              <span className="text-[8px] portrait:text-[10px] font-black uppercase tracking-[0.15em] text-orange-500 bg-orange-50 px-2.5 py-0.5 rounded-full">
                {goal.category}
              </span>
            </div>
          </div>
        </div>
        <div className="text-right space-y-0.5 portrait:space-y-1">
          <p className="text-lg portrait:text-2xl font-black tracking-tighter leading-none">{goal.currentAmount.toLocaleString()} <span className="text-xs font-medium opacity-20">F</span></p>
          <p className="text-[8px] portrait:text-[10px] font-bold text-neutral-300 uppercase tracking-widest">sur {goal.targetAmount.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-5 portrait:space-y-6">
        <div className="relative h-2.5 portrait:h-3 w-full bg-neutral-50 rounded-full overflow-hidden">
           <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            className="h-full bg-orange-500 rounded-full"
           />
        </div>

        <div className="flex justify-between items-center gap-3">
          <div className="flex gap-2 portrait:gap-3">
            {[25000, 100000].map(amt => (
              <Button 
                key={amt}
                variant="outline" 
                size="sm" 
                onClick={() => handleQuickAdd(amt)}
                className="h-9 portrait:h-11 rounded-[15px] portrait:rounded-[20px] text-[9px] portrait:text-[11px] font-black px-3 portrait:px-5 bg-white border-neutral-100 hover:bg-orange-50 hover:border-orange-200 transition-all active:scale-90"
              >
                +{amt.toLocaleString()} F
              </Button>
            ))}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-10 w-10 portrait:h-12 portrait:w-12 rounded-[18px] portrait:rounded-[22px] bg-neutral-50/80 border border-neutral-100/50 hover:bg-orange-50 transition-colors">
                <ChevronRight className="h-5 w-5 portrait:h-6 portrait:w-6 text-neutral-400" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[32px] portrait:rounded-[48px] border-none bg-white/95 backdrop-blur-3xl p-8 portrait:p-10 max-w-[92vw] sm:max-w-md shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl portrait:text-3xl font-[900] tracking-tighter">Gérer: {goal.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-8 portrait:space-y-10 py-4 portrait:py-6">
                <div className="grid grid-cols-2 gap-4 portrait:gap-6">
                   <div className="bg-neutral-50 p-5 portrait:p-6 rounded-[24px] portrait:rounded-[32px] border border-neutral-100 shadow-inner">
                      <p className="text-xl portrait:text-2xl font-black tracking-tighter">{goal.currentAmount.toLocaleString()} F</p>
                      <p className="text-[9px] portrait:text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mt-1.5">Actuel</p>
                   </div>
                   <div className="bg-neutral-50 p-5 portrait:p-6 rounded-[24px] portrait:rounded-[32px] border border-neutral-100 shadow-inner">
                      <p className="text-xl portrait:text-2xl font-black tracking-tighter">{goal.targetAmount.toLocaleString()} F</p>
                      <p className="text-[9px] portrait:text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mt-1.5">Cible</p>
                   </div>
                </div>
                
                <div className="space-y-4 portrait:space-y-5">
                  <Input 
                    type="number" 
                    placeholder="Montant (FCFA)" 
                    value={updateVal}
                    onChange={e => setUpdateVal(e.target.value)}
                    className="rounded-[22px] portrait:rounded-[28px] h-14 portrait:h-16 px-6 portrait:px-7 text-lg font-bold"
                  />
                  <div className="grid grid-cols-2 gap-4 portrait:gap-5">
                    <Button 
                      className="rounded-[22px] portrait:rounded-[28px] font-black h-14 portrait:h-16 text-base portrait:text-lg shadow-xl"
                      onClick={() => {
                        onUpdate(goal.id, parseFloat(updateVal));
                        setUpdateVal('');
                      }}
                    >
                      Verser
                    </Button>
                    <Button 
                      variant="outline"
                      className="rounded-[22px] portrait:rounded-[28px] font-black h-14 portrait:h-16 text-base portrait:text-lg border-neutral-100 bg-neutral-50/50"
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
                  className="w-full text-destructive hover:bg-destructive/5 font-black h-14 portrait:h-16 rounded-[22px] portrait:rounded-[28px] border-2 border-dashed border-destructive/10"
                  onClick={() => onDelete(goal.id)}
                >
                  <Trash2 className="h-5 w-5 mr-3" /> Supprimer le projet
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {progress >= 100 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-orange-500/5 pointer-events-none"
        >
           <div className="absolute top-0 right-0 h-1.5 portrait:h-2 w-full bg-orange-500 shadow-[0_4px_10px_rgba(255,149,0,0.3)]" />
        </motion.div>
      )}
    </motion.div>
  );
}
