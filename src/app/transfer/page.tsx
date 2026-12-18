'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft,
  ArrowRight,
  Delete,
  ArrowLeftRight,
  Check,
  Target,
  RefreshCcw
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';
import { TransactionSuccess } from '@/components/TransactionSuccess';

export default function TransferPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); // 1: Selection, 2: Amount
  const [sourceId, setSourceId] = useState<string | null>(null);
  const [destId, setDestId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  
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
  const isInvalid = isExceedingSource || isExceedingDest;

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
    if (!sourceId || !destId || isInvalid || displayValue === '0') return;
    transferAmount(sourceId, destId, currentVal);
    setIsSuccess(true);
  };

  const resetSelection = () => {
    setSourceId(null);
    setDestId(null);
    setDisplayValue('0');
    setStep(1);
  };

  const quickAmounts = [50, 100, 250, 500];

  return (
    <div className="min-h-svh w-full bg-white flex flex-col font-sans text-neutral-900 pb-safe pt-safe overflow-hidden">
      <TransactionSuccess 
        show={isSuccess}
        type="transfer"
        amount={currentVal}
        currency={currency}
        goalName={destGoal?.name || ''}
        sourceGoalName={sourceGoal?.name}
      />

      {/* HEADER */}
      <header className="px-6 py-4 flex items-center justify-between">
        <button 
          onClick={() => step === 1 ? router.back() : setStep(1)} 
          className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:scale-90 transition-all"
        >
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-lg font-bold tracking-tight">
          {step === 1 ? 'Sélecteur de flux' : 'Montant'}
        </h1>
        <div className="w-10">
          {(sourceId || destId) && step === 1 && (
            <button onClick={resetSelection} className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:rotate-180 transition-all">
              <RefreshCcw size={16} className="text-primary" />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col relative px-6 overflow-hidden">
        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div 
              key="step-selection"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20, filter: 'blur(10px)' }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="flex-1 flex flex-col space-y-8 pt-4"
            >
              <div className="space-y-1">
                <h2 className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">Itinéraire</h2>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">D'où vers où ?</p>
              </div>

              {/* SINGLE LINE SELECTION */}
              <section className="py-4">
                <div className="flex flex-col space-y-6">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                      !sourceId ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-neutral-50 text-neutral-300"
                    )}>
                      {!sourceId ? 'Source' : sourceGoal?.name}
                    </div>
                    <ArrowRight size={14} className={cn("transition-colors", sourceId ? "text-primary" : "text-neutral-100")} />
                    <div className={cn(
                      "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] transition-all",
                      sourceId && !destId ? "bg-accent text-neutral-900 shadow-lg shadow-accent/20" : 
                      destId ? "bg-accent text-neutral-900" : "bg-neutral-50 text-neutral-300"
                    )}>
                      {destId ? destGoal?.name : 'Destination'}
                    </div>
                  </div>

                  <div className="flex items-center gap-5 overflow-x-auto py-4 -mx-6 px-6 hide-scrollbar">
                    {goals.map((goal) => {
                      const isSource = sourceId === goal.id;
                      const isDest = destId === goal.id;
                      const canBeSource = goal.currentAmount > 0;
                      const isInactive = !isSource && !isDest && (sourceId && destId);

                      return (
                        <button 
                          key={goal.id} 
                          disabled={isInactive || (isSource && !!destId)}
                          onClick={() => {
                            if (!sourceId) {
                              if (canBeSource) setSourceId(goal.id);
                              else toast({ variant: 'destructive', title: "Solde nul", description: "Ce coffre est vide." });
                            } else if (!destId && goal.id !== sourceId) {
                              setDestId(goal.id);
                            } else if (isSource) {
                              setSourceId(null);
                              setDestId(null);
                            } else if (isDest) {
                              setDestId(null);
                            }
                          }}
                          className={cn(
                            "flex flex-col items-center gap-3 shrink-0 transition-all duration-500",
                            isInactive && "opacity-20 blur-[2px] scale-90",
                            !sourceId && !canBeSource && "opacity-40"
                          )}
                        >
                          <div className={cn(
                            "h-20 w-20 rounded-[32px] flex items-center justify-center text-3xl font-black transition-all duration-500",
                            isSource ? "bg-primary text-white shadow-2xl shadow-primary/30 ring-8 ring-primary/10 rotate-3 scale-110" : 
                            isDest ? "bg-accent text-neutral-900 shadow-2xl shadow-accent/30 ring-8 ring-accent/10 -rotate-3 scale-110" : 
                            "bg-neutral-50 text-neutral-300 active:scale-95"
                          )}>
                            {isSource ? <Check size={32} strokeWidth={3} /> : isDest ? <Target size={32} strokeWidth={3} /> : goal.name.charAt(0)}
                          </div>
                          <span className={cn(
                            "text-[11px] font-black uppercase tracking-[0.1em] transition-colors",
                            isSource ? "text-primary" : isDest ? "text-neutral-900" : "text-neutral-300"
                          )}>{goal.name.split(' ')[0]}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>

              <div className="mt-auto pb-10">
                <Button 
                  onClick={() => setStep(2)}
                  disabled={!sourceId || !destId}
                  className="w-full h-16 rounded-[24px] bg-primary text-white text-[14px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 flex items-center justify-center gap-2 group"
                >
                  Définir le montant <ArrowRight size={18} />
                </Button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="step-amount"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="flex-1 flex flex-col space-y-8 pt-4"
            >
              {/* SUMMARY CHIP */}
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-neutral-50 border border-neutral-100 shadow-sm">
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest">{sourceGoal?.name}</span>
                  <ArrowRight size={12} className="text-neutral-300" />
                  <span className="text-[10px] font-black text-accent-foreground bg-accent px-2 py-0.5 rounded-md uppercase tracking-widest">{destGoal?.name}</span>
                </div>
              </div>

              {/* AMOUNT SECTION */}
              <div className="flex-1 flex flex-col items-center justify-center space-y-8">
                <div className="text-center space-y-1">
                  <div className="flex items-baseline justify-center gap-2">
                    <span className={cn(
                      "text-7xl font-[1000] tracking-tighter tabular-nums transition-colors",
                      isInvalid ? "text-rose-500" : "text-neutral-900"
                    )}>{displayValue}</span>
                    <span className="text-xl font-black text-neutral-200 uppercase tracking-widest">{currency}</span>
                  </div>
                  {isExceedingSource && (
                      <p className="text-[10px] font-bold text-rose-400 uppercase tracking-widest animate-pulse">
                        Max: {Math.round(sourceGoal?.currentAmount || 0).toLocaleString()} {currency}
                      </p>
                  )}
                </div>

                <div className="flex gap-2.5">
                  {quickAmounts.map((amt) => (
                    <button 
                      key={amt}
                      onClick={() => setDisplayValue(amt.toString())}
                      className={cn(
                        "px-6 py-3 rounded-full text-[12px] font-black transition-all active:scale-95 border",
                        displayValue === amt.toString() ? "bg-accent border-accent text-neutral-900 shadow-lg shadow-accent/20" : "bg-neutral-50 border-neutral-100 text-neutral-400"
                      )}
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>

              {/* KEYPAD */}
              <section className="grid grid-cols-3 gap-y-4 gap-x-12 items-center justify-items-center w-full max-w-xs mx-auto pb-4">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button key={num} onClick={() => handleKeyPress(num.toString())} className="text-3xl font-bold p-4 active:scale-90 transition-transform">{num}</button>
                ))}
                <div className="w-12 h-12" />
                <button onClick={() => handleKeyPress('0')} className="text-3xl font-bold p-4 active:scale-90 transition-transform">0</button>
                <button onClick={() => handleKeyPress('DEL')} className="p-4 active:scale-90 transition-transform text-neutral-300">
                  <Delete size={28} />
                </button>
              </section>

              <div className="pb-10">
                <Button 
                  onClick={handleConfirm}
                  disabled={isInvalid || displayValue === '0'}
                  className="w-full h-16 rounded-[24px] bg-primary text-white text-[14px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 flex items-center justify-center gap-2 group"
                >
                  Valider le transfert <Check size={20} strokeWidth={3} />
                </Button>
              </div>
            </motion.div>
          )
        }
        </AnimatePresence>
      </main>
    </div>
  );
}
