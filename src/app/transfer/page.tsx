'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft,
  ArrowRight,
  Delete,
  Check,
  RefreshCcw,
  ArrowLeftRight,
  ChevronDown
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';
import { TransactionSuccess } from '@/components/TransactionSuccess';

export default function TransferPage() {
  const router = useRouter();
  const [step, setStep] = useState(1); 
  const [sourceId, setSourceId] = useState<string | null>(null);
  const [destId, setDestId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [txId, setTxId] = useState('');
  
  const { goals, transferAmount, currency, isLoaded } = useSavingsGoals();

  if (!isLoaded) return null;

  const sourceGoal = goals.find(g => g.id === sourceId);
  const destGoal = goals.find(g => g.id === destId);
  const currentVal = parseFloat(displayValue);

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

  const handleConfirm = async () => {
    if (!sourceId || !destId || isInvalid || displayValue === '0') return;
    
    const newBaseId = generateTransactionId();
    setTxId(newBaseId);
    
    await transferAmount(sourceId, destId, currentVal, newBaseId);
    setIsSuccess(true);
  };

  const resetSelection = () => {
    setSourceId(null);
    setDestId(null);
    setDisplayValue('0');
    setStep(1);
  };

  return (
    <div className="min-h-svh w-full bg-white flex flex-col font-sans text-neutral-900 pb-safe pt-safe overflow-hidden overscroll-none">
      <TransactionSuccess 
        show={isSuccess}
        type="transfer"
        amount={currentVal}
        currency={currency}
        goalName={destGoal?.name || ''}
        sourceGoalName={sourceGoal?.name}
        transactionId={txId}
      />

      <header className="px-6 py-4 flex items-center justify-between border-b border-neutral-50 bg-white">
        <button 
          onClick={() => step === 1 ? router.back() : setStep(1)} 
          className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:scale-90 transition-all shrink-0"
        >
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        
        {/* SELECTEURS DANS LE HEADER */}
        <div className="flex items-center gap-2 flex-1 justify-center px-2">
          {/* DEPUIS */}
          <div className="relative flex-1 max-w-[120px]">
            <div className={cn(
              "h-9 px-2.5 rounded-xl border flex items-center justify-between gap-1 transition-all",
              sourceId ? "bg-primary/5 border-primary/20 text-primary" : "bg-neutral-50 border-neutral-100 text-neutral-400"
            )}>
              <span className="text-[10px] font-bold truncate">
                {sourceGoal ? sourceGoal.name : "Depuis"}
              </span>
              <ChevronDown size={12} className="shrink-0 opacity-40" />
            </div>
            <select 
              value={sourceId || ''}
              onChange={(e) => setSourceId(e.target.value)}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer appearance-none"
            >
              <option value="" disabled>Depuis</option>
              {goals.filter(g => g.currentAmount > 0).map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.name} ({Math.round(goal.currentAmount).toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <ArrowRight size={12} className="text-neutral-200 shrink-0" />

          {/* VERS */}
          <div className="relative flex-1 max-w-[120px]">
            <div className={cn(
              "h-9 px-2.5 rounded-xl border flex items-center justify-between gap-1 transition-all",
              destId ? "bg-accent/10 border-accent/20 text-neutral-900" : "bg-neutral-50 border-neutral-100 text-neutral-400"
            )}>
              <span className="text-[10px] font-bold truncate">
                {destGoal ? destGoal.name : "Vers"}
              </span>
              <ChevronDown size={12} className="shrink-0 opacity-40" />
            </div>
            <select 
              value={destId || ''}
              onChange={(e) => setDestId(e.target.value)}
              disabled={!sourceId}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer appearance-none disabled:cursor-not-allowed"
            >
              <option value="" disabled>Vers</option>
              {goals.filter(g => g.id !== sourceId).map((goal) => (
                <option key={goal.id} value={goal.id}>{goal.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="w-10 flex justify-end shrink-0">
          {(sourceId || destId) && (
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
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, filter: 'blur(10px)' }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className="flex-1 flex flex-col space-y-8 pt-10"
            >
              <div className="text-center space-y-1">
                <h2 className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">Flux Interne</h2>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">Configurez l'itinéraire en haut</p>
              </div>

              <section className="flex-1 flex flex-col justify-center items-center py-4">
                 <div className="relative h-48 w-48 flex items-center justify-center">
                    <div className="absolute inset-0 bg-neutral-50 rounded-[48px] rotate-6" />
                    <div className="absolute inset-0 bg-primary/5 rounded-[48px] -rotate-3 animate-pulse" />
                    <ArrowLeftRight size={64} className="text-neutral-200 relative z-10" />
                 </div>
              </section>

              <div className="mt-auto pb-10">
                <Button 
                  onClick={() => setStep(2)}
                  disabled={!sourceId || !destId}
                  className="w-full h-14 rounded-2xl bg-primary text-white text-[14px] font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2 group"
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
              className="flex-1 flex flex-col space-y-8 pt-8"
            >
              <div className="flex-1 flex flex-col items-center justify-center space-y-2">
                <span className={cn(
                  "text-6xl font-[1000] tracking-tighter tabular-nums transition-colors",
                  isInvalid ? "text-rose-500" : "text-neutral-900"
                )}>{displayValue}</span>
                <div className="mt-2 flex justify-center w-full">
                  <span className="text-[11px] font-black text-neutral-200 uppercase tracking-[0.3em]">{currency}</span>
                </div>
                {isExceedingSource && (
                    <p className="text-[10px] font-bold text-rose-400 tracking-widest animate-pulse mt-4">
                      <span className="uppercase opacity-60">Max disponible:</span> {Math.round(sourceGoal?.currentAmount || 0).toLocaleString()} {currency}
                    </p>
                )}
              </div>

              <section className="grid grid-cols-3 gap-y-4 gap-x-12 items-center justify-items-center w-full max-w-xs mx-auto pb-10">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                  <button key={num} onClick={() => handleKeyPress(num.toString())} className="text-2xl font-bold p-4 active:scale-90 transition-transform">{num}</button>
                ))}
                <div className="w-12 h-12" />
                <button onClick={() => handleKeyPress('0')} className="text-2xl font-bold p-4 active:scale-90 transition-transform">0</button>
                <button onClick={() => handleKeyPress('DEL')} className="p-4 active:scale-90 transition-transform text-neutral-300">
                  <Delete size={24} />
                </button>
              </section>

              <div className="pb-6">
                <Button 
                  onClick={handleConfirm} 
                  disabled={isInvalid || displayValue === '0'}
                  className="w-full h-14 rounded-2xl bg-primary text-white text-[14px] font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2 group"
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
