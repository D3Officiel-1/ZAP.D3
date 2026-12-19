'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft,
  ArrowRight, 
  Delete, 
  Target, 
  ChevronsUpDown,
  ArrowLeftRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { TransactionSuccess } from '@/components/TransactionSuccess';

const SECONDARY = '#8E8E93';
const RED = '#FF3B30';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

const tap = () => {
  try {
    if (typeof window !== 'undefined' && navigator.vibrate) navigator.vibrate(6);
  } catch {
    /* indisponible sur iOS */
  }
};

export default function TransferPage() {
  const router = useRouter();
  const [sourceId, setSourceId] = useState<string | null>(null);
  const [destId, setDestId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [txId, setTxId] = useState('');

  const { goals, transferAmount, currency, isLoaded } = useSavingsGoals();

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
  }, [displayValue, sourceId, destId, isSubmitting]);

  if (!isLoaded) return null;

  const sourceGoal = goals.find((g) => g.id === sourceId);
  const destGoal = goals.find((g) => g.id === destId);
  const currentVal = parseFloat(displayValue);

  const maxAvailable = sourceGoal ? sourceGoal.currentAmount : 0;
  const isExceedingSource = !!sourceGoal && currentVal > maxAvailable;
  
  const remainingInDest = destGoal ? Math.max(0, destGoal.targetAmount - destGoal.currentAmount) : 0;
  const isExceedingDest = !!destGoal && destGoal.targetAmount > 0 && currentVal > remainingInDest;

  const isInvalid = isExceedingSource || isExceedingDest;
  const canConfirm = !!sourceId && !!destId && displayValue !== '0' && !isInvalid && !isSubmitting;

  const handleConfirm = async () => {
    if (!canConfirm) return;
    setIsSubmitting(true);

    try {
      const newTxId = generateTransactionId();
      setTxId(newTxId);
      await transferAmount(sourceId!, destId!, currentVal, newTxId);
      setIsSuccess(true);
    } catch (e) {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-[#F2F2F7] text-[#1C1C1E] antialiased">
      <TransactionSuccess
        show={isSuccess}
        type="transfer"
        amount={currentVal}
        currency={currency}
        goalName={destGoal?.name || ''}
        sourceGoalName={sourceGoal?.name}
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
            Transfert
          </h1>

          <div className="w-14" />
        </div>
      </header>

      <main className="flex flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-[calc(env(safe-area-inset-top)+64px)]">
        
        {/* ---------- SELECTEURS SOURCE & DESTINATION ---------- */}
        <section className="space-y-2">
          {/* SOURCE */}
          <div className="relative">
            <div className="flex items-center justify-between rounded-t-[20px] bg-white px-4 py-3 shadow-[0_0.5px_0_rgba(0,0,0,0.12)]">
              <div className="flex min-w-0 items-center gap-3">
                <div className={cn(
                  'flex h-9 w-9 shrink-0 rounded-[10px] items-center justify-center transition-colors',
                  sourceId ? 'bg-primary text-white' : 'bg-black/[0.06] text-[#8E8E93]'
                )}>
                  <ArrowLeftRight size={18} strokeWidth={2.4} />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] leading-tight" style={{ color: SECONDARY }}>Depuis</p>
                  <p className="truncate text-[17px] font-medium leading-tight tracking-[-0.01em]">
                    {sourceGoal ? sourceGoal.name : 'Choisir la source'}
                  </p>
                </div>
              </div>
              <ChevronsUpDown size={17} strokeWidth={2.2} style={{ color: '#C7C7CC' }} />
            </div>
            <select
              value={sourceId || ''}
              onChange={(e) => {
                setSourceId(e.target.value);
                if (e.target.value === destId) setDestId(null);
                setDisplayValue('0');
              }}
              className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
              aria-label="Sélectionner la source"
            >
              <option value="" disabled>Depuis</option>
              {goals.filter(g => g.currentAmount > 0).map((goal) => (
                <option key={goal.id} value={goal.id}>{goal.name} ({fmt(goal.currentAmount)})</option>
              ))}
            </select>
          </div>

          {/* DESTINATION */}
          <div className="relative">
            <div className="flex items-center justify-between rounded-b-[20px] bg-white px-4 py-3 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="flex min-w-0 items-center gap-3">
                <div className={cn(
                  'flex h-9 w-9 shrink-0 rounded-[10px] items-center justify-center transition-colors',
                  destId ? 'bg-accent text-neutral-900 shadow-[0_0_15px_rgba(255,238,0,0.3)]' : 'bg-black/[0.06] text-[#8E8E93]'
                )}>
                  <Target size={18} strokeWidth={2.4} />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] leading-tight" style={{ color: SECONDARY }}>Vers</p>
                  <p className="truncate text-[17px] font-medium leading-tight tracking-[-0.01em]">
                    {destGoal ? destGoal.name : 'Choisir la destination'}
                  </p>
                </div>
              </div>
              <ChevronsUpDown size={17} strokeWidth={2.2} style={{ color: '#C7C7CC' }} />
            </div>
            <select
              value={destId || ''}
              onChange={(e) => setDestId(e.target.value)}
              disabled={!sourceId}
              className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
              aria-label="Sélectionner la destination"
            >
              <option value="" disabled>Vers</option>
              {goals.filter(g => g.id !== sourceId).map((goal) => (
                <option key={goal.id} value={goal.id}>{goal.name}</option>
              ))}
            </select>
          </div>
        </section>

        {/* ---------- MONTANT ---------- */}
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
              {isExceedingSource ? (
                <motion.p
                  key="err-source"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="text-[14px] font-medium"
                  style={{ color: RED }}
                >
                  Solde source insuffisant · max {fmt(maxAvailable)} {currency}
                </motion.p>
              ) : isExceedingDest ? (
                <motion.p
                  key="err-dest"
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="text-[14px] font-medium"
                  style={{ color: RED }}
                >
                  Dépasse la cible cible · reste {fmt(remainingInDest)} {currency}
                </motion.p>
              ) : sourceGoal ? (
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
                  Précisez le montant à transférer
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* ---------- PAVÉ NUMÉRIQUE ---------- */}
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
              ? 'bg-primary text-white shadow-[0_10px_24px_-8px_rgba(22,143,255,0.7),inset_0_1px_0_rgba(255,255,255,0.3)] active:scale-[0.98]'
              : 'bg-black/[0.07] text-black/25'
          )}
        >
          {isSubmitting ? 'Transfert en cours…' : 'Confirmer le transfert'}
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