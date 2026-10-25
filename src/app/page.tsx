'use client';
/**
 * @fileOverview Page principale de D3 MATH LAB (SPA).
 * Centralise la calculatrice scientifique et le laboratoire d'analyse de fonctions.
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from 'framer-motion';
import {
  Calculator,
  History,
  Variable,
  Clock3,
  Trash2,
} from 'lucide-react';
import { evaluate } from 'mathjs';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { useMathHistory } from '@/lib/math-store';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { MathKeypad } from '@/components/MathKeypad';
import { MathDisplay } from '@/components/MathDisplay';
import { MathLaboratory } from '@/components/MathLaboratory';

type Mode = 'calc' | 'lab';

const MAX_EXPRESSION_LENGTH = 200;

/**
 * Normalise une expression mathématique pour corriger les syntaxes ambiguës
 * et fermer automatiquement les parenthèses.
 */
function normalizeMathSyntax(expr: string): string {
  let result = expr.replace(/--(\d+(\.\d+)?|x)/g, '-(-$1)');
  
  let openCount = 0;
  for (const char of result) {
    if (char === '(') openCount++;
    if (char === ')') openCount--;
  }
  
  if (openCount > 0) {
    result += ')'.repeat(openCount);
  }
  
  return result;
}

function formatNumber(value: number): string {
  if (!Number.isFinite(value)) {
    return String(value);
  }
  const rounded = Number(value.toPrecision(12));
  return rounded.toLocaleString('fr-FR', {
    maximumFractionDigits: 10,
    useGrouping: false,
  });
}

function evaluateNumericExpression(expression: string): number {
  const normalized = normalizeMathSyntax(expression);
  const cleanExpr = normalized.replace(/×/g, '*').replace(/÷/g, '/');
  const value: unknown = evaluate(cleanExpr);

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error('Le résultat n’est pas un nombre réel fini.');
  }

  return value;
}

