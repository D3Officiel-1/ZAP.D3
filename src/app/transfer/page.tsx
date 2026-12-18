'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Target,
  Check,
  ChevronRight,
  Delete,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';

type Step = 'source' | 'destination' | 'amount';

export default function TransferPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('source');
  const [sourceId, setSourceId] = useState<string | null>(null);
  const [destId, setDestId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  
  const { goals, transferAmount, currency, isLoaded } = useSavingsGoals();
  const { toast } = useToast();

  if (!isLoaded) return null;

  const sourceGoal = goals.find(g => g.id === sourceId);
  const destGoal = goals.find(g => g.id === destId);
  const currentVal = parseFloat(displayValue);

  // Validations
  const isExceedingSource = sourceGoal ? currentVal > sourceGoal.currentAmount : false;
  const remainingInDest = destGoal ? Math.max(0, destGoal.targetAmount - destGoal.currentAmount) : 0;
  const isExceedingDest = destGoal ? currentVal > remainingInDest && remainingInDest > 0 : false;
  const isInvalid = isExceedingSource || isExceedingDest || displayValue === '0';

  const handleSelectSource = (id: string) => {
    setSourceId(id);
    setStep('destination');
  };

  const handleSelectDest = (id: string) => {
    setDestId(id);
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
    if (!sourceId || !destId || isInvalid) return;

    transferAmount(sourceId, destId, currentVal);
    toast({ title: "Transfert réussi ! 💎" });
    
    setTimeout(() => {
      router.push('/home');
    }, 150);
  };

  const handleBack = () => {
    if (step === 'amount') setStep('destination');
    else if (step === 'destination') setStep('source');
    else router.back();
  };

  return (
    <div className="h-dvh w-full bg-primary flex flex-col overflow-hidden relative font-sans">
      {/* Background Decor */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 45, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[20%] -right-[20%] w-[500px] h-[500px] bg-white/10 rounded-full blur-[100px]" 
        />
      </div>

      <div className="relative z-10 flex flex-1 flex-col h-full">
        {/* HEADER AREA - 40% HEIGHT */}
        <header className="h-[40%] shrink-0 flex flex-col items-center justify-center pt-[calc(env(safe-area-inset-top)+1rem)] px-6">
          <button 
            onClick={handleBack}
            className="absolute left-6 top-[env(safe-area-inset-top)] mt-4 h-12 w-12 rounded-2xl bg-white/10 border border-white/10 backdrop-blur-xl flex items-center justify-center text-white active:scale-90 transition-all"
          >
            <ArrowLeft size={24} />
          </button>

          <div className="flex items-center justify-center gap-2 mb-6">
            <div className={cn("h-1 rounded-full transition-all duration-500", step === 'source' ? "w-8 bg-accent" : "w-2 bg-white/20")} />
            <div className={cn("h-1 rounded-full transition-all duration-500", step === 'destination' ? "w-8 bg-accent" : "w-2 bg-white/20")} />
            <div className={cn("h-1 rounded-full transition-all duration-500", step === 'amount' ? "w-8 bg-accent" : "w-2 bg-white/20")} />
          </div>

          <AnimatePresence mode="wait">
            {step === 'source' ? (
              <motion.div key="h-source" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-center">
                <h2 className="text-3xl font-[1000] tracking-tighter text-white">D'où transférer ?</h2>
              </motion.div>
            ) : step === 'destination' ? (
              <motion.div key="h-dest" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="text-center flex flex-col items-center gap-4">
                <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/10 backdrop-blur-md">
                   <span className="text-[10px] font-black text-white uppercase tracking-widest">{sourceGoal?.name}</span>
                   <ArrowRight size={12} className="text-accent" />
                </div>
                <h2 className="text-3xl font-[1000] tracking-tighter text-white">Vers où transférer ?</h2>
              </motion.div>
            ) : (
              <motion.div key="h-amt" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="flex flex-col items-center gap-4">
                <div className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-xl">
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">{sourceGoal?.name}</span>
                  <ArrowRight size={12} className="text-accent" />
                  <span className="text-[10px] font-black text-white uppercase tracking-widest">{destGoal?.name}</span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="flex items-baseline justify-center gap-2">
                    <span className={cn("text-6xl font-[1000] tracking-tighter tabular-nums transition-colors", (isExceedingSource || isExceedingDest) ? "text-rose-400" : "text-white")}>
                      {displayValue}
                    </span>
                    <span className="text-lg font-black text-accent uppercase tracking-widest">{currency}</span>
                  </div>
                  {isExceedingSource && (
                    <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest mt-2 animate-pulse">
                      Max disponible: {Math.round(sourceGoal?.currentAmount || 0).toLocaleString()} {currency}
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
            {step === 'source' || step === 'destination' ? (
              <motion.div 
                key="layer-selection" 
                initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="flex-1 w-full bg-white rounded-t-[48px] shadow-[0_-20px_50px_rgba(0,0,0,0.1)] p-6 pt-10 flex flex-col overflow-hidden"
              >
                <div className="flex-1 overflow-y-auto hide-scrollbar space-y-3 pb-8 px-1">
                  {goals
                    .filter(g => step === 'source' ? g.currentAmount > 0 : g.id !== sourceId)
                    .map((goal) => (
                      <button 
                        key={goal.id} 
                        onClick={() => step === 'source' ? handleSelectSource(goal.id) : handleSelectDest(goal.id)} 
                        className="w-full flex items-center justify-between p-5 rounded-[28px] bg-neutral-50/50 border border-neutral-100 active:scale-[0.98] transition-all relative overflow-hidden group"
                      >
                        <div className="flex items-center gap-4 z-10">
                          <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm border border-neutral-100">
                            <Target size={22} />
                          </div>
                          <div className="text-left">
                            <p className="text-[15px] font-[1000] tracking-tight text-neutral-900">{goal.name}</p>
                            <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">
                              Solde: {Math.round(goal.currentAmount).toLocaleString()} {currency}
                            </p>
                          </div>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-white flex items-center justify-center text-neutral-200 border border-neutral-100 shadow-sm">
                          <ChevronRight size={16} />
                        </div>
                      </button>
                    ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="layer-amt" 
                initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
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
                    disabled={isInvalid} 
                    className="h-full w-full rounded-3xl flex items-center justify-center bg-accent text-neutral-900 disabled:opacity-30 disabled:grayscale transition-all active:scale-90"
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
      </div>
    </div>
  );
}