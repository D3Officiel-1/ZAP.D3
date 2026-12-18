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
          <header className="flex flex-col items-center pt-[calc(env(safe-area-inset-top)+1rem)] px-6 shrink-0">
            <div className="flex items-center justify-center gap-2 mb-4">
              <div className={cn("h-1 rounded-full transition-all duration-500", step === 'select' ? "w-8 bg-accent" : "w-2 bg-white/20")} />
              <div className={cn("h-1 rounded-full transition-all duration-500", step === 'amount' ? "w-8 bg-accent" : "w-2 bg-white/20")} />
            </div>

            <AnimatePresence mode="wait">
              {step === 'select' ? (
                <motion.div key="h-sel" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}>
                  <h2 className="text-2xl font-[1000] tracking-tighter text-white">Où verser ?</h2>
                </motion.div>
              ) : (
                <motion.button 
                  key="h-amt" initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                  onClick={() => { setStep('select'); setSelectedGoalId(null); setDisplayValue('0'); }}
                  className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/10 border border-white/10 backdrop-blur-xl active:scale-95 transition-all"
                >
                  <Target size={12} className="text-accent" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">{selectedGoal?.name}</span>
                </motion.button>
              )}
            </AnimatePresence>
          </header>

          <div className="flex-1 flex flex-col min-h-0">
            <AnimatePresence mode="wait">
              {step === 'select' ? (
                <motion.div key="layer-sel" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="flex-1 flex flex-col w-full mt-4">
                  <div className="flex-1 w-full bg-white rounded-t-[40px] shadow-2xl p-5 pt-8 flex flex-col overflow-hidden">
                    <div className="flex-1 overflow-y-auto hide-scrollbar space-y-2 pb-20">
                      {goals.map((goal) => {
                        const progress = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100);
                        return (
                          <button key={goal.id} onClick={() => handleSelectGoal(goal.id)} className="w-full flex items-center justify-between p-4 rounded-[24px] bg-neutral-50/50 border border-neutral-100 active:scale-[0.98] transition-all relative overflow-hidden">
                            <div className="flex items-center gap-3 z-10">
                              <div className="h-10 w-10 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm border border-neutral-100"><Target size={18} /></div>
                              <div className="text-left">
                                <p className="text-[13px] font-[1000] tracking-tight text-neutral-900">{goal.name}</p>
                                <p className="text-[8px] font-bold text-neutral-400 uppercase tracking-widest">{Math.round(progress)}% atteint</p>
                              </div>
                            </div>
                            <div className="h-7 w-7 rounded-full bg-white flex items-center justify-center text-neutral-200 border border-neutral-100 shadow-sm"><ChevronRight size={14} /></div>
                            <div className="absolute bottom-0 left-0 h-[2px] bg-neutral-100 w-full"><div className="h-full bg-primary" style={{ width: `${progress}%` }} /></div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="layer-amt" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.98 }} className="flex-1 flex flex-col w-full min-h-0">
                  <div className="h-[20%] shrink-0 flex flex-col justify-center items-center px-6">
                    <div className="flex items-baseline justify-center gap-2">
                      <span className={cn("text-5xl font-[1000] tracking-tighter tabular-nums transition-colors", isInvalid ? "text-rose-400" : "text-white")}>{displayValue}</span>
                      <span className="text-sm font-black text-accent uppercase tracking-widest">{currency}</span>
                    </div>
                    {isInvalid && (
                      <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest mt-2 animate-pulse">
                        Limite de {Math.round(remainingLimit).toLocaleString()} {currency}
                      </p>
                    )}
                  </div>

                  <div className="flex-1 w-full bg-white rounded-t-[40px] shadow-2xl p-4 flex flex-col overflow-hidden">
                    <div className="flex-1 grid grid-cols-3 gap-1 items-center justify-items-center w-full max-w-sm mx-auto">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                        <button key={num} onClick={() => handleKeyPress(num.toString())} className="h-full w-full rounded-2xl flex items-center justify-center text-2xl font-bold text-neutral-900 active:bg-neutral-50 transition-colors">{num}</button>
                      ))}
                      <button 
                        onClick={handleConfirm} 
                        disabled={displayValue === '0' || isInvalid} 
                        className="h-14 w-14 rounded-full flex items-center justify-center bg-accent text-neutral-900 disabled:opacity-20 disabled:grayscale transition-all active:scale-90 shadow-xl"
                      >
                        <Check size={28} strokeWidth={3} />
                      </button>
                      <button onClick={() => handleKeyPress('0')} className="h-full w-full rounded-2xl flex items-center justify-center text-2xl font-bold text-neutral-900 active:bg-neutral-50 transition-colors">0</button>
                      <button onClick={() => handleKeyPress('DEL')} className="h-full w-full rounded-2xl flex items-center justify-center text-neutral-400 active:bg-rose-50 active:text-rose-500 transition-colors"><Delete size={24} /></button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {step === 'select' && (
              <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} className="absolute bottom-6 left-0 right-0 flex justify-center z-[1000]">
                <DialogClose asChild>
                  <button className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-white active:scale-90 transition-all shadow-xl border-4 border-white/20"><X size={20} strokeWidth={2.5} /></button>
                </DialogClose>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
