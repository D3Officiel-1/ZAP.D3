'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Target,
  Check,
  ChevronRight,
  ArrowDownRight,
  Delete,
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogTrigger,
  DialogClose
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';

export function WithdrawDialog() {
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
    const selectedGoal = goals.find(g => g.id === selectedGoalId);

    if (isNaN(val) || val <= 0) {
      toast({ variant: 'destructive', title: "Montant invalide" });
      return;
    }

    if (selectedGoal && val > selectedGoal.currentAmount) {
      toast({ 
        variant: 'destructive', 
        title: "Solde insuffisant", 
        description: `Ce coffre ne contient que ${Math.round(selectedGoal.currentAmount).toLocaleString()} ${currency}.` 
      });
      return;
    }

    // Retrait = montant négatif
    updateAmount(selectedGoalId, -val);
    toast({ title: "Retrait effectué ! 💸" });
    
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
            <ArrowDownRight size={18} />
          </div>
          <span className="text-white text-[9px] font-black uppercase tracking-widest">Retirer</span>
        </button>
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-primary max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden z-[900]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              x: [0, 30, 0],
              y: [0, 20, 0]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[10%] -right-[10%] w-[400px] h-[400px] bg-white/10 rounded-full blur-[80px]" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              x: [0, -20, 0],
              y: [0, -40, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-[20%] -left-[10%] w-[500px] h-[500px] bg-white/5 rounded-full blur-[100px]" 
          />
        </div>

        <div className="relative z-10 flex flex-1 flex-col h-full">
          <header className="flex flex-col items-center pt-[calc(env(safe-area-inset-top)+1rem)] px-6 shrink-0">
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className={cn(
                "h-1 rounded-full transition-all duration-500 ease-out",
                step === 'select' ? "w-8 bg-accent" : "w-2 bg-white/20"
              )} />
              <div className={cn(
                "h-1 rounded-full transition-all duration-500 ease-out",
                step === 'amount' ? "w-8 bg-accent" : "w-2 bg-white/20"
              )} />
            </div>

            <AnimatePresence mode="wait">
              {step === 'select' ? (
                <motion.div 
                  key="header-select"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="flex flex-col items-center text-center"
                >
                  <h2 className="text-3xl font-[1000] tracking-tighter text-white">D'où retirer ?</h2>
                </motion.div>
              ) : (
                <motion.button 
                  key="header-amount"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  onClick={() => {
                    setStep('select');
                    setSelectedGoalId(null);
                  }}
                  className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 border border-white/10 backdrop-blur-xl active:scale-95 transition-all group"
                >
                  <Target size={12} className="text-accent group-active:text-white" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">
                    {selectedGoal?.name}
                  </span>
                </motion.button>
              )}
            </AnimatePresence>
          </header>

          <div className="flex-1 flex flex-col min-h-0">
            <AnimatePresence mode="wait">
              {step === 'select' ? (
                <motion.div 
                  key="select-layer"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="flex-1 flex flex-col w-full mt-6"
                >
                  <motion.div 
                    initial={{ y: "20%" }}
                    animate={{ y: 0 }}
                    transition={{ type: "spring", damping: 30, stiffness: 200 }}
                    className="flex-1 w-full bg-white rounded-t-[40px] shadow-[0_-15px_50px_rgba(0,0,0,0.1)] p-5 pt-8 flex flex-col overflow-hidden"
                  >
                    <div className="flex-1 overflow-y-auto hide-scrollbar space-y-2.5 pb-[calc(env(safe-area-inset-bottom)+4rem)]">
                      {goals.length === 0 ? (
                        <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
                          <div className="h-16 w-16 rounded-[28px] bg-neutral-50 border border-neutral-100 flex items-center justify-center text-neutral-200">
                            <Target size={32} />
                          </div>
                          <p className="text-neutral-300 font-bold uppercase tracking-widest text-[10px]">Aucun projet actif</p>
                        </div>
                      ) : (
                        goals.map((goal) => {
                          const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                          return (
                            <button
                              key={goal.id}
                              onClick={() => handleSelectGoal(goal.id)}
                              className="w-full flex items-center justify-between p-4 rounded-[24px] bg-neutral-50/50 border border-neutral-100 active:scale-[0.98] active:bg-white active:shadow-md transition-all group relative overflow-hidden"
                            >
                              <div className="flex items-center gap-3 relative z-10">
                                <div className="h-10 w-10 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm border border-neutral-100">
                                  <Target size={18} />
                                </div>
                                <div className="text-left">
                                  <p className="text-[13px] font-[1000] tracking-tight text-neutral-900">{goal.name}</p>
                                  <p className="text-[8px] font-bold text-neutral-400 uppercase tracking-widest">
                                    Solde: {Math.round(goal.currentAmount).toLocaleString()} {currency}
                                  </p>
                                </div>
                              </div>
                              <div className="h-7 w-7 rounded-full bg-white flex items-center justify-center text-neutral-200 group-active:text-primary transition-colors border border-neutral-100 shadow-sm">
                                <ChevronRight size={14} />
                              </div>
                              <div className="absolute bottom-0 left-0 h-[2px] bg-neutral-100 w-full">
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
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="flex-1 flex flex-col w-full mt-2 min-h-0"
                >
                  <div className="h-[25%] shrink-0 flex flex-col justify-center items-center px-6">
                    <div className="flex items-baseline justify-center gap-2 drop-shadow-xl">
                      <span className="text-6xl font-[1000] tracking-tighter text-white tabular-nums">
                        {displayValue}
                      </span>
                      <span className="text-lg font-black text-accent uppercase tracking-widest">{currency}</span>
                    </div>
                  </div>

                  <motion.div 
                    initial={{ y: "30%" }}
                    animate={{ y: 0 }}
                    transition={{ type: "spring", damping: 30, stiffness: 200 }}
                    className="flex-1 w-full bg-white rounded-t-[40px] shadow-[0_-15px_50px_rgba(0,0,0,0.1)] p-4 flex flex-col items-center justify-center min-h-0"
                  >
                    <div className="w-full h-full max-w-sm grid grid-cols-3 gap-1.5 items-center justify-items-center">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                        <button
                          key={num}
                          onClick={() => handleKeyPress(num.toString())}
                          className="h-full w-full rounded-2xl flex items-center justify-center text-3xl font-bold text-neutral-900 active:bg-neutral-50 transition-colors"
                        >
                          {num}
                        </button>
                      ))}
                      
                      <button
                        onClick={handleConfirm}
                        disabled={displayValue === '0'}
                        className="h-14 w-14 rounded-full flex items-center justify-center bg-accent text-neutral-900 disabled:opacity-30 disabled:grayscale transition-all active:scale-90 shadow-lg shadow-accent/20"
                      >
                        <Check size={28} strokeWidth={3} />
                      </button>

                      <button
                        onClick={() => handleKeyPress('0')}
                        className="h-full w-full rounded-2xl flex items-center justify-center text-3xl font-bold text-neutral-900 active:bg-neutral-50 transition-colors"
                      >
                        0
                      </button>

                      <button
                        onClick={() => handleKeyPress('DEL')}
                        className="h-full w-full rounded-2xl flex items-center justify-center text-neutral-400 active:bg-rose-50 active:text-rose-500 transition-colors"
                      >
                        <Delete size={28} />
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {step === 'select' && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute bottom-6 left-0 right-0 flex justify-center z-[1000]"
              >
                <DialogClose asChild>
                  <button className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-white active:scale-90 transition-all shadow-xl border-4 border-white/20">
                    <X size={20} strokeWidth={2.5} />
                  </button>
                </DialogClose>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
