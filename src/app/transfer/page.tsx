'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft,
  ArrowRight,
  Delete,
  Check,
  RefreshCcw,
  ArrowLeftRight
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
    <div className="min-h-svh w-full bg-white flex flex-col font-sans text-neutral-900 pb-safe pt-safe overflow-hidden">
      <TransactionSuccess 
        show={isSuccess}
        type="transfer"
        amount={currentVal}
        currency={currency}
        goalName={destGoal?.name || ''}
        sourceGoalName={sourceGoal?.name}
        transactionId={txId}
      />

      <header className="px-6 py-4 flex items-center justify-between">
        <button 
          onClick={() => step === 1 ? router.back() : setStep(1)} 
          className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:scale-90 transition-all"
        >
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-lg font-bold tracking-tight">
          {step === 1 ? 'Itinéraire' : 'Montant'}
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
                <h2 className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">Flux Interne</h2>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">Sélectionnez les coffres</p>
              </div>

              <section className="flex-1 flex flex-col justify-center space-y-8 py-4">
                {/* Source Selection Card */}
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300 ml-1">Depuis</label>
                  <div className="relative">
                    <div className={cn(
                      "flex items-center gap-4 p-5 rounded-[24px] border transition-all h-20",
                      sourceId ? "bg-primary border-primary text-white shadow-xl shadow-primary/20" : "bg-neutral-50 border-neutral-100"
                    )}>
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center font-black text-lg",
                        sourceId ? "bg-white/20 text-white" : "bg-white text-neutral-300"
                      )}>
                        {sourceGoal ? sourceGoal.name.charAt(0) : '?'}
                      </div>
                      <span className={cn(
                        "text-[15px] font-bold",
                        sourceId ? "text-white" : "text-neutral-400"
                      )}>
                        {sourceGoal ? sourceGoal.name : "Choisir la source"}
                      </span>
                    </div>
                    <select 
                      value={sourceId || ''}
                      onChange={(e) => setSourceId(e.target.value)}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer appearance-none"
                    >
                      <option value="" disabled>Sélectionner un coffre</option>
                      {goals.filter(g => g.currentAmount > 0).map((goal) => (
                        <option key={goal.id} value={goal.id}>
                          {goal.name} ({Math.round(goal.currentAmount).toLocaleString()} {currency})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex justify-center">
                  <div className="h-10 w-10 rounded-full bg-neutral-50 flex items-center justify-center text-neutral-200">
                    <ArrowLeftRight size={20} />
                  </div>
                </div>

                {/* Destination Selection Card */}
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300 ml-1">Vers</label>
                  <div className="relative">
                    <div className={cn(
                      "flex items-center gap-4 p-5 rounded-[24px] border transition-all h-20",
                      destId ? "bg-accent border-accent text-neutral-900 shadow-xl shadow-accent/20" : "bg-neutral-50 border-neutral-100"
                    )}>
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center font-black text-lg",
                        destId ? "bg-black/10 text-neutral-900" : "bg-white text-neutral-300"
                      )}>
                        {destGoal ? destGoal.name.charAt(0) : '?'}
                      </div>
                      <span className={cn(
                        "text-[15px] font-bold",
                        destId ? "text-neutral-900" : "text-neutral-400"
                      )}>
                        {destGoal ? destGoal.name : "Choisir la destination"}
                      </span>
                    </div>
                    <select 
                      value={destId || ''}
                      onChange={(e) => setDestId(e.target.value)}
                      disabled={!sourceId}
                      className="absolute inset-0 opacity-0 w-full h-full cursor-pointer appearance-none disabled:cursor-not-allowed"
                    >
                      <option value="" disabled>Sélectionner un coffre</option>
                      {goals.filter(g => g.id !== sourceId).map((goal) => (
                        <option key={goal.id} value={goal.id}>
                          {goal.name}
                        </option>
                      ))}
                    </select>
                  </div>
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
              className="flex-1 flex flex-col space-y-8 pt-4"
            >
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-neutral-50 border border-neutral-100 shadow-sm">
                  <span className="text-[10px] font-black text-primary">{sourceGoal?.name}</span>
                  <ArrowRight size={12} className="text-neutral-300" />
                  <span className="text-[10px] font-black text-neutral-900 bg-accent px-2 py-0.5 rounded-md">{destGoal?.name}</span>
                </div>
              </div>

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