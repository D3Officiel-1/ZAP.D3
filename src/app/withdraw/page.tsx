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
const SHARES = [
  { label: '25 %', ratio: 0.25 },
  { label: '50 %', ratio: 0.5 },
  { label: 'Tout', ratio: 1 },
];

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

const tap = () => {
  try {
    if (typeof window !== 'undefined' && navigator.vibrate) navigator.vibrate(6);
  } catch (e) {
    /* Silent fail */
  }
};

export default function WithdrawPage() {
  const router = useRouter();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  /* Clavier physique */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.tagName === 'SELECT' || target.tagName === 'INPUT') return;
      if (/^[0-9]$/.test(e.key)) handleKeyPress(e.key);
      else if (e.key === 'Backspace') handleKeyPress('DEL');
      else if (e.key === 'Enter') handleConfirm();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [displayValue, selectedGoalId, isSubmitting]);

  if (!isLoaded) return null;

  const fundedGoals = goals.filter((g) => g.currentAmount > 0);
  const selectedGoal = goals.find((g) => g.id === selectedGoalId);
  const currentVal = parseFloat(displayValue);
  const maxAvailable = selectedGoal ? selectedGoal.currentAmount : 0;
  const isInvalid = !!selectedGoal && currentVal > maxAvailable;
  const canConfirm = !!selectedGoalId && displayValue !== '0' && !isInvalid && !isSubmitting;

  const handleConfirm = () => {
    if (!canConfirm) return;
    setIsSubmitting(true);

    const newTxId = generateTransactionId();
    setTxId(newTxId);

    // Initiation de la mutation sans bloquer l'interface
    updateAmount(selectedGoalId!, -currentVal, newTxId)
      .then(() => {
        setIsSuccess(true);
      })
      .catch((e) => {
        console.error(e);
        setIsSubmitting(false);
      });
  };

  const applyShare = (ratio: number) => {
    if (!selectedGoal) return;
    tap();
    const value = Math.floor(selectedGoal.currentAmount * ratio);
    setDisplayValue(String(Math.max(0, value)).slice(0, 9));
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
        {/* ---------- SOURCE ---------- */}
        <section className="relative">
          <div className="flex items-center justify-between rounded-[20px] bg-white px-4 py-3 shadow-apple transition-all active:bg-neutral-50">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={cn(
                  'flex h-9 w-9 shrink-0 rounded-[10px] items-center justify-center transition-colors duration-300',
                  selectedGoal ? 'text-white' : 'bg-black/[0.06] text-[#8E8E93]'
                )}
                style={selectedGoal ? { backgroundColor: RED } : undefined}
              >
                <Target size={18} strokeWidth={2.4} />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] leading-tight" style={{ color: SECONDARY }}>Depuis</p>
                <p
                  className="truncate text-[17px] font-medium leading-tight tracking-[-0.01em]"
                  style={{ color: selectedGoal ? undefined : SECONDARY }}
                >
                  {selectedGoal
                    ? selectedGoal.name
                    : fundedGoals.length === 0
                    ? 'Aucun projet alimenté'
                    : 'Choisir un projet'}
                </p>
              </div>
            </div>
            <ChevronsUpDown size={17} strokeWidth={2.2} style={{ color: '#C7C7CC' }} />
          </div>

          <select
            value={selectedGoalId || ''}
            onChange={(e) => {
              setSelectedGoalId(e.target.value);
              setDisplayValue('0');
            }}
            disabled={fundedGoals.length === 0}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
            aria-label="Sélectionner un projet"
          >
            <option value="" disabled>
              Choisir un projet
            </option>
            {fundedGoals.map((goal) => (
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
            className="flex items-baseline justify-center gap-2"
          >
            <span
              className="text-[68px] font-light leading-none tracking-[-0.045em] tabular-nums transition-colors duration-200 [@media(max-height:700px)]:text-[54px]"
              style={{ color: isInvalid ? RED : displayValue === '0' ? '#C7C7CC' : '#1C1C1E' }}
            >
              {fmt(currentVal)}
            </span>
            <span className="text-[22px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
          </motion.div>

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
                  exit={{ opacity: 0 }}
                  className="text-[14px]"
                  style={{ color: SECONDARY }}
                >
                  {fundedGoals.length === 0
                    ? 'Aucun fonds à retirer pour le moment'
                    : 'Choisis un projet pour retirer des fonds'}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* Raccourcis de parts */}
          <div className="mt-5 flex items-center justify-center gap-2">
            {SHARES.map(({ label, ratio }) => (
              <button
                key={label}
                onClick={() => applyShare(ratio)}
                disabled={!selectedGoal}
                className={cn(
                  'rounded-full px-4 py-1.5 text-[14px] font-medium tabular-nums transition-all duration-150 active:scale-95',
                  selectedGoal
                    ? 'bg-white shadow-apple active:bg-neutral-50'
                    : 'bg-black/[0.04] text-black/25'
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* ---------- KEYPAD ---------- */}
        <section className="mx-auto grid w-full max-w-[300px] grid-cols-3 justify-items-center gap-x-5 gap-y-3 [@media(max-height:700px)]:gap-y-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <KeyButton key={n} label={n} onClick={() => handleKeyPress(n)} />
          ))}
          <div className="h-[72px] w-[72px] [@media(max-height:700px)]:h-[60px] [@media(max-height:700px)]:w-[60px]" />
          <KeyButton label="0" onClick={() => handleKeyPress('0')} />
          <button
            onClick={() => handleKeyPress('DEL')}
            aria-label="Effacer"
            className="flex h-[72px] w-[72px] items-center justify-center text-[#8E8E93] transition-all duration-100 active:scale-90 active:text-[#1C1C1E] [@media(max-height:700px)]:h-[60px] [@media(max-height:700px)]:w-[60px]"
          >
            <Delete size={27} strokeWidth={1.6} />
          </button>
        </section>

        {/* ---------- ACTION ---------- */}
        <button
          onClick={handleConfirm}
          disabled={!canConfirm}
          className={cn(
            'mt-5 flex h-[54px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold tracking-[-0.01em] transition-all duration-200',
            canConfirm
              ? 'bg-primary text-white shadow-apple-lg active:scale-[0.98]'
              : 'bg-black/[0.07] text-black/25'
          )}
        >
          {isSubmitting ? 'Traitement…' : 'Confirmer le retrait'}
          {!isSubmitting && <ArrowRight size={18} strokeWidth={2.5} />}
        </button>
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