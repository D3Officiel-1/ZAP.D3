'use client';

import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Target, ChevronsUpDown, ShieldCheck, ScanFace } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { TransactionSuccess } from '@/components/TransactionSuccess';
import { authenticateBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { IOS_FONT, haptic } from '@/components/ios-ui';
import { AmountDisplay, Keypad, useAmountInput } from '@/components/amount-pad';

/* =========================================================
   RETRAIT — iOS 27
   Confirmation biométrique si elle est activée.
   ========================================================= */

const SHARES = [
  { label: '25 %', ratio: 0.25 },
  { label: '50 %', ratio: 0.5 },
  { label: 'Tout', ratio: 1 },
];

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export default function WithdrawPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { goals, updateAmount, currency, isLoaded } = useSavingsGoals();

  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [txId, setTxId] = useState('');

  const confirmRef = useRef<() => void>();
  const { amount, isZero, press, set, reset } = useAmountInput(() => confirmRef.current?.());

  /* ---------- Valeurs dérivées ---------- */
  const fundedGoals = goals.filter((g) => g.currentAmount > 0);
  const selectedGoal = goals.find((g) => g.id === selectedGoalId);
  const maxAvailable = selectedGoal ? selectedGoal.currentAmount : 0;
  const exceeds = !!selectedGoal && amount > maxAvailable;
  const unlockTs = selectedGoal?.unlockDate;
  const isLocked = !!unlockTs && Date.now() < unlockTs;
  const canConfirm =
    !!selectedGoalId && amount > 0 && !exceeds && !isLocked && !isSubmitting && !isConfirming && !isSuccess;

  const handleConfirm = async () => {
    if (!canConfirm || !selectedGoalId) return;

    // Sécurité supplémentaire : biométrie si elle est activée
    const biometricsEnabled =
      localStorage.getItem('app-biometrics') === 'true' && hasRegisteredBiometrics();

    if (biometricsEnabled) {
      setIsConfirming(true);
      const ok = await authenticateBiometrics();
      setIsConfirming(false);

      if (!ok) {
        haptic('error');
        toast({
          variant: 'destructive',
          title: 'Authentification échouée',
          description: 'Le retrait a été annulé par sécurité.',
        });
        return;
      }
    }

    setIsSubmitting(true);
    const newTxId = generateTransactionId();
    try {
      await updateAmount(selectedGoalId, -amount, newTxId);
      setTxId(newTxId);
      haptic('success');
      setIsSuccess(true);
    } catch (e: any) {
      haptic('error');
      toast({ variant: 'destructive', title: 'Retrait impossible', description: e?.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  confirmRef.current = handleConfirm;

  if (!isLoaded) return null;

  const message = exceeds
    ? `Solde insuffisant · disponible ${fmt(maxAvailable)} ${currency}`
    : isLocked
    ? `Coffre verrouillé jusqu'au ${format(new Date(unlockTs as number), 'd MMMM yyyy', { locale: fr })}`
    : selectedGoal
    ? `Disponible : ${fmt(maxAvailable)} ${currency}`
    : 'Choisissez un coffre pour retirer';

  const buttonLabel = isConfirming
    ? 'Confirmation biométrique…'
    : isSubmitting
    ? 'Traitement…'
    : 'Confirmer le retrait';

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <TransactionSuccess
        show={isSuccess}
        type="withdraw"
        amount={amount}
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
            Retrait
          </h1>
          <div className="w-14" />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-[calc(env(safe-area-inset-top,0px)+68px)]">
        {/* ---------- SOURCE ---------- */}
        <section className="relative">
          <div className="card-apple flex items-center justify-between gap-3 px-4 py-3 transition-colors active:bg-[var(--fill-pressed)]">
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={cn(
                  'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] transition-colors duration-300',
                  selectedGoal ? 'bg-destructive text-white' : 'bg-[var(--fill)] text-muted-foreground'
                )}
              >
                <Target size={18} strokeWidth={2.2} />
              </span>
              <div className="min-w-0">
                <p className="text-[12px] text-muted-foreground">Depuis le coffre</p>
                <p
                  className={cn(
                    'truncate text-[17px] font-semibold leading-tight tracking-[-0.01em]',
                    !selectedGoal && 'text-muted-foreground'
                  )}
                >
                  {selectedGoal
                    ? selectedGoal.name
                    : fundedGoals.length === 0
                    ? 'Aucun coffre alimenté'
                    : 'Choisir un coffre'}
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
              reset();
            }}
            disabled={fundedGoals.length === 0}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
            aria-label="Sélectionner le coffre"
          >
            <option value="" disabled>
              Choisir un coffre
            </option>
            {fundedGoals.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({fmt(g.currentAmount)})
              </option>
            ))}
          </select>
        </section>

        {/* ---------- MONTANT ---------- */}
        <section className="flex flex-1 flex-col items-center justify-center py-4 text-center">
          <AmountDisplay amount={amount} currency={currency} isZero={isZero} invalid={exceeds} />

          <div className="mt-4 min-h-[20px]">
            <AnimatePresence mode="wait">
              <motion.p
                key={message}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className={cn(
                  'text-[13px]',
                  exceeds || isLocked ? 'font-semibold text-destructive' : 'text-muted-foreground'
                )}
              >
                {message}
              </motion.p>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2">
            {SHARES.map((s) => (
              <button
                key={s.label}
                type="button"
                disabled={!selectedGoal}
                onClick={() => {
                  haptic('selection');
                  set(Math.floor((selectedGoal?.currentAmount ?? 0) * s.ratio));
                }}
                className="press h-9 rounded-full bg-[var(--fill)] px-4 text-[15px] font-medium disabled:opacity-40"
              >
                {s.label}
              </button>
            ))}
          </div>
        </section>

        <Keypad onPress={press} />

        <Button
          size="lg"
          className="mt-5 w-full"
          disabled={!canConfirm}
          loading={isSubmitting || isConfirming}
          hapticIntensity="medium"
          onClick={handleConfirm}
        >
          {!isSubmitting && !isConfirming && <ShieldCheck />}
          {isConfirming && <ScanFace className="animate-pulse" />}
          {buttonLabel}
        </Button>
      </main>
    </div>
  );
}