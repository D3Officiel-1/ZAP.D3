'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Target,
  Check,
  ChevronRight,
  ArrowUpRight,
  Delete,
  Search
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

  const handleKeyPress = (val: string) => {
    if (val === 'DEL') {
      setDisplayValue(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    } else {
      setDisplayValue(prev => {
        if (prev === '0') return val;
        if (prev.length >= 9) return prev; 
        return prev + val;
      });
    }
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
    
    setTimeout(() => {
      setIsOpen(false);
      setTimeout(() => {
        setDisplayValue('0');
        setSelectedGoalId(null);
        setStep('select');
      }, 300);
    }, 100);
  };

  const selectedGoal = goals.find(g => g.id === selectedGoalId);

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
        {/* Animated Ambient Background */}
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

        <div className="relative z-10 flex flex-1 flex-col h-full">
          {/* TOP BAR: PROGRESS & DYNAMIC HEADER */}
          <header className="flex flex-col items-center pt-[calc(env(safe-area-inset-top)+1rem)] px-6">
            <div className="flex items-center justify-center gap-2 mb-8">
              <div className={cn(
                "h-1 rounded-full transition-all duration-300",
                step === 'select' ? "w-6 bg-accent" : "w-1.5 bg-white/20"
              )} />
              <div className={cn(
                "h-1 rounded-full transition-all duration-300",
                step === 'amount' ? "w-6 bg-accent" : "w-1.5 bg-white/20"
              )} />
            </div>

            <AnimatePresence mode="wait">
              {step === 'select' ? (
                <motion.div 
                  key="header-select"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex flex-col items-center text-center space-y-2"
                >
                  <h2 className="text-4xl font-[1000] tracking-tighter text-white">Où verser ?</h2>
                  <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">Choisissez une destination</p>
                </motion.div>
              ) : (
                <motion.button 
                  key="header-amount"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  onClick={() => {
                    setStep('select');
                    setSelectedGoalId(null);
                  }}
                  className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-xl active:scale-95 transition-all group"
                >
                  <Target size={14} className="text-accent group-active:text-white" />
                  <span className="text-[11px] font-black text-white uppercase tracking-widest">
                    {selectedGoal?.name}
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </header>

          <AnimatePresence mode="wait">
            {step === 'select' ? (
              <motion.div 
                key="select-layer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 flex flex-col w-full mt-10"
              >
                {/* BOTTOM LAYER: GOAL LIST */}
                <motion.div 
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="flex-1 w-full bg-white rounded-t-[48px] shadow-[0_-20px_60px_rgba(0,0,0,0.1)] p-6 pt-10 flex flex-col"
                >
                  <div className="flex-1 overflow-y-auto hide-scrollbar space-y-3 pb-[calc(env(safe-area-inset-bottom)+5rem)]">
                    {goals.length === 0 ? (
                      <div className="py-20 flex flex-col items-center justify-center text-center space-y-6">
                        <div className="h-20 w-20 rounded-[32px] bg-neutral-50 border border-neutral-100 flex items-center justify-center text-neutral-200">
                          <Target size={40} />
                        </div>
                        <p className="text-neutral-300 font-bold uppercase tracking-widest text-xs">Aucun projet actif</p>
                      </div>
                    ) : (
                      goals.map((goal) => {
                        const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                        return (
                          <button
                            key={goal.id}
                            onClick={() => handleSelectGoal(goal.id)}
                            className="w-full flex items-center justify-between p-5 rounded-[28px] bg-neutral-50 border border-neutral-100 active:scale-[0.98] active:bg-white active:shadow-lg transition-all group relative overflow-hidden"
                          >
                            <div className="flex items-center gap-4 relative z-10">
                              <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm border border-neutral-100">
                                <Target size={22} />
                              </div>
                              <div className="text-left">
                                <p className="text-[14px] font-[1000] tracking-tight text-neutral-900">{goal.name}</p>
                                <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">
                                  {Math.round(progress)}% atteint
                                </p>
                              </div>
                            </div>
                            <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-neutral-200 group-active:text-primary transition-colors border border-neutral-100 shadow-sm">
                              <ChevronRight size={18} />
                            </div>
                            {/* Visual Progress Bar inside card */}
                            <div className="absolute bottom-0 left-0 h-1 bg-neutral-100 w-full">
                               <div 
                                 className="h-full bg-primary" 
                                 style={{ width: `${progress}%` }} 
                               />
                            </div>
                          </button>
                        );
                      })
                    )}
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.div 
                key="amount-layer"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex-1 flex flex-col w-full mt-4"
              >
                {/* ZONE HAUTE: MONTANT MONUMENTAL */}
                <div className="h-[30%] flex flex-col justify-center items-center px-6">
                  <div className="flex items-baseline justify-center gap-2 drop-shadow-2xl">
                    <span className="text-7xl font-[1000] tracking-tighter text-white tabular-nums">
                      {displayValue}
                    </span>
                    <span className="text-xl font-black text-accent uppercase tracking-widest">{currency}</span>
                  </div>
                </div>

                {/* ZONE BASSE: CLAVIER IMMERSIF */}
                <motion.div 
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="flex-1 w-full bg-white rounded-t-[48px] shadow-[0_-20px_60px_rgba(0,0,0,0.1)] p-6 flex flex-col items-center justify-center"
                >
                  <div className="w-full max-w-md h-full grid grid-cols-3 gap-2 sm:gap-4 items-center">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleKeyPress(num.toString())}
                        className="h-full w-full rounded-3xl flex items-center justify-center text-4xl font-bold text-neutral-900 active:bg-neutral-50 transition-colors"
                      >
                        {num}
                      </button>
                    ))}
                    
                    <button
                      onClick={handleConfirm}
                      disabled={displayValue === '0'}
                      className="h-2/3 w-full rounded-3xl flex items-center justify-center bg-accent text-neutral-900 disabled:opacity-30 disabled:grayscale transition-all active:scale-95 shadow-xl shadow-accent/20"
                    >
                      <Check size={40} strokeWidth={3} />
                    </button>

                    <button
                      onClick={() => handleKeyPress('0')}
                      className="h-full w-full rounded-3xl flex items-center justify-center text-4xl font-bold text-neutral-900 active:bg-neutral-50 transition-colors"
                    >
                      0
                    </button>

                    <button
                      onClick={() => handleKeyPress('DEL')}
                      className="h-2/3 w-full rounded-3xl flex items-center justify-center text-neutral-400 active:bg-rose-50 active:text-rose-500 transition-colors"
                    >
                      <Delete size={32} />
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* GLOBAL CLOSE BUTTON */}
          <div className="absolute bottom-8 left-0 right-0 flex justify-center z-[1000]">
            <DialogClose asChild>
              <button className="h-14 w-14 rounded-full bg-white/10 flex items-center justify-center text-white active:scale-90 transition-all border border-white/10 shadow-2xl backdrop-blur-2xl">
                <X size={24} strokeWidth={2.5} />
              </button>
            </DialogClose>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
