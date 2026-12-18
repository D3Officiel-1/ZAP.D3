'use client';

import React, { memo, useMemo, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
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
  fixed?: boolean;
}

type ButtonType = 'number' | 'operator' | 'special' | 'equal';

interface CalculatorButton {
  label: string;
  action: () => void;
  type: ButtonType;
  icon?: LucideIcon;
  ariaLabel: string;
  className?: string;
  isDouble?: boolean;
}

const buttonBase =
  'relative flex select-none touch-manipulation ' +
  'items-center justify-center overflow-hidden rounded-full ' +
  'text-3xl font-medium outline-none transition-all ' +
  'duration-100 active:brightness-125 disabled:opacity-50 ' +
  'w-full h-full';

const buttonStyles: Record<ButtonType, string> = {
  number: 'bg-neutral-800 text-white border-none',
  operator: 'bg-primary text-white',
  special: 'bg-neutral-300 text-neutral-900 border-none',
  equal: 'bg-accent text-accent-foreground',
};

export const MathKeypad = memo(function MathKeypad({
  onAppend,
  onClear,
  onBackspace,
  onCalculate,
  disabled = false,
  fixed = false,
}: MathKeypadProps) {
  const shouldReduceMotion = useReducedMotion();
  const longPressTimer = useRef<NodeJS.Timeout | null>(null);

  const handlePointerDown = (btn: CalculatorButton) => {
    if (btn.label === '⌫') {
      longPressTimer.current = setTimeout(() => {
        onClear();
        longPressTimer.current = null;
      }, 600);
    }
  };

  const handlePointerUp = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const buttons = useMemo<CalculatorButton[]>(
    () => [
      // Row 1
      {
        label: '⌫',
        action: onBackspace,
        type: 'special',
        icon: Delete,
        ariaLabel: 'Supprimer (Appui long pour réinitialiser)',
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
        isDouble: true,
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
    [onAppend, onClear, onBackspace, onCalculate]
  );

  return (
    <section
      aria-label="Calculatrice"
      className={cn(
        "math-calc-keypad transition-all duration-300",
        fixed ? [
          "fixed z-20",
          "portrait:bottom-0 portrait:left-0 portrait:right-0 portrait:w-full portrait:pb-[max(2rem,env(safe-area-inset-bottom))] portrait:pt-6 portrait:px-4",
          "landscape:top-0 landscape:right-0 landscape:bottom-0 landscape:w-[45%] landscape:h-full landscape:flex landscape:items-center landscape:px-8"
        ] : "mx-auto w-full max-w-[400px]"
      )}
    >
      <div
        role="group"
        aria-label="Touches"
        className="grid grid-cols-4 gap-3 sm:gap-4 w-full max-w-[500px] mx-auto"
      >
        {buttons.map((button, idx) => {
          const Icon = button.icon;

          return (
            <div 
              key={`${button.label}-${idx}`} 
              className={cn(
                "w-full aspect-square",
                button.isDouble && "col-span-2 aspect-auto"
              )}
            >
              <motion.button
                type="button"
                aria-label={button.ariaLabel}
                disabled={disabled}
                onClick={button.action}
                onPointerDown={() => handlePointerDown(button)}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                whileTap={
                  shouldReduceMotion || disabled
                    ? undefined
                    : { scale: 0.95 }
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
                    className="h-8 w-8 sm:h-9 sm:w-9"
                    strokeWidth={2.5}
                  />
                ) : (
                  <div className="flex w-full h-full items-center">
                    {button.isDouble ? (
                      <div className="flex w-1/2 items-center justify-center">
                        <span aria-hidden="true">{button.label}</span>
                      </div>
                    ) : (
                      <span className="w-full text-center" aria-hidden="true">{button.label}</span>
                    )}
                  </div>
                )}
              </motion.button>
            </div>
          );
        })}
      </div>
    </section>
  );
});

MathKeypad.displayName = 'MathKeypad';