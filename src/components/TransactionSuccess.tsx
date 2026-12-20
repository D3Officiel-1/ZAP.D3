'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Copy, Share2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { IOS_FONT, haptic } from '@/components/ios-ui';

/* =========================================================
   REÇU D'OPÉRATION — iOS 27
   Confirmation plein écran : icône, montant, reçu, actions.
   ========================================================= */

interface TransactionSuccessProps {
  show: boolean;
  type: 'deposit' | 'withdraw' | 'transfer';
  amount: number;
  currency: string;
  goalName: string;
  sourceGoalName?: string;
  transactionId?: string;
  /** Si fourni, affiche le bouton « Voir le coffre ». */
  goalId?: string;
}

const CONFIG = {
  deposit: { title: 'Versement effectué', color: '#34C759', sign: '+' },
  withdraw: { title: 'Retrait effectué', color: '#FF9500', sign: '−' },
  transfer: { title: 'Transfert effectué', color: 'hsl(var(--primary))', sign: '' },
} as const;

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export function TransactionSuccess({
  show,
  type,
  amount,
  currency,
  goalName,
  sourceGoalName,
  transactionId,
  goalId,
}: TransactionSuccessProps) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();

  const [refId, setRefId] = useState('');
  const [when, setWhen] = useState<Date | null>(null);
  const [copied, setCopied] = useState(false);
  const [canShare, setCanShare] = useState(false);

  // Fige la date, la référence et bloque le défilement du fond tant que l'écran est affiché
  useEffect(() => {
    if (!show) return;

    setWhen(new Date());
    setCanShare(typeof navigator !== 'undefined' && 'share' in navigator);
    haptic('success');

    if (transactionId) {
      setRefId(transactionId);
    } else {
      const randomPart = Math.random().toString(36).toUpperCase().substring(2, 6);
      setRefId(`D3-TXN-${format(new Date(), 'yyyyMMdd')}-${randomPart}`);
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [show, transactionId]);

  const cfg = CONFIG[type];

  const subtitle =
    type === 'deposit'
      ? `Ajouté à « ${goalName} »`
      : type === 'withdraw'
      ? `Retiré de « ${goalName} »`
      : `De « ${sourceGoalName ?? 'un coffre'} » vers « ${goalName} »`;

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(refId);
      haptic('light');
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* presse-papiers indisponible */
    }
  };

  const shareReceipt = async () => {
    haptic('light');
    try {
      await navigator.share({
        title: cfg.title,
        text: `${cfg.title} · ${cfg.sign}${fmt(amount)} ${currency} · ${goalName} · Réf. ${refId}`,
      });
    } catch {
      /* partage annulé */
    }
  };

  const rows: { label: string; value: React.ReactNode }[] = [
    { label: type === 'transfer' ? 'Destination' : 'Coffre', value: goalName },
    ...(sourceGoalName ? [{ label: 'Source', value: sourceGoalName }] : []),
    {
      label: 'Date',
      value: when ? format(when, 'd MMM yyyy, HH:mm', { locale: fr }) : '—',
    },
    {
      label: 'Référence',
      value: (
        <button
          type="button"
          onClick={copyRef}
          className="flex items-center gap-1.5 font-mono text-[13px] active:opacity-50"
          aria-label="Copier la référence"
        >
          {refId}
          {copied ? <Check size={13} className="text-[#34C759]" /> : <Copy size={13} className="text-muted-foreground" />}
        </button>
      ),
    },
  ];

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={cfg.title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="ios-scroll fixed inset-0 z-[1000] overflow-y-auto bg-background text-foreground"
          style={{ fontFamily: IOS_FONT }}
        >
          <div className="mx-auto flex min-h-full w-full max-w-[420px] flex-col px-6 pb-safe pt-safe">
            {/* ---------- ICÔNE ---------- */}
            <div className="flex flex-col items-center pt-[12vh]">
              <div className="relative flex h-[96px] w-[96px] items-center justify-center">
                {!reduceMotion && (
                  <motion.span
                    initial={{ scale: 1, opacity: 0.35 }}
                    animate={{ scale: 1.9, opacity: 0 }}
                    transition={{ duration: 1.3, ease: 'easeOut', delay: 0.15 }}
                    className="absolute inset-0 rounded-full"
                    style={{ backgroundColor: cfg.color }}
                  />
                )}
                <motion.span
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                  className="relative flex h-full w-full items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: cfg.color }}
                >
                  <Check size={46} strokeWidth={3.2} />
                </motion.span>
              </div>

              <motion.div
                initial={{ y: 14, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="mt-8 text-center"
              >
                <p className="text-[17px] text-muted-foreground">{cfg.title}</p>
                <p className="mt-2 flex items-baseline justify-center gap-2">
                  <span className="text-[52px] font-bold leading-none tracking-[-0.035em] tabular-nums">
                    {cfg.sign}
                    {fmt(amount)}
                  </span>
                  <span className="text-[20px] font-semibold text-muted-foreground">{currency}</span>
                </p>
                <p className="mx-auto mt-3 max-w-[300px] text-[15px] leading-snug text-muted-foreground">
                  {subtitle}
                </p>
              </motion.div>
            </div>

            {/* ---------- REÇU ---------- */}
            <motion.section
              initial={{ y: 24, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.35, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="card-apple mt-10"
            >
              {rows.map((row, i) => (
                <div key={row.label} className="relative flex items-center justify-between gap-4 px-4 py-3.5">
                  <span className="text-[15px] text-muted-foreground">{row.label}</span>
                  <span className="min-w-0 truncate text-right text-[15px] font-medium">{row.value}</span>
                  {i < rows.length - 1 && (
                    <span aria-hidden className="absolute bottom-0 left-4 right-0 h-[0.5px] bg-[var(--separator)]" />
                  )}
                </div>
              ))}
            </motion.section>

            {canShare && (
              <button
                type="button"
                onClick={shareReceipt}
                className="mx-auto mt-5 flex items-center gap-1.5 text-[15px] font-medium text-primary transition-opacity active:opacity-50"
              >
                <Share2 size={15} /> Partager le reçu
              </button>
            )}

            {/* ---------- ACTIONS ---------- */}
            <div className="mt-auto space-y-3 pb-6 pt-10">
              {goalId && (
                <Button variant="tinted" size="lg" className="w-full" onClick={() => router.replace(`/goal/${goalId}`)}>
                  Voir le coffre
                </Button>
              )}
              <Button size="lg" className="w-full" hapticIntensity="medium" onClick={() => router.replace('/home')}>
                Terminé
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}