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
  Delete,
  Divide,
  Equal,
  History,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Tangent,
  Variable,
  X,
  Clock3,
  Trash2,
  Check,
  type LucideIcon,
} from 'lucide-react';
import { derivative, evaluate, simplify } from 'mathjs';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

import { cn } from '@/lib/utils';
import { useMathHistory } from '@/lib/math-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

type Mode = 'calc' | 'lab';
type ButtonType = 'number' | 'operator' | 'special' | 'equal';

interface CalculatorButton {
  label: string;
  action: () => void;
  type: ButtonType;
  icon?: LucideIcon;
  ariaLabel?: string;
}

interface AnalysisPoint {
  x: number;
  y: number;
  sign: -1 | 0 | 1;
}

interface AnalysisResult {
  derivative: string;
  simplified: string;
  points: AnalysisPoint[];
}

const TEST_POINTS = [-2, -1, 0, 1, 2] as const;
const MAX_EXPRESSION_LENGTH = 200;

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
  const cleanExpr = expression.replace(/×/g, '*').replace(/÷/g, '/');
  const value: unknown = evaluate(cleanExpr);

  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error('Le résultat n’est pas un nombre réel fini.');
  }

  return value;
}

function getSign(value: number): -1 | 0 | 1 {
  if (value > 0) return 1;
  if (value < 0) return -1;
  return 0;
}

function getSignLabel(sign: -1 | 0 | 1): string {
  if (sign > 0) return '+';
  if (sign < 0) return '−';
  return '0';
}

