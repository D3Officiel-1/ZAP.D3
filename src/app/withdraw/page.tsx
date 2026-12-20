'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Delete, Target, ChevronsUpDown, ShieldCheck, ScanFace, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { TransactionSuccess } from '@/components/TransactionSuccess';
import { authenticateBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';
import { useToast } from '@/hooks/use-toast';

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
  } catch (e) {}
};

export default function WithdrawPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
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

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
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

  const handleConfirm = async () => {
    if (!canConfirm) return;

    // Sécurité supplémentaire pour les retraits
    const settings = {
      biometricsEnabled: localStorage.getItem('app-biometrics') === 'true',
      hasCredential: hasRegisteredBiometrics()
    };

    if (settings.biometricsEnabled && settings.hasCredential) {
      setIsConfirming(true);
      const success = await authenticateBiometrics();
      setIsConfirming(false);
      
      if (!success) {
        toast({ variant: 'destructive', title: 'Authentification échouée', description: 'Le retrait a été annulé par sécurité.' });
        return;
      }
    }

    setIsSubmitting(true);
    const newTxId = generateTransactionId();
    setTxId(newTxId);

    try {
      await updateAmount(selectedGoalId!, -currentVal, newTxId);
      setIsSuccess(true);
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Erreur', description: e.message });
      setIsSubmitting(false);
    }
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

      <header className="fixed inset-x-0 top-0 z-30 glass-header pt-safe">
        <div className="relative flex h-12 items-center justify-between px-4">
          <button onClick={() => router.back()} className="-ml-1 px-1 py-2 text-[17px] text-primary transition-opacity active:opacity-40">Annuler</button>
          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-[-0.01em]">Retrait</h1>
          <div className="w-14" />
        </div>
      </header>

      <main className="flex flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+16px)] pt-[calc(env(safe-area-inset-top)+64px)]">
        {/* SOURCE */}
        <section className="relative">
          <div className="flex items-center justify-between rounded-[20px] bg-white px-4 py-3 shadow-apple transition-all active:bg-neutral-50">
            <div className="flex min-w-0 items-center gap-3">
              <div className={cn('flex h-9 w-9 shrink-0 rounded-[10px] items-center justify-center transition-colors', selectedGoal ? 'bg-rose-500 text-white' : 'bg-black/[0.06] text-[#8E8E93]')}>
                <Target size={18} strokeWidth={2.4} />
              </div>
              <div className="min-w-0">
                <p className="text-[13px] leading-tight" style={{ color: SECONDARY }}>Depuis</p>
                <p className="truncate text-[17px] font-medium leading-tight tracking-[-0.01em]">
                  {selectedGoal ? selectedGoal.name : fundedGoals.length === 0 ? 'Aucun projet alimenté' : 'Choisir un projet'}
                </p>
              </div>
            </div>
            <ChevronsUpDown size={17} strokeWidth={2.2} style={{ color: '#C7C7CC' }} />
          </div>
          <select
            value={selectedGoalId || ''}
            onChange={(e) => { setSelectedGoalId(e.target.value); setDisplayValue('0'); }}
            disabled={fundedGoals.length === 0}
            className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
          >
            <option value="" disabled>Choisir un projet</option>
            {fundedGoals.map((g) => <option key={g.id} value={g.id}>{g.name} ({fmt(g.currentAmount)})</option>)}
          </select>
        </section>

        {/* DISPLAY */}
        <section className="flex flex-1 flex-col items-center justify-center py-4 text-center">
          <motion.div animate={isInvalid ? { x: [0, -7, 7, -4, 4, 0] } : { x: 0 }} className="flex items-baseline justify-center gap-2">
            <span className="text-[68px] font-light leading-none tracking-[-0.045em] tabular-nums" style={{ color: isInvalid ? RED : displayValue === '0' ? '#C7C7CC' : '#1C1C1E' }}>
              {fmt(currentVal)}
            </span>
            <span className="text-[22px] font-medium text-neutral-400">{currency}</span>
          </motion.div>

          <div className="mt-3 h-5">
            <AnimatePresence mode="wait">
              {isInvalid ? (
                <motion.p key="e" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[14px] font-medium text-rose-500">
                  Solde insuffisant · disponible {fmt(maxAvailable)} {currency}
                </motion.p>
              ) : selectedGoal ? (
                <motion.p key="i" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[14px] text-neutral-400">Disponible : {fmt(maxAvailable)} {currency}</motion.p>
              ) : (
                <p className="text-[14px] text-neutral-400">Choisissez un projet pour retirer</p>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            {SHARES.map((s) => (
              <button key={s.label} onClick={() => applyShare(s.ratio)} disabled={!selectedGoal} className={cn('rounded-full px-4 py-1.5 text-[14px] font-bold transition-all', selectedGoal ? 'bg-white shadow-apple active:scale-95' : 'bg-black/[0.04] text-black/20')}>
                {s.label}
              </button>
            ))}
          </div>
        </section>

        {/* KEYPAD */}
        <section className="mx-auto grid w-full max-w-[300px] grid-cols-3 justify-items-center gap-x-5 gap-y-3 pb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
            <button key={n} onClick={() => handleKeyPress(n)} className="flex h-16 w-16 items-center justify-center rounded-full bg-black/[0.05] text-[28px] font-medium active:scale-90 transition-all">{n}</button>
          ))}
          <div className="h-16 w-16" />
          <button onClick={() => handleKeyPress('0')} className="flex h-16 w-16 items-center justify-center rounded-full bg-black/[0.05] text-[28px] font-medium active:scale-90 transition-all">0</button>
          <button onClick={() => handleKeyPress('DEL')} className="flex h-16 w-16 items-center justify-center text-neutral-400 active:text-neutral-900 active:scale-90 transition-all"><Delete size={28} /></button>
        </section>

        {/* ACTION */}
        <button
          onClick={handleConfirm}
          disabled={!canConfirm || isConfirming}
          className={cn(
            'flex h-[56px] w-full items-center justify-center gap-2 rounded-[22px] text-[17px] font-bold transition-all',
            canConfirm ? 'bg-primary text-white shadow-xl shadow-primary/20 active:scale-[0.98]' : 'bg-black/[0.07] text-black/25'
          )}
        >
          {isConfirming ? <ScanFace className="animate-pulse" /> : isSubmitting ? <Loader2 className="animate-spin" /> : <ShieldCheck size={20} />}
          {isConfirming ? 'Confirmation biométrique...' : isSubmitting ? 'Traitement...' : 'Confirmer le retrait'}
        </button>
      </main>
    </div>
  );
}
