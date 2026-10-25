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
 * Composant de pavé numérique liquide réutilisable.
 * Gère l'affichage des touches et les interactions de calcul avec un design moderne.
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
      aria-label="Pavé numérique liquide"
      className={cn(
        'math-calc-keypad',
        'mx-auto grid w-full max-w-lg grid-cols-4',
        'gap-3 p-4 sm:gap-4 sm:p-6',
        'rounded-[2.5rem] border border-white/50',
        'bg-white/40 shadow-[0_15px_45px_rgba(0,0,0,0.06)]',
        'backdrop-blur-3xl',
        'dark:border-white/10 dark:bg-neutral-900/40',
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
            whileTap={shouldReduceMotion ? undefined : { scale: 0.93 }}
            transition={{ duration: 0.1, ease: 'easeOut' }}
            className={cn(
              'liquid-button',
              'relative flex h-16 min-w-0',
              'items-center justify-center',
              'rounded-3xl border border-white/70',
              'text-xl font-black transition-all duration-300',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/50',
              'sm:h-20 sm:rounded-[1.75rem] sm:text-2xl',

              // Design pour les chiffres (Style Orange Liquide)
              btn.type === 'number' && [
                'active',
                'bg-gradient-to-br from-orange-400 to-orange-600 text-white',
                'shadow-[0_8px_20px_rgba(255,149,0,0.25)]',
                'border-orange-300/40',
                'hover:brightness-110',
              ],

              // Design pour les touches spéciales (Liquid Glass Blanc)
              btn.type === 'special' && [
                'bg-white/80 text-neutral-600',
                'shadow-[inset_0_1px_1px_rgba(255,255,255,1),0_4px_12px_rgba(0,0,0,0.04)]',
                'hover:bg-white/95',
              ],

              // Design pour les opérateurs (Gris Neutre discret)
              btn.type === 'operator' && [
                'bg-neutral-100/60 text-neutral-500 border-white/40',
                'shadow-sm',
                'hover:bg-neutral-100/90 hover:text-neutral-700',
              ],

              // Design spécifique pour le bouton égal
              btn.type === 'equal' && [
                'bg-orange-600 text-white',
                'shadow-[0_10px_25px_rgba(255,149,0,0.35)]',
                'border-orange-400',
                'hover:bg-orange-700 hover:scale-105',
              ],
            )}
          >
            {Icon ? (
              <Icon
                className="pointer-events-none h-6 w-6 sm:h-7 sm:w-7"
                strokeWidth={2.5}
              />
            ) : (
              <span className="relative z-10">{btn.label}</span>
            )}
            
            {/* Effet de brillance interne */}
            <span className="absolute inset-0 pointer-events-none bg-gradient-to-b from-white/10 to-transparent rounded-inherit opacity-50" />
          </motion.button>
        );
      })}
    </section>
  );
});

MathKeypad.displayName = 'MathKeypad';