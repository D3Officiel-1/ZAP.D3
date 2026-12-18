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

  const selectedGoal = goals.find(g => g.id === selectedGoalId);
  const currentVal = parseFloat(displayValue);
  const remainingLimit = selectedGoal ? Math.max(0, selectedGoal.targetAmount - selectedGoal.currentAmount) : 0;
  const isInvalid = currentVal > remainingLimit && remainingLimit > 0;

  const handleConfirm = () => {
    if (!selectedGoalId || displayValue === '0' || isInvalid) return;

    updateAmount(selectedGoalId, currentVal);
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
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            animate={{ scale: [1, 1.1, 1], x: [0, 30, 0], y: [0, 20, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[10%] -right-[10%] w-[400px] h-[400px] bg-white/10 rounded-full blur-[80px]" 
          />
        </div>

        <div className="relative z-10 flex flex-1 flex-col h-full">
          {/* HEADER AREA - 40% HEIGHT */}
          <header className="h-[40%] shrink-0 flex flex-col items-center justify-center pt-[calc(env(safe-area-inset-top)+1rem)] px-6">
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className={cn("h-1 rounded-full transition-all duration-500", step === 'select' ? "w-8 bg-accent" : "w-2 bg-white/20")} />
              <div className={cn("h-1 rounded-full transition-all duration-500", step === 'amount' ? "w-8 bg-accent" : "w-2 bg-white/20")} />
            </div>

            <AnimatePresence mode="wait">
              {step === 'select' ? (
                <motion.div 
                  key="h-sel" 
                  initial={{ opacity: 0, y: 10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -10 }}
                  className="text-center space-y-2"
                >
                  <h2 className="text-4xl font-[1000] tracking-tighter text-white">Où verser ?</h2>
                </motion.div>
              ) : (
                <motion.div 
                  key="h-amt" 
                  initial={{ opacity: 0, scale: 0.9 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex flex-col items-center gap-4"
                >
                  <button 
                    onClick={() => { setStep('select'); setSelectedGoalId(null); setDisplayValue('0'); }}
                    className="flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-xl active:scale-95 transition-all"
                  >
                    <Target size={14} className="text-accent" />
                    <span className="text-[11px] font-black text-white uppercase tracking-widest">{selectedGoal?.name}</span>
                  </button>

                  <div className="flex flex-col items-center">
                    <div className="flex items-baseline justify-center gap-2">
                      <span className={cn("text-6xl font-[1000] tracking-tighter tabular-nums transition-colors", isInvalid ? "text-rose-400" : "text-white")}>
                        {displayValue}
                      </span>
                      <span className="text-lg font-black text-accent uppercase tracking-widest">{currency}</span>
                    </div>
                    {isInvalid && (
                      <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest mt-2 animate-pulse">
                        Limite: {Math.round(remainingLimit).toLocaleString()} {currency}
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </header>

          {/* BOTTOM LAYER - 60% HEIGHT */}
          <div className="flex-1 flex flex-col min-h-0">
            <AnimatePresence mode="wait">
              {step === 'select' ? (
                <motion.div 
                  key="layer-sel" 
                  initial={{ y: "100%" }} 
                  animate={{ y: 0 }} 
                  exit={{ y: "100%" }} 
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="flex-1 w-full bg-white rounded-t-[48px] shadow-[0_-20px_50px_rgba(0,0,0,0.1)] p-6 pt-10 flex flex-col overflow-hidden"
                >
                  <div className="flex-1 overflow-y-auto hide-scrollbar space-y-3 pb-24 px-1">
                    {goals.map((goal) => {
                      const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                      return (
                        <button 
                          key={goal.id} 
                          onClick={() => handleSelectGoal(goal.id)} 
                          className="w-full flex items-center justify-between p-5 rounded-[28px] bg-neutral-50/50 border border-neutral-100 active:scale-[0.98] transition-all relative overflow-hidden group"
                        >
                          <div className="flex items-center gap-4 z-10">
                            <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm border border-neutral-100 group-active:scale-90 transition-transform">
                              <Target size={22} />
                            </div>
                            <div className="text-left">
                              <p className="text-[15px] font-[1000] tracking-tight text-neutral-900">{goal.name}</p>
                              <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">{Math.round(progress)}% atteint</p>
                            </div>
                          </div>
                          <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-neutral-200 border border-neutral-100 shadow-sm">
                            <ChevronRight size={16} />
                          </div>
                          <div className="absolute bottom-0 left-0 h-[3px] bg-neutral-100 w-full">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              className="h-full bg-primary" 
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="layer-amt" 
                  initial={{ y: "100%" }} 
                  animate={{ y: 0 }} 
                  exit={{ y: "100%" }} 
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="flex-1 w-full bg-white rounded-t-[48px] shadow-[0_-20px_50px_rgba(0,0,0,0.1)] p-6 flex flex-col overflow-hidden"
                >
                  <div className="flex-1 grid grid-cols-3 gap-2 items-center justify-items-center w-full max-w-sm mx-auto">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <button 
                        key={num} 
                        onClick={() => handleKeyPress(num.toString())} 
                        className="h-full w-full rounded-3xl flex items-center justify-center text-3xl font-bold text-neutral-900 active:bg-neutral-100 transition-colors"
                      >
                        {num}
                      </button>
                    ))}
                    <button 
                      onClick={handleConfirm} 
                      disabled={displayValue === '0' || isInvalid} 
                      className="h-20 w-20 rounded-full flex items-center justify-center bg-accent text-neutral-900 disabled:opacity-30 disabled:grayscale transition-all active:scale-90 shadow-2xl shadow-accent/20"
                    >
                      <Check size={36} strokeWidth={3} />
                    </button>
                    <button 
                      onClick={() => handleKeyPress('0')} 
                      className="h-full w-full rounded-3xl flex items-center justify-center text-3xl font-bold text-neutral-900 active:bg-neutral-100 transition-colors"
                    >
                      0
                    </button>
                    <button 
                      onClick={() => handleKeyPress('DEL')} 
                      className="h-full w-full rounded-3xl flex items-center justify-center text-neutral-400 active:bg-rose-50 active:text-rose-500 transition-colors"
                    >
                      <Delete size={28} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {step === 'select' && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="absolute bottom-8 left-0 right-0 flex justify-center z-[1000]">
                <DialogClose asChild>
                  <button className="h-14 w-14 rounded-full bg-primary flex items-center justify-center text-white active:scale-90 transition-all shadow-2xl border-4 border-white/20">
                    <X size={24} strokeWidth={2.5} />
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
