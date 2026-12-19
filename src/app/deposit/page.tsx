'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Delete, Target, ChevronsUpDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { TransactionSuccess } from '@/components/TransactionSuccess';

const QUICK_AMOUNTS = [1000, 5000, 10000];

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

const tap = () => {
  try {
    if (typeof window !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(8);
    }
  } catch (e) {
    // Silent fail if vibration not supported
  }
};

export default function DepositPage() {
  const router = useRouter();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [txId, setTxId] = useState('');

  const { goals, updateAmount, currency, isLoaded } = useSavingsGoals();

  const handleKeyPress = (val: string) => {
    tap();
    if (val === 'DEL') {
      setDisplayValue((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    } else {
      setDisplayValue((prev) => {
        if (prev === '0') return val;
        if (prev.length >= 9) return prev;
        return prev + val;
      });
    }
  };

  /* Gestion du clavier physique */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) handleKeyPress(e.key);
      else if (e.key === 'Backspace') handleKeyPress('DEL');
      else if (e.key === 'Enter') handleConfirm();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [displayValue, selectedGoalId]);

  if (!isLoaded) return null;

  const selectedGoal = goals.find((g) => g.id === selectedGoalId);
  const currentVal = parseFloat(displayValue);
  const remainingLimit = selectedGoal ? Math.max(0, selectedGoal.targetAmount - selectedGoal.currentAmount) : 0;
  const isInvalid = currentVal > remainingLimit && remainingLimit > 0;
  const canConfirm = !!selectedGoalId && displayValue !== '0' && !isInvalid;

  const handleConfirm = async () => {
    if (!canConfirm) return;

    const newTxId = generateTransactionId();
    setTxId(newTxId);

    await updateAmount(selectedGoalId!, currentVal, newTxId);
    setIsSuccess(true);
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col bg-[#F2F2F7] text-[#1C1C1E] antialiased ios-scroll">
      <TransactionSuccess
        show={isSuccess}
        type="deposit"
        amount={currentVal}
        currency={currency}
        goalName={selectedGoal?.name || ''}
        transactionId={txId}
      />

      {/* Navigation Bar Translucide */}
      <header className="fixed inset-x-0 top-0 z-30 glass-header pt-safe">
        <div className="relative flex h-11 items-center justify-between px-4">
          <button
            onClick={() => router.back()}
            className="px-2 py-1 -ml-2 text-[17px] text-primary active:opacity-40 transition-opacity"
          >
            Annuler
          </button>

          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-tight">
            Verser
          </h1>

          <div className="w-16" />
        </div>
      </header>

      <main className="flex flex-1 flex-col px-6 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-[calc(env(safe-area-inset-top)+64px)]">
        
        {/* Sélecteur de Coffre Style iOS Inset Grouped */}
        <section className="relative mb-8">
          <div className="flex items-center justify-between rounded-[14px] bg-white px-4 py-3.5 shadow-apple transition-all active:bg-neutral-50">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-300',
                  selectedGoal ? 'bg-primary text-white' : 'bg-[#E9E9EB] text-[#8E8E93]'
                )}
              >
                <Target size={18} strokeWidth={2.5} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium uppercase tracking-wider text-[#8E8E93]">Vers le coffre</p>
                <p className={cn(
                  "truncate text-[17px] font-semibold tracking-tight",
                  !selectedGoal && "text-[#8E8E93]"
                )}>
                  {selectedGoal ? selectedGoal.name : 'Choisir un projet'}
                </p>
              </div>
            </div>
            <ChevronsUpDown size={16} strokeWidth={2} className="text-[#C7C7CC]" />
          </div>

          <select
            value={selectedGoalId || ''}
            onChange={(e) => setSelectedGoalId(e.target.value)}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
            aria-label="Sélectionner un projet"
          >
            <option value="" disabled>Choisir un projet</option>
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>{goal.name}</option>
            ))}
          </select>
        </section>

        {/* Zone d'affichage du montant - Épurée & Impactante */}
        <section className="flex flex-1 flex-col items-center justify-center py-4 text-center">
          <motion.div
            key={String(isInvalid)}
            animate={isInvalid ? { x: [0, -10, 10, -8, 8, 0] } : { x: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="flex flex-col items-center"
          >
            <div className="flex items-baseline justify-center gap-2">
              <span
                className="num text-6xl font-light tracking-tighter transition-colors duration-300"
                style={{ color: isInvalid ? 'var(--ios-red)' : displayValue === '0' ? '#C7C7CC' : '#1C1C1E' }}
              >
                {fmt(currentVal)}
              </span>
              <span className="text-xl font-semibold text-[#8E8E93]">{currency}</span>
            </div>

            <div className="mt-4 min-h-[20px]">
              <AnimatePresence mode="wait">
                {isInvalid ? (
                  <motion.p
                    key="error"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-[13px] font-semibold text-[#FF3B30]"
                  >
                    Dépasse la cible · reste {fmt(remainingLimit)} {currency}
                  </motion.p>
                ) : selectedGoal ? (
                  <motion.p
                    key="info"
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -5 }}
                    className="text-[13px] font-medium text-[#8E8E93]"
                  >
                    Cible : {fmt(selectedGoal.targetAmount)} {currency}
                  </motion.p>
                ) : (
                  <motion.p
                    key="hint"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-[13px] font-medium text-[#8E8E93]"
                  >
                    Précisez le montant du versement
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Raccourcis de Montants */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                onClick={() => { tap(); setDisplayValue(String(amt)); }}
                className="rounded-full bg-white px-4 py-2 text-[14px] font-semibold text-[#1C1C1E] shadow-apple active:bg-neutral-100 transition-all active:scale-95"
              >
                +{fmt(amt)}
              </button>
            ))}
          </div>
        </section>

        {/* Pavé Numérique Native-Feel */}
        <section className="mx-auto mt-auto grid w-full max-w-[280px] grid-cols-3 justify-items-center gap-x-8 gap-y-4 pb-8">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <KeyButton key={n} label={n} onClick={() => handleKeyPress(n)} />
          ))}
          <div className="h-16 w-16" />
          <KeyButton label="0" onClick={() => handleKeyPress('0')} />
          <button
            onClick={() => handleKeyPress('DEL')}
            className="flex h-16 w-16 items-center justify-center text-[#8E8E93] active:text-[#1C1C1E] active:scale-90 transition-all"
          >
            <Delete size={28} strokeWidth={1.5} />
          </button>
        </section>

        {/* Bouton de Confirmation Apple Style */}
        <button
          onClick={handleConfirm}
          disabled={!canConfirm}
          className={cn(
            'flex h-[56px] w-full items-center justify-center gap-2 rounded-2xl text-[17px] font-bold tracking-tight transition-all duration-300',
            canConfirm
              ? 'bg-primary text-white shadow-apple-lg active:scale-[0.98] active:brightness-95'
              : 'bg-[#D1D1D6] text-white'
          )}
        >
          Confirmer le versement
          <ArrowRight size={18} strokeWidth={2.5} />
        </button>
      </main>
    </div>
  );
}

function KeyButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex h-16 w-16 items-center justify-center rounded-full text-[28px] font-medium tabular-nums transition-all active:bg-[#E5E5EA] active:scale-95 touch-manipulation"
    >
      {label}
    </button>
  );
}
