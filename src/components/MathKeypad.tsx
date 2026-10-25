'use client';

import React, { memo } from 'react';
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
}

type ButtonType = 'number' | 'operator' | 'special' | 'equal';

interface CalculatorButton {
  label: string;
  action: () => void;
  type: ButtonType;
  icon?: LucideIcon;
  ariaLabel: string;
}

/**
 * Composant de pavé numérique standard réutilisable.
 */
export const MathKeypad = memo(function MathKeypad({
  onAppend,
  onClear,
  onBackspace,
  onCalculate,
}: MathKeypadProps) {
  const shouldReduceMotion = useReducedMotion();

  const calcButtons: CalculatorButton[] = [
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
      ariaLabel: 'Virgule décimale',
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
  ];

  return (
    <section
      aria-label="Pavé numérique"
      className={cn(
        'math-calc-keypad',
        'mx-auto grid w-full max-w-lg grid-cols-4',
        'gap-3 p-4 sm:gap-4 sm:p-6',
      )}
    >
      {calcButtons.map((btn) => {
        const Icon = btn.icon;

        return (
          <motion.button
            key={btn.label}
            type="button"
            aria-label={btn.ariaLabel}
            onClick={btn.action}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className={cn(
              'flex h-16 w-full items-center justify-center rounded-2xl text-xl font-bold transition-all sm:h-20 sm:text-2xl',
              
              // Chiffres: Design standard propre
              btn.type === 'number' && [
                'bg-white text-neutral-900 border border-neutral-200 shadow-sm',
                'hover:bg-neutral-50 active:bg-neutral-100'
              ],

              // Opérateurs et Touches spéciales: Gris clair discret
              (btn.type === 'operator' || btn.type === 'special') && [
                'bg-neutral-100 text-neutral-600 border border-transparent',
                'hover:bg-neutral-200 active:bg-neutral-300'
              ],

              // Bouton Égal: Design contrasté (Orange)
              btn.type === 'equal' && [
                'bg-orange-500 text-white shadow-lg shadow-orange-500/20',
                'hover:bg-orange-600 active:bg-orange-700'
              ],
            )}
          >
            {Icon ? (
              <Icon
                className="pointer-events-none h-6 w-6 sm:h-7 sm:w-7"
                strokeWidth={2.5}
              />
            ) : (
              <span>{btn.label}</span>
            )}
          </motion.button>
        );
      })}
    </section>
  );
});

MathKeypad.displayName = 'MathKeypad';
