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

export default function TransferPage() {
  const router = useRouter();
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
    toast({ title: "Transfert réussi ! 💎" });
    setTimeout(() => router.push('/home'), 150);
  };

  const quickAmounts = [50, 100, 250, 500];

  const resetSelection = () => {
    setSourceId(null);
    setDestId(null);
    setDisplayValue('0');
  };

  return (
    <div className="min-h-svh w-full bg-white flex flex-col font-sans text-neutral-900 pb-safe pt-safe overflow-hidden">
      {/* HEADER */}
      <header className="px-6 py-4 flex items-center justify-between">
        <button onClick={() => router.back()} className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:scale-90 transition-all">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-lg font-bold tracking-tight">Flux de Transfert</h1>
        <div className="w-10">
          {(sourceId || destId) && (
            <button onClick={resetSelection} className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:rotate-180 transition-all">
              <RefreshCcw size={16} className="text-primary" />
            </button>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col px-6 space-y-7 overflow-y-auto hide-scrollbar">
        
        {/* RADICALLY REINVENTED SINGLE-LINE SELECTION */}
        <section className="pt-2">
          <div className="flex flex-col space-y-4">
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <div className={cn(
                  "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all",
                  !sourceId ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-neutral-100 text-neutral-400"
                )}>
                  {!sourceId ? 'Source' : sourceGoal?.name}
                </div>
                <ArrowRight size={12} className={cn("transition-colors", sourceId ? "text-primary" : "text-neutral-200")} />
                <div className={cn(
                  "px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-[0.2em] transition-all",
                  sourceId && !destId ? "bg-accent text-neutral-900 shadow-lg shadow-accent/20" : 
                  destId ? "bg-accent text-neutral-900" : "bg-neutral-100 text-neutral-400"
                )}>
                  {destId ? destGoal?.name : 'Destination'}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 overflow-x-auto py-3 -mx-1 px-1 hide-scrollbar">
              {goals.map((goal) => {
                const isSource = sourceId === goal.id;
                const isDest = destId === goal.id;
                const canBeSource = goal.currentAmount > 0;
                const isInactive = !isSource && !isDest && (sourceId && destId); // Both selected, others inactive

                return (
                  <button 
                    key={goal.id} 
                    disabled={isInactive || (isSource && !!destId)}
                    onClick={() => {
                      if (!sourceId) {
                        if (canBeSource) setSourceId(goal.id);
                        else toast({ variant: 'destructive', title: "Solde nul", description: "Impossible de transférer depuis un coffre vide." });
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
                      "flex flex-col items-center gap-2 shrink-0 transition-all duration-500",
                      isInactive && "opacity-20 blur-[1px] scale-90",
                      !sourceId && !canBeSource && "opacity-40"
                    )}
                  >
                    <div className={cn(
                      "h-16 w-16 rounded-[24px] flex items-center justify-center text-2xl font-black transition-all duration-500",
                      isSource ? "bg-primary text-white shadow-2xl shadow-primary/30 ring-4 ring-primary/10 rotate-3 scale-110" : 
                      isDest ? "bg-accent text-neutral-900 shadow-2xl shadow-accent/30 ring-4 ring-accent/10 -rotate-3 scale-110" : 
                      "bg-neutral-50 text-neutral-300 hover:bg-neutral-100"
                    )}>
                      {isSource ? <Check size={28} strokeWidth={3} /> : isDest ? <Target size={28} strokeWidth={3} /> : goal.name.charAt(0)}
                    </div>
                    <span className={cn(
                      "text-[10px] font-black uppercase tracking-wider transition-colors",
                      isSource ? "text-primary" : isDest ? "text-neutral-900" : "text-neutral-300"
                    )}>{goal.name.split(' ')[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* AMOUNT SECTION */}
        <section className={cn("flex-1 flex flex-col items-center justify-center space-y-6 transition-all duration-500", (!sourceId || !destId) && "opacity-10 blur-[4px] pointer-events-none")}>
          <div className="text-center space-y-1">
            <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-[0.2em]">Somme à déplacer</p>
            <div className="flex items-baseline justify-center gap-2">
              <span className={cn(
                "text-6xl font-[1000] tracking-tighter tabular-nums transition-colors",
                isInvalid ? "text-rose-500" : "text-neutral-900"
              )}>{displayValue}</span>
              <span className="text-lg font-black text-neutral-200 uppercase tracking-widest">{currency}</span>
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
                  "px-6 py-2.5 rounded-full text-[12px] font-black transition-all active:scale-95 border",
                  displayValue === amt.toString() ? "bg-accent border-accent text-neutral-900" : "bg-neutral-50 border-neutral-100 text-neutral-400"
                )}
              >
                {amt}
              </button>
            ))}
          </div>
        </section>

        {/* KEYPAD */}
        <section className={cn("grid grid-cols-3 gap-y-4 gap-x-12 items-center justify-items-center w-full max-w-xs mx-auto pb-10 transition-all duration-500", (!sourceId || !destId) && "opacity-20 pointer-events-none")}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button key={num} onClick={() => handleKeyPress(num.toString())} className="text-2xl font-bold p-4 active:scale-90 transition-transform">{num}</button>
          ))}
          <div className="w-12 h-12" />
          <button onClick={() => handleKeyPress('0')} className="text-2xl font-bold p-4 active:scale-90 transition-transform">0</button>
          <button onClick={() => handleKeyPress('DEL')} className="p-4 active:scale-90 transition-transform text-neutral-300">
            <Delete size={24} />
          </button>
        </section>
      </main>

      <footer className="px-6 pb-6 pt-2">
        <Button 
          onClick={handleConfirm}
          disabled={!sourceId || !destId || displayValue === '0' || isInvalid}
          className="w-full h-16 rounded-[22px] bg-primary text-white text-[14px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 flex items-center justify-center gap-2 group"
        >
          Valider le transfert <ArrowRight size={18} className="group-active:translate-x-1 transition-transform" />
        </Button>
      </footer>
    </div>
  );
}