export default function MathLabPage() {
  const [mode, setMode] = useState<Mode>('calc');

  // État Calculatrice
  const [expression, setExpression] = useState('');
  const [calcResult, setCalcResult] = useState('');
  const [error, setError] = useState('');

  // État Laboratoire
  const [analysisFunc, setAnalysisFunc] = useState('x^2 + 2*x + 1');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // État Historique local
  const [confirmClear, setConfirmClear] = useState(false);

  const { history, addCalculation, clearHistory } = useMathHistory();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  // ─────────────────────────────────────────────
  // Logique Calculatrice
  // ─────────────────────────────────────────────

  const append = useCallback((value: string) => {
    setExpression((previous) => {
      if (previous.length >= MAX_EXPRESSION_LENGTH) return previous;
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
      const value = evaluateNumericExpression(expression);
      const finalResult = formatNumber(value);

      setCalcResult(finalResult);
      setError('');
      addCalculation(expression, finalResult, 'basic');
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

  const calcButtons: CalculatorButton[] = [
    { label: 'C', action: clearCalc, type: 'special', icon: RotateCcw },
    { label: '(', action: () => append('('), type: 'special' },
    { label: ')', action: () => append(')'), type: 'special' },
    { label: '÷', action: () => append('÷'), type: 'operator', icon: Divide },
    { label: '7', action: () => append('7'), type: 'number' },
    { label: '8', action: () => append('8'), type: 'number' },
    { label: '9', action: () => append('9'), type: 'number' },
    { label: '×', action: () => append('×'), type: 'operator', icon: X },
    { label: '4', action: () => append('4'), type: 'number' },
    { label: '5', action: () => append('5'), type: 'number' },
    { label: '6', action: () => append('6'), type: 'number' },
    { label: '−', action: () => append('-'), type: 'operator', icon: Minus },
    { label: '1', action: () => append('1'), type: 'number' },
    { label: '2', action: () => append('2'), type: 'number' },
    { label: '3', action: () => append('3'), type: 'number' },
    { label: '+', action: () => append('+'), type: 'operator', icon: Plus },
    { label: '0', action: () => append('0'), type: 'number' },
    { label: '.', action: () => append('.'), type: 'number' },
    { label: '⌫', action: backspace, type: 'number', icon: Delete },
    { label: '=', action: calculate, type: 'equal', icon: Equal },
  ];

  // ─────────────────────────────────────────────
  // Logique Laboratoire
  // ─────────────────────────────────────────────

  const analyze = useCallback(() => {
    const source = analysisFunc.trim();
    if (!source) {
      setAnalysisError('Saisis une fonction de x.');
      setAnalysisResult(null);
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError('');

    try {
      const simplified = simplify(source).toString();
      const derived = derivative(source, 'x').toString();

      const points: AnalysisPoint[] = TEST_POINTS.map((x) => {
        const value: unknown = evaluate(simplified, { x });
        if (typeof value !== 'number' || !Number.isFinite(value)) {
          throw new Error(`Non défini pour x = ${x}`);
        }
        return { x, y: value, sign: getSign(value) };
      });

      setAnalysisResult({ derivative: derived, simplified, points });
      addCalculation(`f(x) = ${source}`, `f'(x) = ${derived}`, 'analysis');

      toast({
        title: 'Analyse terminée',
        description: 'La dérivée et les signes locaux ont été calculés.',
      });
    } catch {
      setAnalysisResult(null);
      setAnalysisError('Impossible d’analyser cette fonction. Vérifie la syntaxe.');
      toast({
        variant: 'destructive',
        title: 'Erreur d’analyse',
        description: 'Vérifie l’expression mathématique saisie.',
      });
    } finally {
      setIsAnalyzing(false);
    }
  }, [analysisFunc, addCalculation, toast]);

  const handleClearHistory = () => {
    clearHistory();
    setConfirmClear(false);
  };

  // ─────────────────────────────────────────────
  // Rendu
  // ─────────────────────────────────────────────

  return (
    <div className="math-lab-page relative flex min-h-full flex-col">
      {/* BOUTONS ACTIONS FLOTTANTS (FIXES) */}
      <div className="fixed left-4 top-4 z-50">
        <Sheet>
          <SheetTrigger asChild>
            <button
              className={cn(
                'liquid-button !min-w-0 !w-12 !h-12 !p-0 rounded-full',
                'active:scale-95 shadow-lg backdrop-blur-xl'
              )}
              aria-label="Ouvrir l'historique"
            >
              <History className="h-5 w-5" />
            </button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="flex w-[88vw] flex-col gap-0 overflow-hidden rounded-r-[2rem] border-border/50 bg-background/95 p-0 backdrop-blur-2xl sm:max-w-md"
          >
            <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-6">
              <SheetHeader className="mb-6 text-left">
                <div className="mb-2 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                      <Calculator className="h-5 w-5" />
                    </div>
                    <div>
                      <SheetTitle className="text-xl font-bold tracking-tight">Historique</SheetTitle>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {history.length} {history.length > 1 ? 'opérations' : 'opération'}
                      </p>
                    </div>
                  </div>
                  {history.length > 0 && !confirmClear && (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setConfirmClear(true)}
                      className="h-9 w-9 rounded-xl text-muted-foreground hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                {confirmClear && (
                  <div className="mt-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-3">
                    <p className="text-sm font-medium">Effacer tout ?</p>
                    <div className="mt-3 flex gap-2">
                      <Button variant="destructive" size="sm" onClick={handleClearHistory} className="rounded-xl">Effacer</Button>
                      <Button variant="outline" size="sm" onClick={() => setConfirmClear(false)} className="rounded-xl">Annuler</Button>
                    </div>
                  </div>
                )}
              </SheetHeader>
              <div className="hide-scrollbar min-h-0 flex-1 space-y-3 overflow-y-auto pb-8">
                {history.length === 0 ? (
                  <div className="flex min-h-64 flex-col items-center justify-center text-center opacity-40">
                    <History className="mb-4 h-10 w-10" />
                    <p className="font-semibold">Aucun historique</p>
                  </div>
                ) : (
                  history.map((item) => (
                    <article key={item.id} className="group space-y-2 rounded-2xl border border-border/60 bg-card/80 p-4 transition-colors hover:border-orange-500/30">
                      <div className="flex items-start justify-between gap-3">
                        <p className="min-w-0 flex-1 break-words text-sm font-medium text-muted-foreground">{item.expression}</p>
                        <span className="flex shrink-0 items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock3 className="h-3 w-3" />
                          {format(new Date(item.timestamp), 'HH:mm', { locale: fr })}
                        </span>
                      </div>
                      <p className="break-all text-xl font-bold tracking-tight text-orange-500 tabular-nums">
                        <span className="mr-1 text-muted-foreground">=</span>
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

      <div className="fixed right-4 top-4 z-50">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className={cn(
                'liquid-button !min-w-0 !w-12 !h-12 !p-0 rounded-full',
                'active:scale-95 shadow-lg backdrop-blur-xl'
              )}
              aria-label="Sélecteur de mode"
            >
              <Calculator className="h-5 w-5" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-[2rem] p-2 backdrop-blur-3xl bg-white/80 border-white/50 shadow-2xl">
            <DropdownMenuLabel className="px-4 py-3 text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400">Navigation</DropdownMenuLabel>
            <DropdownMenuSeparator className="bg-neutral-100/50" />
            <DropdownMenuItem 
              onClick={() => setMode('calc')}
              className="flex items-center justify-between px-4 py-3 rounded-2xl cursor-pointer focus:bg-orange-50 focus:text-orange-600 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Calculator className="h-4 w-4" />
                <span className="text-sm font-bold tracking-tight">Calculatrice</span>
              </div>
              {mode === 'calc' && <Check className="h-4 w-4 text-orange-500" />}
            </DropdownMenuItem>
            <DropdownMenuItem 
              onClick={() => setMode('lab')}
              className="flex items-center justify-between px-4 py-3 rounded-2xl cursor-pointer focus:bg-orange-50 focus:text-orange-600 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Variable className="h-4 w-4" />
                <span className="text-sm font-bold tracking-tight">Laboratoire</span>
              </div>
              {mode === 'lab' && <Check className="h-4 w-4 text-orange-500" />}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <main className="flex flex-1 flex-col">
        <AnimatePresence mode="wait" initial={false}>
          {mode === 'calc' ? (
            <motion.section
              key="calculator"
              initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="math-calc-layout flex min-h-[calc(100dvh-9rem)] flex-1 flex-col justify-end gap-4 px-3 pb-6 pt-16 sm:px-5"
            >
              <section className="math-calc-display flex flex-col items-end gap-2 px-2">
                <div className="text-right text-xl font-medium text-neutral-400 tracking-tight h-8 overflow-hidden truncate w-full tabular-nums">
                  {expression || '0'}
                </div>
                <div className="text-right text-5xl font-[1000] tracking-tighter text-neutral-900 break-all min-h-[60px] tabular-nums">
                  {calcResult && <span className="text-orange-500 mr-2">=</span>}
                  {calcResult || (error ? <span className="text-red-500 text-sm font-bold uppercase tracking-widest">{error}</span> : '0')}
                </div>
              </section>

              <section
                aria-label="Touches de la calculatrice"
                className="math-calc-keypad grid grid-cols-4 gap-2.5 rounded-[1.75rem] border border-border/60 bg-card/75 p-3 shadow-xl backdrop-blur-2xl sm:gap-3 sm:p-4"
              >
                {calcButtons.map((btn) => (
                  <motion.button
                    key={btn.label}
                    onClick={btn.action}
                    whileTap={{ scale: 0.94 }}
                    className={cn(
                      "h-14 sm:h-16 rounded-2xl flex items-center justify-center text-lg font-bold transition-all active:brightness-95",
                      btn.type === 'number' && "bg-white text-neutral-900 shadow-sm hover:bg-neutral-50",
                      btn.type === 'operator' && "bg-orange-500/10 text-orange-600",
                      btn.type === 'special' && "bg-neutral-100 text-neutral-400",
                      btn.type === 'equal' && "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                    )}
                  >
                    {btn.icon ? <btn.icon className="h-5 w-5 sm:h-6 sm:w-6" /> : btn.label}
                  </motion.button>
                ))}
              </section>
            </motion.section>
          ) : (
            <motion.section
              key="laboratory"
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              className="flex-1 overflow-y-auto p-5 pb-32 pt-16 space-y-6 hide-scrollbar"
            >
              <div className="math-lab-layout">
                <div className="space-y-6">
                  <header className="flex items-center gap-3 px-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                      <Variable className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div>
                      <h1 className="text-lg font-bold tracking-tight">Laboratoire</h1>
                      <p className="text-xs text-muted-foreground">Etude de f(x)</p>
                    </div>
                  </header>

                  <section className="math-lab-input bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-6">
                    <div className="space-y-3">
                      <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Expression f(x)</label>
                      <div className="relative">
                        <Variable className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-orange-500" />
                        <Input 
                          value={analysisFunc}
                          onChange={e => setAnalysisFunc(e.target.value)}
                          className="pl-12 h-14 bg-neutral-50 text-xl font-bold tracking-tight rounded-2xl border-none focus-visible:ring-2 focus-visible:ring-orange-500/20"
                          placeholder="x^2 + 2*x + 1"
                        />
                      </div>
                    </div>
                    <Button onClick={analyze} className="w-full h-14 rounded-2xl orange-gradient text-sm font-black uppercase tracking-widest shadow-xl">
                      <Sparkles className="mr-2 h-4 w-4" /> {isAnalyzing ? 'Analyse...' : 'Analyser la fonction'}
                    </Button>
                    {analysisError && <p className="text-xs text-red-500 font-bold px-2">{analysisError}</p>}
                  </section>
                </div>

                <div className="math-lab-results mt-6 lg:mt-0">
                  <AnimatePresence>
                    {analysisResult && (
                      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                        <div className="bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                              <Tangent className="h-5 w-5" />
                            </div>
                            <h3 className="text-sm font-black uppercase tracking-tight leading-none">Dérivée f'(x)</h3>
                          </div>
                          <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100/50 overflow-x-auto">
                            <code className="text-xl font-[1000] tracking-tighter text-orange-600 whitespace-nowrap">
                              {analysisResult.derivative}
                            </code>
                          </div>
                        </div>

                        <div className="bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                              <History className="h-5 w-5" />
                            </div>
                            <h3 className="text-sm font-black uppercase tracking-tight leading-none">Signes locaux</h3>
                          </div>
                          <div className="grid grid-cols-5 gap-2">
                            {analysisResult.points.map((p, i) => (
                              <div key={i} className="flex flex-col items-center p-3 bg-neutral-50 rounded-2xl space-y-1 border border-neutral-100/30">
                                <span className="text-[9px] font-black text-neutral-300">x={p.x}</span>
                                <span className={cn(
                                  "text-sm font-[1000] tabular-nums",
                                  p.sign > 0 ? "text-emerald-500" : p.sign < 0 ? "text-rose-500" : "text-neutral-400"
                                )}>
                                  {getSignLabel(p.sign)}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-6"
        aria-label="Navigation principale"
      >
        <div className="liquid-panel pointer-events-auto">
          <button 
            onClick={() => setMode('calc')}
            className={cn("liquid-button", mode === 'calc' && "active")}
          >
            <Calculator className="mode-icon h-5 w-5" />
            <span className="mode-label">Calcul</span>
          </button>
          
          <button 
            onClick={() => setMode('lab')}
            className={cn("liquid-button", mode === 'lab' && "active")}
          >
            <Variable className="mode-icon h-5 w-5" />
            <span className="mode-label">Labo</span>
          </button>
        </div>
      </div>
    </div>
  );
}