export default function MathLabPage() {
  const [mode, setMode] = useState<Mode>('calc');

  // État Calculatrice
  const [expression, setExpression] = useState('');
  const [calcResult, setCalcResult] = useState('');
  const [error, setError] = useState('');

  // État Historique local
  const [confirmClear, setConfirmClear] = useState(false);

  const { history, addCalculation, clearHistory } = useMathHistory();
  const reduceMotion = useReducedMotion();

  // ─────────────────────────────────────────────
  // Logique Calculatrice
  // ─────────────────────────────────────────────

  const append = useCallback((value: string) => {
    setExpression((previous) => {
      if (previous.length >= MAX_EXPRESSION_LENGTH) return previous;
      
      const lastChar = previous.slice(-1);
      const isNegativeSign = value === '-' || value === '−';
      const triggers = ['+', '-', '−', '×', '÷', '*', '/', 'x'];
      
      if (isNegativeSign && triggers.includes(lastChar)) {
        return previous + '(-';
      }
      
      return previous + value;
    });
    setError('');
  }, []);

  const clearCalc = useCallback(() => {
    setExpression('');
    setCalcResult('');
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
      const normalized = normalizeMathSyntax(expression);
      if (normalized !== expression) {
        setExpression(normalized);
      }

      const value = evaluateNumericExpression(normalized);
      const finalResult = formatNumber(value);

      setCalcResult(finalResult);
      setError('');
      addCalculation(normalized, finalResult, 'basic');
    } catch {
      setError('Invalide');
    }
  }, [expression, addCalculation]);

  // Gestion du clavier physique
  useEffect(() => {
    if (mode !== 'calc') return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))) {
        return;
      }

      if (/^[0-9]$/.test(event.key)) append(event.key);
      else if (event.key === '.' || event.key === ',') append('.');
      else if (['+', '-'].includes(event.key)) append(event.key);
      else if (event.key === '*') append('×');
      else if (event.key === '/') { event.preventDefault(); append('÷'); }
      else if (event.key === '(' || event.key === ')') append(event.key);
      else if (event.key === 'Enter' || event.key === '=') { event.preventDefault(); calculate(); }
      else if (event.key === 'Backspace') backspace();
      else if (event.key === 'Escape' || event.key === 'Delete') clearCalc();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, append, calculate, backspace, clearCalc]);

  const handleClearHistory = () => {
    clearHistory();
    setConfirmClear(false);
  };

  return (
    <div className="math-lab-page relative flex min-h-full flex-col bg-white text-neutral-900">
      {/* BOUTONS ACTIONS FLOTTANTS */}
      <div className="fixed left-4 top-4 z-50">
        <Sheet>
          <SheetTrigger asChild>
            <button
              className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-900 border border-neutral-200 shadow-sm active:scale-95"
              aria-label="Ouvrir l'historique"
            >
              <History className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex w-[88vw] flex-col gap-0 border-none bg-white text-neutral-900 p-0 sm:max-w-md"
          >
            <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-6">
              <SheetHeader className="mb-6 text-left">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                      <Calculator className="h-5 w-5" />
                    </div>
                    <div>
                      <SheetTitle className="text-xl font-bold tracking-tight text-neutral-900">Historique</SheetTitle>
                      <p className="mt-0.5 text-xs text-neutral-400">
                        {history.length} {history.length > 1 ? 'opérations' : 'opération'}
                      </p>
                    </div>
                  </div>
                  {history.length > 0 && !confirmClear && (
                    <button
                      onClick={() => setConfirmClear(true)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl text-neutral-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                {confirmClear && (
                  <div className="mt-3 rounded-2xl bg-neutral-50 p-3 border border-neutral-100">
                    <p className="text-sm font-medium">Effacer tout ?</p>
                    <div className="mt-3 flex gap-2">
                      <Button variant="destructive" size="sm" onClick={handleClearHistory}>Effacer</Button>
                      <Button variant="outline" size="sm" onClick={() => setConfirmClear(false)}>Annuler</Button>
                    </div>
                  </div>
                )}
              </SheetHeader>
              <div className="hide-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto pb-8">
                {history.length === 0 ? (
                  <div className="flex min-h-64 flex-col items-center justify-center text-center opacity-40">
                    <History className="mb-4 h-10 w-10 text-neutral-300" />
                    <p className="font-semibold text-neutral-400">Aucun historique</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <article key={item.id} className="group space-y-2 rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 flex-1 break-words text-sm font-medium text-neutral-500">{item.expression}</p>
                        <span className="flex shrink-0 items-center gap-1 text-[10px] text-neutral-400">
                          <Clock3 className="h-3 w-3" />
                          {format(new Date(item.timestamp), 'HH:mm', { locale: fr })}
                        </span>
                      </div>
                      <p className="break-all text-xl font-bold tracking-tight text-orange-500 tabular-nums">
                        <span className="mr-1 text-neutral-400">=</span>
                        {item.result}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="fixed z-50 top-4 right-4 landscape:top-auto landscape:right-auto landscape:bottom-4 landscape:left-4">
        <div className="relative">
          <button
            className="flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-900 border border-neutral-200 shadow-sm active:scale-95"
            aria-label="Sélecteur de mode"
          >
            {mode === 'calc' ? <Calculator className="h-5 w-5" /> : <Variable className="h-5 w-5" />}
          </button>
          <select 
            value={mode}
            onChange={(e) => setMode(e.target.value as Mode)}
            className="absolute inset-0 opacity-0 cursor-pointer"
          >
            <option value="calc">Calculatrice</option>
            <option value="lab">Laboratoire</option>
          </select>
        </div>
      </div>

      <main className="flex flex-1 flex-col overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          {mode === 'calc' ? (
            <motion.section
              key="calculator"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              className="flex-1 relative"
            >
              <MathDisplay 
                expression={expression}
                result={calcResult}
                error={error}
                fixed={true}
              />

              <MathKeypad 
                onAppend={append}
                onClear={clearCalc}
                onBackspace={backspace}
                onCalculate={calculate}
                fixed={true}
              />
            </motion.section>
          ) : (
            <motion.section
              key="laboratory"
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              className="flex-1 overflow-y-auto p-5 pt-20 space-y-6"
            >
              <MathLaboratory />
            </motion.section>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
