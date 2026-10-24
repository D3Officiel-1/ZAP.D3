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
  Variable,
  Sparkles,
  Tangent,
  BarChart2,
} from 'lucide-react';
import { evaluate, derivative, simplify } from 'mathjs';
import { cn } from '@/lib/utils';
import { useMathHistory } from '@/lib/math-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

type Mode = 'calc' | 'lab';

export default function MathLabPage() {
  const [mode, setMode] = useState<Mode>('calc');
  const [expression, setExpression] = useState('');
  const [calcResult, setCalcResult] = useState('');
  const [error, setError] = useState('');
  
  // State pour le Labo
  const [analysisFunc, setAnalysisFunc] = useState('x^2 + 2x + 1');
  const [analysisResult, setAnalysisResult] = useState<{
    derivative: string;
    simplified: string;
    points: { x: number; y: number }[];
  } | null>(null);

  const { addCalculation } = useMathHistory();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  // --- Logique Calculatrice ---
  const append = useCallback((value: string) => {
    setExpression((prev) => prev + value);
    setError('');
  }, []);

  const clearCalc = useCallback(() => {
    setExpression('');
    setCalcResult('');
    setError('');
  }, []);

  const backspace = useCallback(() => {
    setExpression((prev) => prev.slice(0, -1));
    setError('');
  }, []);

  const calculate = useCallback(() => {
    if (!expression.trim()) return;
    try {
      const cleanExpr = expression.replace(/×/g, '*').replace(/÷/g, '/');
      const value = evaluate(cleanExpr);
      const finalResult = typeof value === 'number' 
        ? Number(value.toPrecision(12)).toLocaleString('fr-FR', { maximumFractionDigits: 10, useGrouping: false })
        : String(value);
      
      setCalcResult(finalResult);
      addCalculation(expression, finalResult, 'basic');
      setError('');
    } catch {
      setError('Invalide');
    }
  }, [expression, addCalculation]);

  // --- Logique Labo d'Analyse ---
  const analyze = () => {
    try {
      const d = derivative(analysisFunc, 'x').toString();
      const s = simplify(analysisFunc).toString();
      
      // On évalue quelques points pour donner un aperçu des signes
      const points = [-2, -1, 0, 1, 2].map(x => ({
        x,
        y: Number(evaluate(analysisFunc, { x }))
      }));

      setAnalysisResult({
        derivative: d,
        simplified: s,
        points
      });

      addCalculation(analysisFunc, d, 'analysis');
      toast({ title: "Analyse terminée" });
    } catch (e) {
      toast({ variant: 'destructive', title: "Erreur de syntaxe", description: "Vérifiez votre fonction." });
    }
  };

  // Gestion des touches clavier
  useEffect(() => {
    if (mode !== 'calc') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) append(e.key);
      else if (['.', ','].includes(e.key)) append('.');
      else if (e.key === '+') append('+');
      else if (e.key === '-') append('-');
      else if (e.key === '*') append('×');
      else if (e.key === '/') { e.preventDefault(); append('÷'); }
      else if (['(', ')'].includes(e.key)) append(e.key);
      else if (['Enter', '='].includes(e.key)) { e.preventDefault(); calculate(); }
      else if (e.key === 'Backspace') backspace();
      else if (['Escape', 'Delete'].includes(e.key)) clearCalc();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, append, calculate, backspace, clearCalc]);

  const calcButtons = [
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

  return (
    <div className="flex flex-col h-full w-full bg-background text-foreground overflow-hidden">
      {/* Contenu principal adaptatif */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <AnimatePresence mode="wait">
          {mode === 'calc' ? (
            <motion.div 
              key="calc"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              className="flex-1 flex flex-col justify-end p-5 gap-6"
            >
              {/* Écran Calculatrice */}
              <section className="flex flex-col items-end gap-2 px-2">
                <div className="text-right text-xl font-medium text-neutral-400 tracking-tight h-8 overflow-hidden truncate w-full">
                  {expression || '0'}
                </div>
                <div className="text-right text-5xl font-[1000] tracking-tighter text-neutral-900 break-all min-h-[60px]">
                  {calcResult && <span className="text-orange-500 mr-2">=</span>}
                  {calcResult || (error ? <span className="text-red-500 text-sm">{error}</span> : '0')}
                </div>
              </section>

              {/* Pavé Numérique */}
              <section className="grid grid-cols-4 gap-2.5 bg-white/40 backdrop-blur-2xl p-4 rounded-[2.5rem] border border-white/60 shadow-xl">
                {calcButtons.map((btn) => (
                  <motion.button
                    key={btn.label}
                    onClick={btn.action}
                    whileTap={{ scale: 0.92 }}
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
            </motion.div>
          ) : (
            <motion.div 
              key="lab"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              className="flex-1 overflow-y-auto p-5 pb-32 space-y-6 hide-scrollbar"
            >
              {/* Module Analyse Labo */}
              <section className="bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Expression f(x)</label>
                  <div className="relative">
                    <Variable className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-orange-500" />
                    <Input 
                      value={analysisFunc}
                      onChange={e => setAnalysisFunc(e.target.value)}
                      className="pl-12 h-14 bg-neutral-50 text-xl font-bold tracking-tight rounded-2xl border-none focus-visible:ring-2 focus-visible:ring-orange-500/20"
                      placeholder="x^2 + 2x + 1"
                    />
                  </div>
                </div>
                <Button onClick={analyze} className="w-full h-14 rounded-2xl orange-gradient text-sm font-black uppercase tracking-widest shadow-xl">
                  <Sparkles className="mr-2 h-4 w-4" /> Analyser la fonction
                </Button>
              </section>

              <AnimatePresence>
                {analysisResult && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }} 
                    animate={{ opacity: 1, y: 0 }} 
                    className="space-y-4"
                  >
                    {/* Carte Dérivée */}
                    <div className="bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                          <Tangent className="h-5 w-5" />
                        </div>
                        <h3 className="text-sm font-black uppercase tracking-tight leading-none">Dérivée f'(x)</h3>
                      </div>
                      <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-100/50">
                        <code className="text-xl font-[1000] tracking-tighter text-orange-600">
                          {analysisResult.derivative}
                        </code>
                      </div>
                    </div>

                    {/* Carte Signes */}
                    <div className="bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                          <BarChart2 className="h-5 w-5" />
                        </div>
                        <h3 className="text-sm font-black uppercase tracking-tight leading-none">Signes locaux</h3>
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {analysisResult.points.map((p, i) => (
                          <div key={i} className="flex flex-col items-center p-3 bg-neutral-50 rounded-2xl space-y-1 border border-neutral-100/30">
                            <span className="text-[9px] font-black text-neutral-300">x={p.x}</span>
                            <span className={cn(
                              "text-sm font-[1000] tabular-nums",
                              p.y > 0 ? "text-emerald-500" : p.y < 0 ? "text-rose-500" : "text-neutral-400"
                            )}>
                              {p.y > 0 ? '+' : p.y < 0 ? '-' : '0'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Navigation de Mode (Dock) */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50">
        <nav className="h-16 bg-white/70 backdrop-blur-2xl border border-white/60 shadow-2xl rounded-full px-2 flex items-center gap-2">
          <button 
            onClick={() => setMode('calc')}
            className={cn(
              "flex items-center gap-2 h-12 px-5 rounded-full transition-all duration-300 active:scale-95",
              mode === 'calc' ? "bg-orange-500 text-white shadow-lg" : "text-neutral-400 hover:text-neutral-600"
            )}
          >
            <Calculator className="h-5 w-5" />
            {mode === 'calc' && <span className="text-[10px] font-black uppercase tracking-widest">Calcul</span>}
          </button>
          
          <button 
            onClick={() => setMode('lab')}
            className={cn(
              "flex items-center gap-2 h-12 px-5 rounded-full transition-all duration-300 active:scale-95",
              mode === 'lab' ? "bg-orange-500 text-white shadow-lg" : "text-neutral-400 hover:text-neutral-600"
            )}
          >
            <Variable className="h-5 w-5" />
            {mode === 'lab' && <span className="text-[10px] font-black uppercase tracking-widest">Labo</span>}
          </button>
        </nav>
      </div>
    </div>
  );
}
