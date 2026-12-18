'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft,
  Plus,
  ArrowRight,
  Delete,
  Wallet
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';

export default function DepositPage() {
  const router = useRouter();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  
  const { goals, updateAmount, currency, isLoaded } = useSavingsGoals();
  const { toast } = useToast();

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
  const remainingLimit = selectedGoal ? Math.max(0, selectedGoal.targetAmount - selectedGoal.currentAmount) : 0;
  const isInvalid = currentVal > remainingLimit && remainingLimit > 0;

  const handleConfirm = () => {
    if (!selectedGoalId || displayValue === '0' || isInvalid) return;
    updateAmount(selectedGoalId, currentVal);
    toast({ title: "Versement effectué ! 🚀" });
    setTimeout(() => router.push('/home'), 150);
  };

  const quickAmounts = [50, 100, 250, 500];

  return (
    <div className="min-h-svh w-full bg-white flex flex-col font-sans text-neutral-900 pb-safe pt-safe overflow-hidden">
      {/* HEADER */}
      <header className="px-6 py-4 flex items-center justify-between">
        <button onClick={() => router.back()} className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:scale-90 transition-all">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-lg font-bold tracking-tight">Verser</h1>
        <div className="w-10" /> {/* Spacer */}
      </header>

      <main className="flex-1 flex flex-col px-6 space-y-8 overflow-y-auto hide-scrollbar">
        {/* RECIPIENT SECTION */}
        <section className="space-y-4 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-neutral-400 uppercase tracking-wider">Vers quel coffre ?</h2>
            <button className="text-[11px] font-bold text-primary">Voir tout</button>
          </div>
          
          <div className="flex items-center gap-5 overflow-x-auto py-2 -mx-1 px-1 hide-scrollbar">
            <button className="flex flex-col items-center gap-2 shrink-0">
              <div className="h-14 w-14 rounded-full border-2 border-dashed border-neutral-100 flex items-center justify-center text-primary active:scale-95 transition-all">
                <Plus size={24} />
              </div>
              <span className="text-[10px] font-bold text-neutral-400 uppercase">Nouveau</span>
            </button>

            {goals.map((goal) => (
              <button 
                key={goal.id} 
                onClick={() => setSelectedGoalId(goal.id)}
                className="flex flex-col items-center gap-2 shrink-0 group"
              >
                <div className={cn(
                  "h-14 w-14 rounded-full flex items-center justify-center text-xl font-black transition-all active:scale-95",
                  selectedGoalId === goal.id ? "bg-accent text-neutral-900 ring-2 ring-accent ring-offset-2" : "bg-blue-50 text-primary"
                )}>
                  {goal.name.charAt(0)}
                </div>
                <span className={cn(
                  "text-[10px] font-bold uppercase transition-colors",
                  selectedGoalId === goal.id ? "text-primary" : "text-neutral-400"
                )}>{goal.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>
        </section>

        {/* SOURCE CARD (BLUE) */}
        <section className="bg-primary rounded-[28px] p-5 flex items-center justify-between text-white shadow-xl shadow-primary/20 relative overflow-hidden">
          <div className="absolute top-[-50%] right-[-10%] w-40 h-40 bg-white/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center gap-4 z-10">
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Wallet size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold opacity-60 uppercase tracking-widest">Depuis</p>
              <p className="text-[15px] font-black tracking-tight">Compte Externe</p>
            </div>
          </div>
          <div className="text-right z-10">
            <p className="text-[15px] font-black tracking-tight">Dépôt Libre</p>
          </div>
        </section>

        {/* AMOUNT SECTION */}
        <section className="flex-1 flex flex-col items-center justify-center space-y-6">
          <div className="text-center space-y-1">
            <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-[0.2em]">Montant à verser</p>
            <div className="flex items-baseline justify-center gap-2">
              <span className={cn(
                "text-6xl font-[1000] tracking-tighter tabular-nums transition-colors",
                isInvalid ? "text-rose-500" : "text-neutral-900"
              )}>{displayValue}</span>
              <span className="text-lg font-black text-neutral-200 uppercase tracking-widest">{currency}</span>
            </div>
            {selectedGoal && (
              <p className="text-[10px] font-bold text-primary uppercase tracking-widest">
                Cible: {Math.round(selectedGoal.targetAmount).toLocaleString()} {currency}
              </p>
            )}
          </div>

          {/* QUICK CHIPS */}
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
        <section className="grid grid-cols-3 gap-y-4 gap-x-12 items-center justify-items-center w-full max-w-xs mx-auto pb-10">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button key={num} onClick={() => handleKeyPress(num.toString())} className="text-2xl font-bold p-4 active:scale-90 transition-transform">{num}</button>
          ))}
          <div className="w-12 h-12" /> {/* Empty */}
          <button onClick={() => handleKeyPress('0')} className="text-2xl font-bold p-4 active:scale-90 transition-transform">0</button>
          <button onClick={() => handleKeyPress('DEL')} className="p-4 active:scale-90 transition-transform text-neutral-300">
            <Delete size={24} />
          </button>
        </section>
      </main>

      {/* FOOTER BUTTON */}
      <footer className="px-6 pb-6 pt-2">
        <Button 
          onClick={handleConfirm}
          disabled={!selectedGoalId || displayValue === '0' || isInvalid}
          className="w-full h-16 rounded-[22px] bg-primary text-white text-[14px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 flex items-center justify-center gap-2 group"
        >
          Continuer <ArrowRight size={18} className="group-active:translate-x-1 transition-transform" />
        </Button>
      </footer>
    </div>
  );
}
