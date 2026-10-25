'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { 
  RotateCcw, 
  Divide, 
  X, 
  Minus, 
  Plus, 
  Delete, 
  Equal,
  type LucideIcon 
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
}

/**
 * Composant de pavé numérique liquide réutilisable.
 * Gère l'affichage des touches et les interactions de calcul.
 */
export function MathKeypad({ onAppend, onClear, onBackspace, onCalculate }: MathKeypadProps) {
  const calcButtons: CalculatorButton[] = [
    { label: 'C', action: onClear, type: 'special', icon: RotateCcw },
    { label: '(', action: () => onAppend('('), type: 'special' },
    { label: ')', action: () => onAppend(')'), type: 'special' },
    { label: '÷', action: () => onAppend('÷'), type: 'operator', icon: Divide },
    { label: '7', action: () => onAppend('7'), type: 'number' },
    { label: '8', action: () => onAppend('8'), type: 'number' },
    { label: '9', action: () => onAppend('9'), type: 'number' },
    { label: '×', action: () => onAppend('×'), type: 'operator', icon: X },
    { label: '4', action: () => onAppend('4'), type: 'number' },
    { label: '5', action: () => onAppend('5'), type: 'number' },
    { label: '6', action: () => onAppend('6'), type: 'number' },
    { label: '−', action: () => onAppend('-'), type: 'operator', icon: Minus },
    { label: '1', action: () => onAppend('1'), type: 'number' },
    { label: '2', action: () => onAppend('2'), type: 'number' },
    { label: '3', action: () => onAppend('3'), type: 'number' },
    { label: '+', action: () => onAppend('+'), type: 'operator', icon: Plus },
    { label: '.', action: () => onAppend('.'), type: 'number' }, // Position Inversée
    { label: '0', action: () => onAppend('0'), type: 'number' }, // Position Inversée
    { label: '⌫', action: onBackspace, type: 'special', icon: Delete },
    { label: '=', action: onCalculate, type: 'equal', icon: Equal },
  ];

  return (
    <section
      aria-label="Pavé numérique liquide"
      className="math-calc-keypad grid grid-cols-4 gap-4 p-5 sm:gap-5 sm:p-7 mx-auto w-full max-w-lg"
    >
      {calcButtons.map((btn) => (
        <motion.button
          key={btn.label}
          onClick={btn.action}
          whileTap={{ scale: 0.92 }}
          className={cn(
            "liquid-button !min-w-0 h-16 sm:h-20 rounded-[2rem] text-xl font-black transition-all",
            // Chiffres : Design Orange (Active) - Design Inversé
            btn.type === 'number' && "active !text-white shadow-orange-500/40",
            // Parenthèses, C, Backspace : Liquid Glass blanc
            btn.type === 'special' && "bg-white/80",
            // Opérateurs et Égal : style neutre gris - Design Inversé
            (btn.type === 'operator' || btn.type === 'equal') && "!bg-neutral-100/50 !text-neutral-500 !border-white/50"
          )}
        >
          {btn.icon ? <btn.icon className="h-6 w-6 sm:h-7 sm:w-7" /> : btn.label}
        </motion.button>
      ))}
    </section>
  );
}
