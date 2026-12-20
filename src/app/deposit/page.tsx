'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Delete, Target, ChevronsUpDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { TransactionSuccess } from '@/components/TransactionSuccess';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { IOS_FONT, haptic } from '@/components/ios-ui';

/* =========================================================
   VERSER — iOS 27
   ========================================================= */

const QUICK_AMOUNTS = [1000, 5000, 10000];
const MAX_DIGITS = 9;

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export default function DepositPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { goals, updateAmount, currency, isLoaded } = useSavingsGoals();

  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [txId, setTxId] = useState('');

  /* ---------- Valeurs dérivées ---------- */
  const selectedGoal = goals.find((g) => g.id === selectedGoalId);
  const currentVal = parseFloat(displayValue);
  const remainingLimit = selectedGoal ? Math.max(0, selectedGoal.targetAmount - selectedGoal.currentAmount) : 0;
  const minDeposit = selectedGoal?.minDeposit ?? 0;
  const overTarget = currentVal > remainingLimit && remainingLimit > 0;
  const belowMin = currentVal > 0 && minDeposit > 0 && currentVal < minDeposit;
  const isInvalid = overTarget || belowMin;
  const canConfirm = !!selectedGoalId && currentVal > 0 && !isInvalid && !isBusy && !isSuccess;

  /* ---------- Saisie ---------- */
  const handleKeyPress = (val: string) => {
    haptic('light');
    if (val === 'DEL') {
      setDisplayValue((prev) => (prev.length > 1 ? prev.slice(0, -1) : '0'));
    } else {
      setDisplayValue((prev) => {
        if (prev === '0') return val === '0' ? prev : val;
        if (prev.length >= MAX_DIGITS) return prev;
        return prev + val;
      });
    }
  };

  const addQuick = (n: number) => {
    haptic('selection');
    setDisplayValue((prev) => String(Math.min(10 ** MAX_DIGITS - 1, Number(prev) + n)));
  };

  const handleConfirm = async () => {
    if (!canConfirm || !selectedGoalId) return;

    setIsBusy(true);
    const newTxId = generateTransactionId();
    try {
      await updateAmount(selectedGoalId, currentVal, newTxId);
      setTxId(newTxId);
      haptic('success');
      setIsSuccess(true);
    } catch (e: any) {
      haptic('error');
      toast({ variant: 'destructive', title: e?.message || 'Versement impossible' });
    } finally {
      setIsBusy(false);
    }
  };

  /* Clavier physique — la référence évite les valeurs périmées */
  const confirmRef = useRef(handleConfirm);
  confirmRef.current = handleConfirm;
  const keyRef = useRef(handleKeyPress);
  keyRef.current = handleKeyPress;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLSelectElement) return;
      if (/^[0-9]$/.test(e.key)) keyRef.current(e.key);
      else if (e.key === 'Backspace') keyRef.current('DEL');
      else if (e.key === 'Enter') confirmRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!isLoaded) return null;

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <TransactionSuccess
        show={isSuccess}
        type="deposit"
        amount={currentVal}
        currency={currency}
        goalName={selectedGoal?.name || ''}
        transactionId={txId}
      />

      <header className="glass-header fixed inset-x-0 top-0 z-30 pt-safe">
        <div className="relative mx-auto flex h-[52px] max-w-[640px] items-center justify-between px-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="-ml-1 px-1 py-2 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            Annuler
          </button>
          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-[-0.01em]">
            Verser
          </h1>
          <div className="w-16" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-[calc(env(safe-area-inset-top,0px)+68px)]">
        {/* ---------- COFFRE ---------- */}
        <section className="relative">
          <div className="card-apple flex items-center justify-between gap-3 px-4 py-3 transition-colors active:bg-[var(--fill-pressed)]">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={cn(
                  'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] transition-colors duration-300',
                  selectedGoal ? 'bg-primary text-primary-foreground' : 'bg-[var(--fill)] text-muted-foreground'
                )}
              >
                <Target size={18} strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] text-muted-foreground">Vers le coffre</p>
                <p
                  className={cn(
                    'truncate text-[17px] font-semibold leading-tight tracking-[-0.01em]',
                    !selectedGoal && 'text-muted-foreground'
                  )}
                >
                  {selectedGoal ? selectedGoal.name : 'Choisir un coffre'}
                </p>
              </div>
            </div>
            <ChevronsUpDown size={16} strokeWidth={2} className="shrink-0 text-muted-foreground/60" />
          </div>

          <select
            value={selectedGoalId || ''}
            onChange={(e) => {
              haptic('selection');
              setSelectedGoalId(e.target.value);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
            aria-label="Sélectionner un coffre"
          >
            <option value="" disabled>
              Choisir un coffre
            </option>
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.name}
              </option>
            ))}
          </select>
        </section>

        {/* ---------- MONTANT ---------- */}
        <section className="flex flex-1 flex-col items-center justify-center py-4 text-center">
          <motion.div
            key={String(isInvalid)}
            animate={isInvalid ? { x: [0, -10, 10, -8, 8, 0] } : { x: 0 }}
            transition={{ duration: 0.4, ease: 'easeInOut' }}
            className="flex flex-col items-center"
          >
            <div className="flex items-baseline justify-center gap-2">
              <span
                className={cn(
                  'text-[64px] font-light leading-none tracking-[-0.04em] tabular-nums transition-colors duration-300',
                  isInvalid ? 'text-destructive' : displayValue === '0' ? 'text-muted-foreground/40' : 'text-foreground'
                )}
              >
                {fmt(currentVal)}
              </span>
              <span className="text-[22px] font-semibold text-muted-foreground">{currency}</span>
            </div>

            <div className="mt-4 min-h-[20px]">
              <AnimatePresence mode="wait">
                <motion.p
                  key={overTarget ? 'over' : belowMin ? 'min' : selectedGoal ? 'info' : 'hint'}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className={cn('text-[13px]', isInvalid ? 'font-semibold text-destructive' : 'text-muted-foreground')}
                >
                  {overTarget
                    ? `Dépasse l'objectif · reste ${fmt(remainingLimit)} ${currency}`
                    : belowMin
                    ? `Dépôt minimum : ${fmt(minDeposit)} ${currency}`
                    : selectedGoal
                    ? `Reste à épargner : ${fmt(remainingLimit)} ${currency}`
                    : 'Choisissez un coffre puis un montant'}
                </motion.p>
              </AnimatePresence>
            </div>
          </motion.div>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
            {QUICK_AMOUNTS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => addQuick(amt)}
                className="press h-9 rounded-full bg-[var(--fill)] px-4 text-[15px] font-medium tabular-nums"
              >
                +{fmt(amt)}
              </button>
            ))}
            {selectedGoal && remainingLimit > 0 && (
              <button
                type="button"
                onClick={() => {
                  haptic('selection');
                  setDisplayValue(String(Math.min(10 ** MAX_DIGITS - 1, Math.ceil(remainingLimit))));
                }}
                className="press h-9 rounded-full bg-primary/[0.12] px-4 text-[15px] font-medium text-primary"
              >
                Solder
              </button>
            )}
          </div>
        </section>

        {/* ---------- PAVÉ NUMÉRIQUE ---------- */}
        <section className="mx-auto mt-auto grid w-full max-w-[300px] grid-cols-3 justify-items-center gap-x-5 gap-y-3 pb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <KeyButton key={n} label={n} onClick={() => handleKeyPress(n)} />
          ))}
          <div className="h-[68px] w-[68px]" />
          <KeyButton label="0" onClick={() => handleKeyPress('0')} />
          <button
            type="button"
            aria-label="Effacer"
            onClick={() => handleKeyPress('DEL')}
            className="flex h-[68px] w-[68px] items-center justify-center text-muted-foreground transition-transform active:scale-90 active:text-foreground"
          >
            <Delete size={28} strokeWidth={1.5} />
          </button>
        </section>

        <Button
          size="lg"
          className="w-full"
          disabled={!canConfirm}
          loading={isBusy}
          hapticIntensity="medium"
          onClick={handleConfirm}
        >
          Confirmer le versement
        </Button>
      </main>
    </div>
  );
}

function KeyButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[68px] w-[68px] touch-manipulation items-center justify-center rounded-full bg-[var(--fill-secondary)] text-[30px] font-normal tabular-nums transition-[transform,background-color] duration-100 active:scale-95 active:bg-[var(--fill)]"
    >
      {label}
    </button>
  );
}