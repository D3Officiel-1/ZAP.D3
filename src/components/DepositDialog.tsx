'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Target,
  Check,
  ChevronRight,
  Delete,
  ArrowUpRight
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogTrigger,
  DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';

export function DepositDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'select' | 'amount'>('select');
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  
  const { goals, updateAmount, currency } = useSavingsGoals();
  const { toast } = useToast();

  const handleSelectGoal = (id: string) => {
    setSelectedGoalId(id);
    setStep('amount');
  };

  const handleKeyPress = (key: string) => {
    if (key === 'backspace') {
      setDisplayValue(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
      return;
    }

    if (key === '.') {
      if (displayValue.includes('.')) return;
      setDisplayValue(prev => prev + '.');
      return;
    }

    setDisplayValue(prev => prev === '0' ? key : prev + key);
  };

  const handleQuickAdd = (val: number) => {
    setDisplayValue(prev => (parseFloat(prev) + val).toString());
  };

  const handleConfirm = () => {
    if (!selectedGoalId || displayValue === '0') return;

    const val = parseFloat(displayValue);
    if (isNaN(val) || val <= 0) {
      toast({ variant: 'destructive', title: "Montant invalide" });
      return;
    }

    updateAmount(selectedGoalId, val);
    toast({ title: "Versement effectué ! 🚀" });
    
    // Reset and close
    setTimeout(() => {
      setIsOpen(false);
      // Wait for exit animation
      setTimeout(() => {
        setDisplayValue('0');
        setSelectedGoalId(null);
        setStep('select');
      }, 300);
    }, 100);
  };

  const selectedGoal = goals.find(g => g.id === selectedGoalId);

  // Keypad buttons configuration
  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'backspace'];

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen} modal={true}>
      <DialogTrigger asChild>
        <button className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform">
          <div className="h-10 w-10 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10 shadow-lg">
            <ArrowUpRight size={18} />
          </div>
          <span className="text-white text-[9px] font-black uppercase tracking-widest">Verser</span>
        </button>
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-primary max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden z-[900]">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              x: [0, 50, 0],
              y: [0, 30, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[10%] -right-[10%] w-[400px] h-[400px] bg-white/10 rounded-full blur-[100px]" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.3, 1],
              x: [0, -40, 0],
              y: [0, -60, 0]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-[20%] -left-[10%] w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px]" 
          />
        </div>

        <div className="relative z-10 flex flex-1 flex-col pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          
          {/* Header Centered & Dynamic Content */}
          <header className="flex flex-col items-center text-center px-6 mb-2">
            {step === 'select' ? (
              <h2 className="text-[10px] font-semibold text-white/50 uppercase tracking-[0.25em]">
                Destination
              </h2>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-md"
              >
                <Target size={12} className="text-accent" />
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">
                  {selectedGoal?.name}
                </span>
              </motion.div>
            )}
          </header>

          <AnimatePresence mode="wait">
            {step === 'select' ? (
              <motion.div 
                key="select-step"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="flex-1 flex flex-col px-6 mt-4"
              >
                <div className="flex-1 overflow-y-auto hide-scrollbar space-y-3 pb-8">
                  {goals.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                      <div className="h-20 w-20 rounded-[32px] bg-white/10 border border-white/10 flex items-center justify-center text-white/40">
                        <Target size={40} />
                      </div>
                      <p className="text-white/60 font-bold uppercase tracking-widest text-xs">Aucun projet actif</p>
                      <Button variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white" onClick={() => setIsOpen(false)}>
                        Commencer un projet
                      </Button>
                    </div>
                  ) : (
                    goals.map((goal) => (
                      <button
                        key={goal.id}
                        onClick={() => handleSelectGoal(goal.id)}
                        className="w-full flex items-center justify-between p-5 rounded-[28px] bg-white/10 border border-white/10 active:scale-[0.98] active:bg-white/20 transition-all group relative overflow-hidden"
                      >
                        <div className="flex items-center gap-4 relative z-10">
                          <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center text-white shadow-sm border border-white/20">
                            <Target size={22} />
                          </div>
                          <div className="text-left">
                            <p className="text-[14px] font-black tracking-tight text-white">{goal.name}</p>
                            <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest">
                              {Math.round((goal.currentAmount / goal.targetAmount) * 100)}% de l'objectif
                            </p>
                          </div>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 group-active:text-white transition-colors">
                          <ChevronRight size={18} />
                        </div>
                        {/* Progress mini bar */}
                        <div className="absolute bottom-0 left-0 h-1 bg-white/10 w-full">
                           <div 
                             className="h-full bg-accent" 
                             style={{ width: `${Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)}%` }} 
                           />
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="amount-step"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="flex-1 flex flex-col"
              >
                {/* COMPACT Amount Display Section */}
                <div className="px-6 pt-4 pb-2 text-center space-y-4 flex-1 flex flex-col justify-center">
                  <div className="space-y-1">
                    <p className="text-[9px] font-medium text-white/30 uppercase tracking-[0.3em]">Saisir un montant</p>
                  </div>
                  
                  <div className="flex flex-col items-center justify-center">
                    <div className="flex items-baseline gap-2 relative">
                      <motion.span 
                        key={displayValue}
                        initial={{ y: 5, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        className="text-7xl font-[1000] tracking-tighter text-white tabular-nums leading-none drop-shadow-xl"
                      >
                        {displayValue}
                      </motion.span>
                      <span className="text-xl font-black text-accent uppercase tracking-widest">{currency}</span>
                    </div>
                  </div>

                  {/* Quick Add Suggestions */}
                  <div className="flex items-center justify-center gap-2 pt-2">
                    {[500, 1000, 5000].map((val) => (
                      <button
                        key={val}
                        onClick={() => handleQuickAdd(val)}
                        className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/5 text-white/50 text-[9px] font-black uppercase tracking-widest active:bg-accent active:text-neutral-900 transition-all"
                      >
                        +{val}
                      </button>
                    ))}
                  </div>
                </div>

                {/* COMPACT Custom Numeric Keypad Area */}
                <div className="bg-white/5 backdrop-blur-3xl rounded-t-[40px] border-t border-white/10 p-6 pb-4 shadow-[0_-15px_40px_rgba(0,0,0,0.15)]">
                  <div className="grid grid-cols-3 gap-x-6 gap-y-4 max-w-sm mx-auto">
                    {keys.map((key) => (
                      <button
                        key={key}
                        onClick={() => handleKeyPress(key)}
                        className={cn(
                          "h-14 flex items-center justify-center text-2xl font-bold text-white active:scale-75 active:bg-white/10 rounded-full transition-all relative overflow-hidden group",
                          key === 'backspace' && "text-accent"
                        )}
                      >
                        {key === 'backspace' ? <Delete size={24} /> : key}
                        <div className="absolute inset-0 bg-white/0 group-active:bg-white/5 transition-colors rounded-full" />
                      </button>
                    ))}
                  </div>

                  <div className="mt-6 space-y-3">
                    <Button 
                      onClick={handleConfirm}
                      disabled={displayValue === '0'}
                      className="w-full h-16 rounded-[24px] bg-accent text-neutral-900 text-[13px] font-black uppercase tracking-[0.2em] shadow-[0_15px_30px_rgba(255,238,0,0.15)] active:scale-95 transition-all border-none"
                    >
                      Confirmer <Check className="ml-2 h-5 w-5 stroke-[3]" />
                    </Button>
                    
                    <button 
                      onClick={() => setStep('select')}
                      className="w-full text-[9px] font-black text-white/20 uppercase tracking-[0.3em] py-1.5 hover:text-white transition-colors"
                    >
                      Retour
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Controls Section */}
          <div className="mt-auto py-4 flex flex-col items-center gap-4 shrink-0">
            <DialogClose asChild>
              <button className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center text-white active:scale-90 transition-all border border-white/10 shadow-xl backdrop-blur-xl">
                <X size={22} strokeWidth={2.5} />
              </button>
            </DialogClose>

            {/* Subtle Step Indicator */}
            <div className="flex items-center gap-2">
              <div className={cn(
                "h-1 rounded-full transition-all duration-300",
                step === 'select' ? "w-6 bg-accent" : "w-1.5 bg-white/20"
              )} />
              <div className={cn(
                "h-1 rounded-full transition-all duration-300",
                step === 'amount' ? "w-6 bg-accent" : "w-1.5 bg-white/20"
              )} />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
