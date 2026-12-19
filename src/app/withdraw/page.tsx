'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Delete, Target, ChevronsUpDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { TransactionSuccess } from '@/components/TransactionSuccess';

const SECONDARY = '#8E8E93';
const RED = '#FF3B30';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

const tap = () => {
  try {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(6);
    }
  } catch (e) {
    // Fail silent
  }
};

export default function WithdrawPage() {
  const router = useRouter();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [txId, setTxId] = useState('');
  
  const { goals, updateAmount, currency, isLoaded } = useSavingsGoals();

  const handleKeyPress = (val: string) => {
    tap();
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

  /* Clavier physique */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) handleKeyPress(e.key);
      else if (e.key === 'Backspace') handleKeyPress('DEL');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!isLoaded) return null;

  const selectedGoal = goals.find(g => g.id === selectedGoalId);
  const currentVal = parseFloat(displayValue);
  const maxAvailable = selectedGoal ? selectedGoal.currentAmount : 0;
  const isInvalid = currentVal > maxAvailable;
  const canConfirm = !!selectedGoalId && displayValue !== '0' && !isInvalid;

  const handleConfirm = async () => {
    if (!canConfirm) return;

    const newTxId = generateTransactionId();
    setTxId(newTxId);

    await updateAmount(selectedGoalId!, -currentVal, newTxId);
    setIsSuccess(true);
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[#F2F2F7] text-[#1C1C1E] antialiased">
      <TransactionSuccess 
        show={isSuccess}
        type="withdraw"
        amount={currentVal}
        currency={currency}
        goalName={selectedGoal?.name || ''}
        transactionId={txId}
      />

      {/* ---------- HEADER ---------- */}
      <header className="fixed inset-x-0 top-0 z-30 glass-header pt-safe">
        <div className="relative flex h-12 items-center justify-between px-4">
          <button 
            onClick={() => router.back()} 
            className="-ml-1 px-1 py-2 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            Annuler
          </button>
          
          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-[-0.01em]">
            Retrait
          </h1>

          <div className="w-14" />
        </div>
      </header>

      <main className="flex flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-[calc(env(safe-area-inset-top)+64px)]">
        
        {/* ---------- SOURCE SELECTOR ---------- */}
        <section className="relative">
          <div className="flex items-center justify-between rounded-[20px] bg-white px-4 py-3 shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
            <div className="flex min-w-0 items-center gap-3">
              <div className={cn(
                "h-9 w-9 shrink-0 rounded-[10px] flex items-center justify-center transition-colors duration-300",
                selectedGoal ? "bg-rose-500 text-white" : "bg-black/[0.06] text-[#8E8E93]"
              )}>
                <Target size={18} strokeWidth={2.4} />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] leading-tight" style={{ color: SECONDARY }}>Depuis</p>
                <p className="truncate text-[17px] font-medium leading-tight tracking-[-0.01em]" style={{ color: selectedGoal ? undefined : SECONDARY }}>
                  {selectedGoal ? selectedGoal.name : 'Choisir un projet'}
                </p>
              </div>
            </div>
            <ChevronsUpDown size={17} strokeWidth={2.2} style={{ color: '#C7C7CC' }} />
          </div>

          <select 
            value={selectedGoalId || ''}
            onChange={(e) => setSelectedGoalId(e.target.value)}
            className="absolute inset-0 opacity-0 w-full h-full cursor-pointer appearance-none"
            aria-label="Sélectionner un coffre"
          >
            <option value="" disabled>Choisir un projet</option>
            {goals.filter(g => g.currentAmount > 0).map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.name} ({fmt(goal.currentAmount)})
              </option>
            ))}
          </select>
        </section>

        {/* ---------- DISPLAY ---------- */}
        <section className="flex flex-1 flex-col items-center justify-center py-4 text-center">
          <motion.div 
            key={String(isInvalid)}
            animate={isInvalid ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }}
            transition={{ duration: 0.4 }}
            className="flex flex-col items-center"
          >
            <div className="flex items-baseline justify-center gap-2">
              <span 
                className="text-[68px] font-light leading-none tracking-[-0.045em] tabular-nums transition-colors duration-200 [@media(max-height:700px)]:text-[54px]"
                style={{ color: isInvalid ? RED : displayValue === '0' ? '#C7C7CC' : '#1C1C1E' }}
              >
                {fmt(currentVal)}
              </span>
              <span className="text-[22px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
            </div>
            
            <div className="mt-3 h-5">
              <AnimatePresence mode="wait">
                {isInvalid ? (
                  <motion.p 
                    key="error"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-[14px] font-medium"
                    style={{ color: RED }}
                  >
                    Solde insuffisant · disponible {fmt(maxAvailable)} {currency}
                  </motion.p>
                ) : selectedGoal ? (
                  <motion.p 
                    key="info"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-[14px]"
                    style={{ color: SECONDARY }}
                  >
                    Disponible : {fmt(maxAvailable)} {currency}
                  </motion.p>
                ) : (
                  <motion.p 
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[14px]"
                    style={{ color: SECONDARY }}
                  >
                    Choisissez un projet pour retirer des fonds
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </section>

        {/* ---------- KEYPAD ---------- */}
        <section className="mx-auto grid w-full max-w-[300px] grid-cols-3 justify-items-center gap-x-5 gap-y-3 [@media(max-height:700px)]:gap-y-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <KeyButton key={num} label={num} onClick={() => handleKeyPress(num)} />
          ))}
          <div className="h-[72px] w-[72px] [@media(max-height:700px)]:h-[60px] [@media(max-height:700px)]:w-[60px]" />
          <KeyButton label="0" onClick={() => handleKeyPress('0')} />
          <button 
            onClick={() => handleKeyPress('DEL')} 
            className="flex h-[72px] w-[72px] items-center justify-center text-[#8E8E93] transition-all duration-100 active:scale-90 active:text-[#1C1C1E] [@media(max-height:700px)]:h-[60px] [@media(max-height:700px)]:w-[60px]"
          >
            <Delete size={27} strokeWidth={1.6} />
          </button>
        </section>

        {/* ---------- ACTION ---------- */}
        <footer className="mt-5">
          <button 
            onClick={handleConfirm}
            disabled={!canConfirm}
            className={cn(
              "flex h-[54px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold tracking-[-0.01em] transition-all duration-200",
              canConfirm 
                ? "bg-primary text-white shadow-[0_10px_24px_-8px_rgba(22,143,255,0.7),inset_0_1px_0_rgba(255,255,255,0.3)] active:scale-[0.98]" 
                : "bg-black/[0.07] text-black/25"
            )}
          >
            Confirmer le retrait
            <ArrowRight size={18} strokeWidth={2.5} />
          </button>
        </footer>
      </main>
    </div>
  );
}

function KeyButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex h-[72px] w-[72px] touch-manipulation select-none items-center justify-center rounded-full bg-black/[0.05] text-[30px] font-normal tabular-nums transition-[transform,background-color] duration-100 active:scale-95 active:bg-black/[0.14] [@media(max-height:700px)]:h-[60px] [@media(max-height:700px)]:w-[60px] [@media(max-height:700px)]:text-[26px]"
    >
      {label}
    </button>
  );
}
