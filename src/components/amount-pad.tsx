'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Delete } from 'lucide-react';
import { cn } from '@/lib/utils';
import { haptic } from '@/components/ios-ui';

/* =========================================================
   SAISIE DE MONTANT — iOS 27
   Hook + pavé numérique + affichage, partagés par
   Retrait, Transfert (et Versement si vous le souhaitez).
   ========================================================= */

const MAX_DIGITS = 9;

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

/**
 * Gère la valeur saisie, le clavier physique et la touche Entrée.
 * `onEnter` est lu via une référence : jamais de valeur périmée.
 */
export function useAmountInput(onEnter?: () => void) {
  const [value, setValue] = useState('0');

  const press = useCallback((key: string) => {
    haptic('light');
    setValue((prev) => {
      if (key === 'DEL') return prev.length > 1 ? prev.slice(0, -1) : '0';
      if (prev === '0') return key === '0' ? prev : key;
      return prev.length >= MAX_DIGITS ? prev : prev + key;
    });
  }, []);

  const set = useCallback((n: number | string) => {
    const num = Math.max(0, Math.floor(Number(n)));
    setValue(Number.isFinite(num) ? String(num).slice(0, MAX_DIGITS) : '0');
  }, []);

  const add = useCallback((n: number) => {
    setValue((prev) => String(Math.min(10 ** MAX_DIGITS - 1, Number(prev) + n)));
  }, []);

  const reset = useCallback(() => setValue('0'), []);

  const enterRef = useRef(onEnter);
  enterRef.current = onEnter;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'SELECT' || target.tagName === 'INPUT')) return;
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') press('DEL');
      else if (e.key === 'Enter') enterRef.current?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press]);

  return { value, amount: parseFloat(value), isZero: value === '0', press, set, add, reset };
}

/** Montant géant avec secousse quand il est invalide. */
export function AmountDisplay({
  amount,
  currency,
  isZero,
  invalid,
}: {
  amount: number;
  currency: string;
  isZero: boolean;
  invalid?: boolean;
}) {
  return (
    <motion.div
      key={String(!!invalid)}
      animate={invalid ? { x: [0, -9, 9, -6, 6, 0] } : { x: 0 }}
      transition={{ duration: 0.4, ease: 'easeInOut' }}
      className="flex items-baseline justify-center gap-2"
    >
      <span
        className={cn(
          'text-[64px] font-light leading-none tracking-[-0.04em] tabular-nums transition-colors duration-300 [@media(max-height:700px)]:text-[52px]',
          invalid ? 'text-destructive' : isZero ? 'text-muted-foreground/40' : 'text-foreground'
        )}
      >
        {fmt(amount)}
      </span>
      <span className="text-[22px] font-semibold text-muted-foreground">{currency}</span>
    </motion.div>
  );
}

/** Pavé numérique 3 × 4. */
export function Keypad({ onPress }: { onPress: (key: string) => void }) {
  const size =
    'h-[68px] w-[68px] [@media(max-height:700px)]:h-[58px] [@media(max-height:700px)]:w-[58px]';

  return (
    <section className="mx-auto grid w-full max-w-[300px] grid-cols-3 justify-items-center gap-x-5 gap-y-3 [@media(max-height:700px)]:gap-y-2">
      {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((n) => (
        <KeyButton key={n} label={n} onClick={() => onPress(n)} sizeClass={size} />
      ))}
      <div className={size} />
      <KeyButton label="0" onClick={() => onPress('0')} sizeClass={size} />
      <button
        type="button"
        aria-label="Effacer"
        onClick={() => onPress('DEL')}
        className={cn(
          'flex items-center justify-center text-muted-foreground transition-transform active:scale-90 active:text-foreground',
          size
        )}
      >
        <Delete size={27} strokeWidth={1.5} />
      </button>
    </section>
  );
}

function KeyButton({
  label,
  onClick,
  sizeClass,
}: {
  label: string;
  onClick: () => void;
  sizeClass: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex touch-manipulation select-none items-center justify-center rounded-full bg-[var(--fill-secondary)] text-[30px] font-normal tabular-nums transition-[transform,background-color] duration-100 active:scale-95 active:bg-[var(--fill)] [@media(max-height:700px)]:text-[26px]',
        sizeClass
      )}
    >
      {label}
    </button>
  );
}