
'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Delete,
  Divide,
  Minus,
  Plus,
  X,
  Equal,
  RotateCcw,
  Calculator,
} from 'lucide-react';
import { evaluate } from 'mathjs';
import { cn } from '@/lib/utils';
import { useMathHistory } from '@/lib/math-store';

type ButtonType = 'number' | 'operator' | 'special' | 'equal';

type CalculatorButton = {
  label: string;
  action: () => void;
  type: ButtonType;
  icon?: React.ElementType;
  ariaLabel?: string;
};

export default function CalculatorPage() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const { addCalculation } = useMathHistory();
  const reduceMotion = useReducedMotion();

  const append = useCallback((value: string) => {
    setExpression((previous) => previous + value);
    setError('');
  }, []);

  const clear = useCallback(() => {
    setExpression('');
    setResult('');
    setError('');
  }, []);

  const backspace = useCallback(() => {
    setExpression((previous) => previous.slice(0, -1));
    setError('');
  }, []);

  const calculate = useCallback(() => {
    if (!expression.trim()) {
      setError('Saisis une expression.');
      return;
    }

    try {
      const cleanExpr = expression.replace(/×/g, '*').replace(/÷/g, '/');
      const value = evaluate(cleanExpr);

      if (typeof value === 'undefined' || value === null) {
        throw new Error('Invalide');
      }

      let finalResult: string;
      if (typeof value === 'number') {
        finalResult = Number(value.toPrecision(12)).toLocaleString('fr-FR', {
          maximumFractionDigits: 10,
          useGrouping: false,
        });
      } else {
        finalResult = String(value);
      }

      setResult(finalResult);
      addCalculation(expression, finalResult, 'basic');
      setError('');
    } catch {
      setError('Expression invalide.');
    }
  }, [expression, addCalculation]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) {
        return;
      }

      if (/^[0-9]$/.test(event.key)) {
        append(event.key);
      } else if (event.key === '.') {
        append('.');
      } else if (event.key === ',') {
        append('.');
      } else if (event.key === '+') {
        append('+');
      } else if (event.key === '-') {
        append('-');
      } else if (event.key === '*') {
        append('×');
      } else if (event.key === '/') {
        event.preventDefault();
        append('÷');
      } else if (event.key === '(' || event.key === ')') {
        append(event.key);
      } else if (event.key === 'Enter' || event.key === '=') {
        event.preventDefault();
        calculate();
      } else if (event.key === 'Backspace') {
        backspace();
      } else if (event.key === 'Escape' || event.key === 'Delete') {
        clear();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [append, backspace, calculate, clear]);

  const buttons: CalculatorButton[] = [
    {
      label: 'C',
      action: clear,
      type: 'special',
      icon: RotateCcw,
      ariaLabel: 'Effacer tout',
    },
    { label: '(', action: () => append('('), type: 'special' },
    { label: ')', action: () => append(')'), type: 'special' },
    {
      label: '÷',
      action: () => append('÷'),
      type: 'operator',
      icon: Divide,
    },
    { label: '7', action: () => append('7'), type: 'number' },
    { label: '8', action: () => append('8'), type: 'number' },
    { label: '9', action: () => append('9'), type: 'number' },
    {
      label: '×',
      action: () => append('×'),
      type: 'operator',
      icon: X,
    },
    { label: '4', action: () => append('4'), type: 'number' },
    { label: '5', action: () => append('5'), type: 'number' },
    { label: '6', action: () => append('6'), type: 'number' },
    {
      label: '−',
      action: () => append('-'),
      type: 'operator',
      icon: Minus,
    },
    { label: '1', action: () => append('1'), type: 'number' },
    { label: '2', action: () => append('2'), type: 'number' },
    { label: '3', action: () => append('3'), type: 'number' },
    {
      label: '+',
      action: () => append('+'),
      type: 'operator',
      icon: Plus,
    },
    { label: '0', action: () => append('0'), type: 'number' },
    { label: '.', action: () => append('.'), type: 'number' },
    {
      label: '⌫',
      action: backspace,
      type: 'number',
      icon: Delete,
      ariaLabel: 'Supprimer le dernier caractère',
    },
    {
      label: '=',
      action: calculate,
      type: 'equal',
      icon: Equal,
      ariaLabel: 'Calculer',
    },
  ];

  return (
    <main className="mx-auto flex min-h-[calc(100dvh-5rem)] w-full max-w-md flex-col justify-end gap-5 px-3 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-6 sm:px-4">
      <header className="flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
          <Calculator className="h-5 w-5" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-foreground">
            D3 MATH LAB
          </h1>
          <p className="text-xs text-muted-foreground">
            Calculatrice scientifique
          </p>
        </div>
      </header>

      <section
        aria-label="Écran de calcul"
        className="flex min-h-44 flex-col justify-end gap-3 overflow-hidden px-4 py-5"
      >
        <div
          className="hide-scrollbar w-full overflow-x-auto whitespace-nowrap text-right text-xl font-medium tracking-tight text-muted-foreground sm:text-2xl"
          aria-label={`Expression : ${expression || '0'}`}
        >
          {expression || '0'}
        </div>

        <div className="min-h-16 text-right">
          <AnimatePresence mode="wait">
            {result !== '' && (
              <motion.div
                key={result}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="break-all text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
                aria-live="polite"
              >
                <span className="mr-2 text-2xl font-medium text-orange-500">
                  =
                </span>
                {result}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <p
          className="min-h-5 text-right text-sm text-red-500"
          role="status"
          aria-live="polite"
        >
          {error}
        </p>
      </section>

      <section
        aria-label="Touches de la calculatrice"
        className={cn(
          'grid grid-cols-4 gap-2.5 rounded-[2rem] border p-3 shadow-xl sm:gap-3 sm:p-4',
          'border-border/60 bg-card/75 backdrop-blur-2xl',
          'supports-[backdrop-filter]:bg-card/60',
        )}
      >
        {buttons.map((button) => (
          <motion.button
            key={button.label}
            type="button"
            onClick={button.action}
            whileTap={reduceMotion ? undefined : { scale: 0.93 }}
            transition={{ duration: 0.1 }}
            aria-label={button.ariaLabel ?? button.label}
            className={cn(
              'flex h-14 min-w-0 select-none items-center justify-center rounded-2xl',
              'text-lg font-semibold transition-colors duration-150',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2',
              'active:brightness-95 sm:h-16 sm:rounded-3xl sm:text-xl',
              button.type === 'number' &&
                'bg-muted/70 text-foreground hover:bg-muted',
              button.type === 'operator' &&
                'bg-orange-500/10 text-orange-600 hover:bg-orange-500/20 dark:text-orange-400',
              button.type === 'special' &&
                'bg-muted text-muted-foreground hover:bg-muted/80',
              button.type === 'equal' &&
                'bg-orange-500 text-white shadow-lg shadow-orange-500/20 hover:bg-orange-600',
            )}
          >
            {button.icon ? (
              <button.icon
                className="h-5 w-5 sm:h-6 sm:w-6"
                aria-hidden="true"
              />
            ) : (
              button.label
            )}
          </motion.button>
        ))}
      </section>

      <p className="pb-1 text-center text-xs text-muted-foreground">
        Entrée pour calculer · Échap pour effacer
      </p>
    </main>
  );
}
