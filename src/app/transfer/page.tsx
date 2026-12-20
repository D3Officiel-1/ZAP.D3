'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Target, ChevronsUpDown, ArrowLeftRight, ArrowUpDown } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { TransactionSuccess } from '@/components/TransactionSuccess';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { IOS_FONT, haptic } from '@/components/ios-ui';
import { AmountDisplay, Keypad, useAmountInput } from '@/components/amount-pad';

/* =========================================================
   TRANSFERT ENTRE COFFRES — iOS 27
   ========================================================= */

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export default function TransferPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { goals, transferAmount, currency, isLoaded } = useSavingsGoals();

  const [sourceId, setSourceId] = useState<string | null>(null);
  const [destId, setDestId] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [txId, setTxId] = useState('');

  const confirmRef = useRef<() => void>();
  const { amount, isZero, press, reset } = useAmountInput(() => confirmRef.current?.());

  /* ---------- Valeurs dérivées ---------- */
  const sourceGoal = goals.find((g) => g.id === sourceId);
  const destGoal = goals.find((g) => g.id === destId);

  const maxAvailable = sourceGoal ? sourceGoal.currentAmount : 0;
  const exceedsSource = !!sourceGoal && amount > maxAvailable;

  const remainingInDest = destGoal ? Math.max(0, destGoal.targetAmount - destGoal.currentAmount) : 0;
  const exceedsDest = !!destGoal && destGoal.targetAmount > 0 && amount > remainingInDest;

  const unlockTs = sourceGoal?.unlockDate;
  const sourceLocked = !!unlockTs && Date.now() < unlockTs;

  const invalid = exceedsSource || exceedsDest;
  const canConfirm =
    !!sourceId && !!destId && amount > 0 && !invalid && !sourceLocked && !isSubmitting && !isSuccess;

  const handleConfirm = async () => {
    if (!canConfirm || !sourceId || !destId) return;
    setIsSubmitting(true);

    const newTxId = generateTransactionId();
    try {
      await transferAmount(sourceId, destId, amount, newTxId);
      setTxId(newTxId);
      haptic('success');
      setIsSuccess(true);
    } catch (e: any) {
      haptic('error');
      toast({ variant: 'destructive', title: 'Transfert impossible', description: e?.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  confirmRef.current = handleConfirm;

  const swap = () => {
    const newSource = goals.find((g) => g.id === destId);
    if (!sourceId || !destId || !newSource || newSource.currentAmount <= 0) {
      haptic('error');
      return;
    }
    haptic('medium');
    setSourceId(destId);
    setDestId(sourceId);
    reset();
  };

  if (!isLoaded) return null;

  const message = exceedsSource
    ? `Solde insuffisant · max ${fmt(maxAvailable)} ${currency}`
    : exceedsDest
    ? `Dépasse la cible · reste ${fmt(remainingInDest)} ${currency}`
    : sourceLocked
    ? `Source verrouillée jusqu'au ${format(new Date(unlockTs as number), 'd MMMM yyyy', { locale: fr })}`
    : sourceGoal
    ? `Disponible : ${fmt(maxAvailable)} ${currency}`
    : 'Choisissez une source et une destination';

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <TransactionSuccess
        show={isSuccess}
        type="transfer"
        amount={amount}
        currency={currency}
        goalName={destGoal?.name || ''}
        sourceGoalName={sourceGoal?.name}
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
            Transfert
          </h1>
          <div className="w-14" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-[calc(env(safe-area-inset-top,0px)+68px)]">
        {/* ---------- SOURCE → DESTINATION ---------- */}
        <section className="card-apple relative">
          {/* Source */}
          <div className="relative">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] transition-colors duration-300',
                    sourceGoal ? 'bg-primary text-primary-foreground' : 'bg-[var(--fill)] text-muted-foreground'
                  )}
                >
                  <ArrowLeftRight size={18} strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] text-muted-foreground">Depuis</p>
                  <p
                    className={cn(
                      'truncate text-[17px] font-semibold leading-tight tracking-[-0.01em]',
                      !sourceGoal && 'text-muted-foreground'
                    )}
                  >
                    {sourceGoal ? sourceGoal.name : 'Choisir la source'}
                  </p>
                </div>
              </div>
              <ChevronsUpDown size={16} strokeWidth={2} className="mr-10 shrink-0 text-muted-foreground/60" />
            </div>
            <select
              value={sourceId || ''}
              onChange={(e) => {
                haptic('selection');
                setSourceId(e.target.value);
                if (e.target.value === destId) setDestId(null);
                reset();
              }}
              className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
              aria-label="Sélectionner la source"
            >
              <option value="" disabled>
                Depuis
              </option>
              {goals
                .filter((g) => g.currentAmount > 0)
                .map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.name} ({fmt(goal.currentAmount)})
                  </option>
                ))}
            </select>
          </div>

          <span aria-hidden className="mx-4 block h-[0.5px] bg-[var(--separator)] pl-[46px]" />

          {/* Destination */}
          <div className="relative">
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={cn(
                    'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] transition-colors duration-300',
                    destGoal ? 'bg-accent text-accent-foreground' : 'bg-[var(--fill)] text-muted-foreground'
                  )}
                >
                  <Target size={18} strokeWidth={2.2} />
                </span>
                <div className="min-w-0">
                  <p className="text-[12px] text-muted-foreground">Vers</p>
                  <p
                    className={cn(
                      'truncate text-[17px] font-semibold leading-tight tracking-[-0.01em]',
                      !destGoal && 'text-muted-foreground'
                    )}
                  >
                    {destGoal ? destGoal.name : 'Choisir la destination'}
                  </p>
                </div>
              </div>
              <ChevronsUpDown size={16} strokeWidth={2} className="mr-10 shrink-0 text-muted-foreground/60" />
            </div>
            <select
              value={destId || ''}
              onChange={(e) => {
                haptic('selection');
                setDestId(e.target.value);
              }}
              disabled={!sourceId}
              className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
              aria-label="Sélectionner la destination"
            >
              <option value="" disabled>
                Vers
              </option>
              {goals
                .filter((g) => g.id !== sourceId)
                .map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.name}
                  </option>
                ))}
            </select>
          </div>

          {/* Inverser */}
          <button
            type="button"
            onClick={swap}
            disabled={!sourceId || !destId}
            aria-label="Inverser la source et la destination"
            className="liquid-glass press absolute right-3 top-1/2 z-10 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-primary disabled:opacity-40"
          >
            <ArrowUpDown size={16} strokeWidth={2.4} />
          </button>
        </section>

        {/* ---------- MONTANT ---------- */}
        <section className="flex flex-1 flex-col items-center justify-center py-4 text-center">
          <AmountDisplay amount={amount} currency={currency} isZero={isZero} invalid={invalid} />

          <div className="mt-4 min-h-[20px]">
            <AnimatePresence mode="wait">
              <motion.p
                key={message}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className={cn(
                  'text-[13px]',
                  invalid || sourceLocked ? 'font-semibold text-destructive' : 'text-muted-foreground'
                )}
              >
                {message}
              </motion.p>
            </AnimatePresence>
          </div>
        </section>

        <Keypad onPress={press} />

        <Button
          size="lg"
          className="mt-5 w-full"
          disabled={!canConfirm}
          loading={isSubmitting}
          hapticIntensity="medium"
          onClick={handleConfirm}
        >
          {isSubmitting ? 'Transfert en cours…' : 'Confirmer le transfert'}
        </Button>
      </main>
    </div>
  );
}