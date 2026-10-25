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
  className?: string;
}

const buttonBase =
  'relative flex select-none touch-manipulation ' +
  'items-center justify-center overflow-hidden rounded-full ' +
  'text-2xl font-medium outline-none transition-all ' +
  'duration-100 active:brightness-125 disabled:opacity-50 ' +
  'sm:text-3xl aspect-square';

const buttonStyles: Record<ButtonType, string> = {
  number: 'bg-neutral-100 text-neutral-900 border border-neutral-200/50',
  operator: 'bg-[#FF9500] text-white',
  special: 'bg-neutral-200 text-neutral-900 border border-neutral-300/50',
  equal: 'bg-[#FF9500] text-white',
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
      // Row 1
      {
        label: 'C',
        action: onClear,
        type: 'special',
        icon: RotateCcw,
        ariaLabel: 'Effacer tout',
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

      // Row 2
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

      // Row 3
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

      // Row 4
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

      // Row 5
      {
        label: '0',
        action: () => onAppend('0'),
        type: 'number',
        ariaLabel: 'Zéro',
        className: 'col-span-2 aspect-auto rounded-[40px] px-8 justify-start',
      },
      {
        label: '.',
        action: () => onAppend('.'),
        type: 'number',
        ariaLabel: 'Séparateur décimal',
      },
      {
        label: '=',
        action: onCalculate,
        type: 'equal',
        icon: Equal,
        ariaLabel: 'Calculer',
      },
    ],
    [onAppend, onClear, onCalculate]
  );

  return (
    <section
      aria-label="Calculatrice"
      className="math-calc-keypad mx-auto w-full max-w-[340px] sm:max-w-[400px] px-2"
    >
      <div
        role="group"
        aria-label="Touches"
        className="grid grid-cols-4 gap-3 sm:gap-4"
      >
        {buttons.map((button, idx) => {
          const Icon = button.icon;

          return (
            <motion.button
              key={`${button.label}-${idx}`}
              type="button"
              aria-label={button.ariaLabel}
              disabled={disabled}
              onClick={button.action}
              whileTap={
                shouldReduceMotion || disabled
                  ? undefined
                  : { scale: 0.92 }
              }
              className={cn(
                buttonBase,
                buttonStyles[button.type],
                button.className
              )}
            >
              {Icon ? (
                <Icon
                  aria-hidden="true"
                  className="h-7 w-7 sm:h-8 sm:w-8"
                  strokeWidth={2.5}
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
