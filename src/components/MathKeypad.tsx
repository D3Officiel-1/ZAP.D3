'use client';

import React, { memo, useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  RotateCcw,
  Divide,
  X,
  Minus,
  Plus,
  Delete,
  Equal,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MathKeypadProps {
  onAppend: (value: string) => void;
  onClear: () => void;
  onBackspace: () => void;
  onCalculate: () => void;
  disabled?: boolean;
}

type ButtonType = 'number' | 'operator' | 'special' | 'equal';

interface CalculatorButton {
  label: string;
  action: () => void;
  type: ButtonType;
  icon?: LucideIcon;
  ariaLabel: string;
}

const buttonBase =
  'relative flex min-h-14 w-full select-none touch-manipulation ' +
  'items-center justify-center overflow-hidden rounded-2xl ' +
  'border text-xl font-semibold outline-none ' +
  'transition-[background-color,border-color,box-shadow,color] ' +
  'duration-150 focus-visible:ring-2 focus-visible:ring-orange-500 ' +
  'focus-visible:ring-offset-2 focus-visible:ring-offset-background ' +
  'disabled:pointer-events-none disabled:opacity-45 ' +
  'active:scale-[0.97] motion-reduce:transform-none ' +
  'sm:min-h-[4.5rem] sm:rounded-3xl sm:text-2xl';

const buttonStyles: Record<ButtonType, string> = {
  number: [
    'border-white/60 bg-white/75 text-neutral-900 shadow-sm',
    'hover:border-white hover:bg-white/95',
    'dark:border-white/[0.09] dark:bg-white/[0.07]',
    'dark:text-white dark:hover:bg-white/[0.12]',
  ].join(' '),

  operator: [
    'border-orange-500/10 bg-orange-500/[0.09]',
    'text-orange-600 hover:bg-orange-500/[0.16]',
    'dark:border-orange-400/15 dark:bg-orange-400/[0.10]',
    'dark:text-orange-300 dark:hover:bg-orange-400/[0.17]',
  ].join(' '),

  special: [
    'border-black/[0.04] bg-black/[0.045]',
    'text-neutral-600 hover:bg-black/[0.08]',
    'dark:border-white/[0.06] dark:bg-white/[0.07]',
    'dark:text-neutral-200 dark:hover:bg-white/[0.12]',
  ].join(' '),

  equal: [
    'border-orange-400/30 bg-gradient-to-br',
    'from-orange-400 to-orange-600 text-white',
    'shadow-lg shadow-orange-500/20',
    'hover:from-orange-500 hover:to-orange-700',
    'dark:from-orange-400 dark:to-orange-600',
  ].join(' '),
};

export const MathKeypad = memo(function MathKeypad({
  onAppend,
  onClear,
  onBackspace,
  onCalculate,
  disabled = false,
}: MathKeypadProps) {
  const shouldReduceMotion = useReducedMotion();

  const buttons = useMemo<CalculatorButton[]>(
    () => [
      {
        label: 'C',
        action: onClear,
        type: 'special',
        icon: RotateCcw,
        ariaLabel: 'Effacer toute l’expression',
      },
      {
        label: '(',
        action: () => onAppend('('),
        type: 'special',
        ariaLabel: 'Parenthèse ouvrante',
      },
      {
        label: ')',
        action: () => onAppend(')'),
        type: 'special',
        ariaLabel: 'Parenthèse fermante',
      },
      {
        label: '÷',
        action: () => onAppend('÷'),
        type: 'operator',
        icon: Divide,
        ariaLabel: 'Division',
      },

      {
        label: '7',
        action: () => onAppend('7'),
        type: 'number',
        ariaLabel: 'Sept',
      },
      {
        label: '8',
        action: () => onAppend('8'),
        type: 'number',
        ariaLabel: 'Huit',
      },
      {
        label: '9',
        action: () => onAppend('9'),
        type: 'number',
        ariaLabel: 'Neuf',
      },
      {
        label: '×',
        action: () => onAppend('×'),
        type: 'operator',
        icon: X,
        ariaLabel: 'Multiplication',
      },

      {
        label: '4',
        action: () => onAppend('4'),
        type: 'number',
        ariaLabel: 'Quatre',
      },
      {
        label: '5',
        action: () => onAppend('5'),
        type: 'number',
        ariaLabel: 'Cinq',
      },
      {
        label: '6',
        action: () => onAppend('6'),
        type: 'number',
        ariaLabel: 'Six',
      },
      {
        label: '−',
        action: () => onAppend('-'),
        type: 'operator',
        icon: Minus,
        ariaLabel: 'Soustraction',
      },

      {
        label: '1',
        action: () => onAppend('1'),
        type: 'number',
        ariaLabel: 'Un',
      },
      {
        label: '2',
        action: () => onAppend('2'),
        type: 'number',
        ariaLabel: 'Deux',
      },
      {
        label: '3',
        action: () => onAppend('3'),
        type: 'number',
        ariaLabel: 'Trois',
      },
      {
        label: '+',
        action: () => onAppend('+'),
        type: 'operator',
        icon: Plus,
        ariaLabel: 'Addition',
      },

      {
        label: '.',
        action: () => onAppend('.'),
        type: 'number',
        ariaLabel: 'Séparateur décimal',
      },
      {
        label: '0',
        action: () => onAppend('0'),
        type: 'number',
        ariaLabel: 'Zéro',
      },
      {
        label: '⌫',
        action: onBackspace,
        type: 'special',
        icon: Delete,
        ariaLabel: 'Effacer le dernier caractère',
      },
      {
        label: '=',
        action: onCalculate,
        type: 'equal',
        icon: Equal,
        ariaLabel: 'Calculer le résultat',
      },
    ],
    [onAppend, onClear, onBackspace, onCalculate],
  );

  return (
    <section
      aria-label="Calculatrice"
      className={cn(
        'math-calc-keypad mx-auto w-full max-w-lg',
        'rounded-[2rem] border border-black/[0.05]',
        'bg-white/45 p-3 shadow-sm backdrop-blur-2xl',
        'dark:border-white/[0.08] dark:bg-neutral-900/45',
        'sm:rounded-[2.5rem] sm:p-5',
      )}
    >
      <div
        role="group"
        aria-label="Touches de la calculatrice"
        className="grid grid-cols-4 gap-2.5 sm:gap-3"
      >
        {buttons.map((button) => {
          const Icon = button.icon;

          return (
            <motion.button
              key={button.label}
              type="button"
              aria-label={button.ariaLabel}
              disabled={disabled}
              onClick={button.action}
              whileTap={
                shouldReduceMotion || disabled
                  ? undefined
                  : { scale: 0.96 }
              }
              transition={{ duration: 0.1, ease: 'easeOut' }}
              className={cn(
                buttonBase,
                buttonStyles[button.type],
              )}
            >
              {Icon ? (
                <Icon
                  aria-hidden="true"
                  className="pointer-events-none h-5 w-5 sm:h-6 sm:w-6"
                  strokeWidth={2.25}
                />
              ) : (
                <span aria-hidden="true">{button.label}</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </section>
  );
});

MathKeypad.displayName = 'MathKeypad';