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
  Sparkles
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

export default function IOS27SavingsApp() {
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
      description: `"${newGoal.name}" a été créé avec succès.`,
    });
  };

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col min-h-screen text-neutral-900 pb-32 portrait:pb-32 landscape:pb-0 landscape:pr-24 transition-all duration-700 bg-transparent selection:bg-orange-100 overflow-x-hidden safe-area-container">
      
      {/* Dynamic Background Elements */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-orange-500/5 blur-[120px] rounded-full animate-float" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-orange-400/5 blur-[100px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header Spatial */}
      <header className="px-8 pt-12 pb-8 landscape:pt-6 landscape:pb-4">
        <motion.div 
          initial={{ opacity: 0, y: -20, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          className="flex flex-col landscape:flex-row landscape:items-end landscape:justify-between gap-2"
        >
          <div className="space-y-1">
            <p className="text-[11px] font-black uppercase tracking-[0.3em] text-orange-500/60 ml-1">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
            </p>
            <h1 className="text-5xl portrait:text-6xl font-[1000] tracking-tighter text-neutral-900 leading-none">
              {greeting}.
            </h1>
          </div>
          
          <div className="flex items-center gap-3 portrait:mt-4">
            <div className="h-10 px-4 ios-glass rounded-full flex items-center gap-2 border-white/40 shadow-sm">
              <TrendingUp className="h-4 w-4 text-orange-500" />
              <span className="text-xs font-black tracking-tight">+12% ce mois</span>
            </div>
          </div>
        </motion.div>
      </header>

      {/* Main Content Layout */}
      <main className="flex-1 px-8 space-y-12 portrait:space-y-12 landscape:flex landscape:flex-row landscape:space-y-0 landscape:gap-12 landscape:items-start transition-all duration-700">
        
        {/* Left Section: Financial Pulse */}
        <div className="portrait:space-y-12 landscape:w-[45%] landscape:space-y-8 landscape:sticky landscape:top-6">
          
          {/* Main Financial Orb / Pulse Card */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="group relative"
          >
            {/* Background Glow */}
            <div className="absolute inset-0 bg-orange-500/20 blur-[60px] rounded-[60px] scale-95 opacity-50 group-hover:opacity-80 transition-opacity duration-700" />
            
            <div className="orange-gradient rounded-[60px] p-10 portrait:p-12 text-white shadow-[0_40px_100px_-20px_rgba(255,149,0,0.4)] overflow-hidden relative min-h-[320px] portrait:min-h-[380px] flex flex-col justify-between border border-white/20">
              
              {/* Internal Glass Elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl animate-pulse-ring" />
              <div className="absolute -bottom-20 -left-10 w-48 h-48 bg-black/10 rounded-full blur-3xl" />

              <div className="relative z-10 flex justify-between items-start">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/50">Solde Actuel</p>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <h2 className="text-6xl portrait:text-7xl font-[1000] tracking-tighter tabular-nums leading-none">
                      {totalSaved.toLocaleString()}
                    </h2>
                    <span className="text-xl portrait:text-2xl font-black text-white/30 uppercase tracking-widest">FCFA</span>
                  </div>
                </div>
                <div className="h-16 w-16 ios-glass rounded-3xl flex items-center justify-center border-white/30 shadow-2xl group-hover:rotate-12 transition-transform duration-500">
                  <Wallet className="h-7 w-7 text-white" />
                </div>
              </div>

              <div className="relative z-10 ios-glass rounded-[40px] p-6 portrait:p-8 border-white/20 shadow-inner mt-8">
                <div className="flex justify-between items-end mb-4">
                  <div>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40 mb-1">Objectif Global</p>
                    <p className="text-xl portrait:text-2xl font-black tracking-tighter leading-none">{totalTarget.toLocaleString()} F</p>
                  </div>
                  <div className="text-right">
                    <span className="text-4xl portrait:text-5xl font-[1000] tracking-tighter leading-none">{Math.round(overallProgress)}%</span>
                  </div>
                </div>
                
                <div className="relative h-4 portrait:h-5 w-full bg-white/10 rounded-full overflow-hidden border border-white/10 backdrop-blur-md">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(100, overallProgress)}%` }}
                    transition={{ duration: 2, ease: [0.65, 0, 0.35, 1] }}
                    className="h-full bg-white relative rounded-full"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-fluid" />
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Widgets Grid Spatial */}
          <div className="grid grid-cols-2 gap-6 portrait:gap-8">
            <motion.div whileHover={{ y: -5 }} className="ios-glass p-8 rounded-[40px] relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                 <ArrowUpRight className="h-12 w-12" />
               </div>
               <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em] mb-2">Cible Finale</p>
               <p className="text-2xl portrait:text-3xl font-[1000] tracking-tighter leading-none">{totalTarget.toLocaleString()} <span className="text-xs font-medium text-neutral-300">F</span></p>
            </motion.div>
            <motion.div whileHover={{ y: -5 }} className="ios-glass p-8 rounded-[40px] relative overflow-hidden group">
               <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-125 transition-transform duration-500">
                 <Sparkles className="h-12 w-12" />
               </div>
               <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em] mb-2">Reste à Éco</p>
               <p className="text-2xl portrait:text-3xl font-[1000] tracking-tighter leading-none text-orange-500">{Math.max(0, totalTarget - totalSaved).toLocaleString()} <span className="text-xs font-medium text-orange-200">F</span></p>
            </motion.div>
          </div>
        </div>

        {/* Right Section: Goals Feed */}
        <section className="space-y-8 pt-2 portrait:pb-12 landscape:flex-1 landscape:max-h-[85vh] landscape:overflow-y-auto landscape:hide-scrollbar landscape:pr-4">
          <AnimatePresence mode="popLayout">
            {goals.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-24 portrait:py-32 text-center ios-glass rounded-[60px] border-2 border-dashed border-neutral-200 flex flex-col items-center justify-center"
              >
                <div className="h-20 w-20 bg-orange-50 rounded-[35px] flex items-center justify-center mb-6">
                  <PiggyBank className="h-10 w-10 text-orange-200" />
                </div>
                <h3 className="text-xl font-black tracking-tight mb-2">Aucun projet actif</h3>
                <p className="text-neutral-400 font-bold text-sm px-16 leading-relaxed">C'est le moment idéal pour lancer ton prochain rêve 🇨🇮</p>
              </motion.div>
            ) : (
              goals.map((goal) => (
                <GoalIOS27Card 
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

      {/* Navigation Orbital (iOS 27 Dock) */}
      <nav className={cn(
        "fixed z-50 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "bg-white/60 backdrop-blur-[50px] border border-white/50 shadow-[0_30px_70px_rgba(0,0,0,0.12)]",
        "portrait:bottom-8 portrait:left-1/2 portrait:-translate-x-1/2 portrait:w-[90vw] portrait:h-24 portrait:rounded-[45px] portrait:px-8",
        "landscape:right-8 landscape:top-1/2 landscape:-translate-y-1/2 landscape:w-24 landscape:h-[75vh] landscape:rounded-[45px] landscape:flex-col landscape:py-10 landscape:safe-area-container"
      )}>
        <div className={cn(
          "flex items-center justify-between h-full w-full mx-auto",
          "landscape:flex-col landscape:justify-start landscape:gap-12"
        )}>
          <div className={cn(
            "flex items-center portrait:flex-1 portrait:justify-center portrait:gap-x-4",
            "landscape:flex-col landscape:gap-10"
          )}>
            <NavOrb active={activeTab === 'home'} icon={Home} label="Home" onClick={() => setActiveTab('home')} />
            <NavOrb active={activeTab === 'history'} icon={History} label="History" onClick={() => setActiveTab('history')} />
          </div>
          
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <motion.button 
                whileHover={{ scale: 1.15, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                className={cn(
                  "rounded-[30px] orange-gradient text-white shadow-[0_20px_40px_rgba(255,149,0,0.4)] flex items-center justify-center border-4 border-white active:scale-95 transition-all z-20 shrink-0 mx-2",
                  "portrait:h-16 portrait:w-16",
                  "landscape:h-16 landscape:w-16 landscape:my-4"
                )}
              >
                <Plus className="h-8 w-8 portrait:h-9 portrait:w-9 stroke-[3]" />
              </motion.button>
            </DialogTrigger>
            <DialogContent className="rounded-[50px] border-none bg-white/95 backdrop-blur-[60px] p-10 max-w-[92vw] sm:max-w-md shadow-[0_50px_100px_rgba(0,0,0,0.2)]">
              <DialogHeader>
                <DialogTitle className="text-4xl font-[1000] tracking-tighter">Nouveau Rêve</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddGoal} className="space-y-8 pt-8">
                <div className="space-y-3">
                  <Label className="font-black text-[12px] tracking-[0.3em] text-orange-500 uppercase ml-4">Ton projet ?</Label>
                  <Input 
                    placeholder="Maison, Voyage, Business..."
                    value={newGoal.name}
                    onChange={e => setNewGoal({...newGoal, name: e.target.value})}
                    required
                    className="rounded-[30px] bg-neutral-50/50 h-20 px-8 text-xl"
                  />
                </div>
                <div className="space-y-3">
                  <Label className="font-black text-[12px] tracking-[0.3em] text-orange-500 uppercase ml-4">Montant cible (FCFA)</Label>
                  <Input 
                    type="number"
                    placeholder="Montant total"
                    value={newGoal.target}
                    onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                    required
                    className="rounded-[30px] bg-neutral-50/50 h-20 px-8 text-xl"
                  />
                </div>
                <Button type="submit" className="w-full h-20 rounded-[30px] text-xl font-black shadow-[0_20px_40px_rgba(255,149,0,0.3)]">
                  Lancer le projet 🇨🇮
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <div className={cn(
            "flex items-center portrait:flex-1 portrait:justify-center portrait:gap-x-4",
            "landscape:flex-col landscape:gap-10"
          )}>
            <NavOrb active={activeTab === 'stats'} icon={LayoutGrid} label="Stats" onClick={() => setActiveTab('stats')} />
            <NavOrb active={activeTab === 'settings'} icon={Settings} label="Settings" onClick={() => setActiveTab('settings')} />
          </div>
        </div>
      </nav>
    </div>
  );
}

function NavOrb({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick} 
      className="relative flex flex-col items-center justify-center p-3 transition-all duration-300 active:scale-90 group"
    >
      <div className={cn(
        "relative z-10 p-3 rounded-2xl transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]",
        active ? "bg-orange-500/15 text-orange-500 scale-125" : "text-neutral-400 hover:text-neutral-600"
      )}>
        <Icon className={cn("h-6 w-6", active && "stroke-[2.5]")} />
      </div>
      
      {active && (
        <>
          <motion.div 
            layoutId="nav-indicator-orb"
            className="absolute -bottom-1 w-1.5 h-1.5 bg-orange-500 rounded-full portrait:block landscape:hidden"
          />
          <motion.div 
            layoutId="nav-indicator-orb-side"
            className="absolute -left-1 w-1.5 h-1.5 bg-orange-500 rounded-full portrait:hidden landscape:block"
          />
          <motion.div 
            layoutId="nav-glow-orb"
            className="absolute inset-0 bg-orange-500/10 blur-2xl rounded-full -z-10"
          />
        </>
      )}
    </button>
  );
}

function GoalIOS27Card({ 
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
    toast({ title: `+${amt.toLocaleString()} FCFA ! 🇨🇮` });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="ios-glass rounded-[50px] p-8 portrait:p-10 border-white/60 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.08)] relative overflow-hidden group hover:shadow-[0_40px_80px_-20px_rgba(255,149,0,0.15)] transition-all duration-500"
    >
      <div className="flex justify-between items-start mb-8">
        <div className="flex gap-5 items-center">
          <div className="h-16 w-16 rounded-[30px] bg-orange-500/5 flex items-center justify-center border border-orange-500/10 group-hover:scale-110 group-hover:rotate-6 transition-all duration-700">
            <PiggyBank className="h-8 w-8 text-orange-500" />
          </div>
          <div className="space-y-1">
            <h4 className="font-black text-2xl portrait:text-3xl tracking-tighter text-neutral-900 leading-tight">{goal.name}</h4>
            <span className="text-[10px] font-black uppercase tracking-[0.25em] text-orange-500 bg-orange-500/10 px-4 py-1.5 rounded-full inline-block">
              {goal.category}
            </span>
          </div>
        </div>
        <div className="text-right space-y-1">
          <p className="text-2xl portrait:text-3xl font-[1000] tracking-tighter leading-none">{goal.currentAmount.toLocaleString()} <span className="text-sm font-medium opacity-20 uppercase">F</span></p>
          <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">Sur {goal.targetAmount.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-8">
        <div className="relative h-4 portrait:h-5 w-full bg-neutral-100/50 rounded-full overflow-hidden backdrop-blur-sm border border-white/50">
           <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            transition={{ duration: 1.5, ease: [0.65, 0, 0.35, 1] }}
            className="h-full bg-orange-500 rounded-full shadow-[0_0_20px_rgba(255,149,0,0.4)]"
           />
        </div>

        <div className="flex justify-between items-center gap-4">
          <div className="flex gap-3">
            {[25000, 100000].map(amt => (
              <Button 
                key={amt}
                variant="outline" 
                size="sm" 
                onClick={() => handleQuickAdd(amt)}
                className="h-12 portrait:h-14 rounded-[25px] text-[11px] font-black px-5 ios-glass border-neutral-200/50 hover:bg-orange-500 hover:text-white transition-all active:scale-90"
              >
                +{amt.toLocaleString()} F
              </Button>
            ))}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-14 w-14 rounded-[25px] ios-glass border-neutral-200/50 hover:bg-orange-500/10 transition-all">
                <ChevronRight className="h-7 w-7 text-neutral-400 group-hover:text-orange-500 transition-colors" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[60px] border-none bg-white/95 backdrop-blur-[60px] p-12 max-w-[92vw] sm:max-w-md shadow-3xl">
              <DialogHeader>
                <DialogTitle className="text-3xl portrait:text-4xl font-[1000] tracking-tighter">Gérer {goal.name}</DialogTitle>
              </DialogHeader>
              <div className="space-y-10 py-6">
                <div className="grid grid-cols-2 gap-6">
                   <div className="ios-glass p-8 rounded-[40px] border-neutral-100">
                      <p className="text-2xl font-[1000] tracking-tighter">{goal.currentAmount.toLocaleString()} F</p>
                      <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mt-2">Actuel</p>
                   </div>
                   <div className="ios-glass p-8 rounded-[40px] border-neutral-100">
                      <p className="text-2xl font-[1000] tracking-tighter">{goal.targetAmount.toLocaleString()} F</p>
                      <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.2em] mt-2">Cible</p>
                   </div>
                </div>
                
                <div className="space-y-6">
                  <Input 
                    type="number" 
                    placeholder="Montant à verser/retirer" 
                    value={updateVal}
                    onChange={e => setUpdateVal(e.target.value)}
                    className="rounded-[35px] h-20 px-10 text-xl font-bold bg-neutral-50/50"
                  />
                  <div className="grid grid-cols-2 gap-6">
                    <Button 
                      className="rounded-[35px] font-black h-20 text-xl shadow-[0_20px_40px_rgba(255,149,0,0.3)]"
                      onClick={() => {
                        onUpdate(goal.id, parseFloat(updateVal));
                        setUpdateVal('');
                      }}
                    >
                      Verser
                    </Button>
                    <Button 
                      variant="outline"
                      className="rounded-[35px] font-black h-20 text-xl ios-glass border-neutral-200"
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
                  className="w-full text-destructive hover:bg-destructive/5 font-black h-20 rounded-[35px] border-2 border-dashed border-destructive/20"
                  onClick={() => onDelete(goal.id)}
                >
                  <Trash2 className="h-6 w-6 mr-3" /> Supprimer le projet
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
           <div className="absolute top-0 right-0 h-3 w-full bg-orange-500 shadow-[0_4px_30px_rgba(255,149,0,0.4)]" />
        </motion.div>
      )}
    </motion.div>
  );
}