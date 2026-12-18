'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft,
  ArrowRight,
  Delete,
  MoreHorizontal
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';
import { TransactionSuccess } from '@/components/TransactionSuccess';

export default function WithdrawPage() {
  const router = useRouter();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [txId, setTxId] = useState('');
  
  const { goals, updateAmount, currency, isLoaded } = useSavingsGoals();

  if (!isLoaded) return null;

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
  const maxAvailable = selectedGoal ? selectedGoal.currentAmount : 0;
  const isInvalid = currentVal > maxAvailable;

  const handleConfirm = async () => {
    if (!selectedGoalId || displayValue === '0' || isInvalid) return;

    const newTxId = generateTransactionId();
    setTxId(newTxId);

    await updateAmount(selectedGoalId, -currentVal, newTxId);
    setIsSuccess(true);
  };

  return (
    <div className="min-h-svh w-full bg-white flex flex-col font-sans text-neutral-900 pb-safe pt-safe overflow-hidden">
      <TransactionSuccess 
        show={isSuccess}
        type="withdraw"
        amount={currentVal}
        currency={currency}
        goalName={selectedGoal?.name || ''}
        transactionId={txId}
      />

      <header className="px-6 py-4 flex items-center justify-between">
        <button onClick={() => router.back()} className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:scale-90 transition-all">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-lg font-bold tracking-tight">Retirer</h1>
        
        <div className="relative">
          <button className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:scale-90 transition-all">
            <MoreHorizontal size={20} className="text-primary" />
          </button>
          <select 
            value={selectedGoalId || ''}
            onChange={(e) => setSelectedGoalId(e.target.value)}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer appearance-none"
            aria-label="Sélectionner un coffre"
          >
            <option value="" disabled>Choisir un projet</option>
            {goals.filter(g => g.currentAmount > 0).map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      <main className="flex-1 flex flex-col px-6 space-y-8 overflow-y-auto hide-scrollbar">
        <section className="flex-1 flex flex-col items-center justify-center space-y-6">
          <div className="text-center space-y-1">
            {selectedGoal && (
              <p className="text-[11px] font-black text-primary tracking-[0.2em] mb-4">
                <span className="uppercase opacity-40 mr-1">Depuis :</span> {selectedGoal.name}
              </p>
            )}
            <div className="flex flex-col items-center">
              <span className={cn(
                "text-6xl font-[1000] tracking-tighter tabular-nums transition-colors",
                isInvalid ? "text-rose-500" : "text-neutral-900"
              )}>{displayValue}</span>
              <div className="mt-2 flex justify-center w-full">
                <span className="text-[11px] font-black text-neutral-200 uppercase tracking-[0.3em]">{currency}</span>
              </div>
            </div>
            {selectedGoal && (
              <p className={cn(
                "text-[10px] font-bold uppercase tracking-widest mt-6 transition-colors",
                isInvalid ? "text-rose-400 animate-pulse" : "text-neutral-300"
              )}>
                Disponible : {Math.round(selectedGoal.currentAmount).toLocaleString()} {currency}
              </p>
            )}
          </div>
        </section>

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
      </main>

      <footer className="px-6 pb-6 pt-2">
        <Button 
          onClick={handleConfirm}
          disabled={!selectedGoalId || displayValue === '0' || isInvalid}
          className="w-full h-14 rounded-2xl bg-primary text-white text-[14px] font-bold shadow-xl shadow-primary/20 flex items-center justify-center gap-2 group"
        >
          Confirmer le retrait <ArrowRight size={18} className="group-active:translate-x-1 transition-transform" />
        </Button>
      </footer>
    </div>
  );
}
