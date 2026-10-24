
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
  History,
  Sparkles,
  Tangent,
  BarChart2,
  Settings,
  ChevronRight
} from 'lucide-react';
import { evaluate, derivative, simplify } from 'mathjs';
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
} from "@/components/ui/sheet";
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

type Mode = 'calc' | 'lab';

export default function MathLabPage() {
  const [mode, setMode] = useState<Mode>('calc');
  const [expression, setExpression] = useState('');
  const [calcResult, setCalcResult] = useState('');
  const [error, setError] = useState('');
  const [analysisFunc, setAnalysisFunc] = useState('x^2 + 2x + 1');
  const [analysisResult, setAnalysisResult] = useState<{
    derivative: string;
    simplified: string;
    points: { x: number; y: number }[];
  } | null>(null);

  const { history, addCalculation, clearHistory, isLoaded } = useMathHistory();
  const { toast } = useToast();
  const reduceMotion = useReducedMotion();

  // --- Calculator Logic ---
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

  // --- Lab Logic ---
  const analyze = () => {
    try {
      const d = derivative(analysisFunc, 'x').toString();
      const s = simplify(analysisFunc).toString();
      const points = [-2, -1, 0, 1, 2].map(x => ({ x, y: Number(evaluate(analysisFunc, { x })) }));
      setAnalysisResult({ derivative: d, simplified: s, points });
      addCalculation(analysisFunc, d, 'analysis');
      toast({ title: "Analyse terminée" });
    } catch {
      toast({ variant: 'destructive', title: "Erreur de syntaxe" });
    }
  };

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
    <div className="flex flex-col min-h-dvh bg-background text-foreground font-sans selection:bg-orange-500/20">
      {/* Dynamic Header */}
      <header className="px-5 pt-8 pb-4 sticky top-0 z-30 bg-background/80 backdrop-blur-md flex justify-between items-center border-b border-neutral-100/20">
        <div className="space-y-0.5">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-orange-500/70">D3 MATH LAB ENGINE</p>
          <h1 className="text-2xl font-[1000] tracking-tighter leading-none">
            {mode === 'calc' ? 'CALCUL.' : 'LABO.'}
          </h1>
        </div>
        
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full bg-white/50 border border-white/60 shadow-sm h-9 w-9">
                <History className="h-4 w-4 text-neutral-600" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] sm:max-w-md p-0 rounded-l-[32px] border-none bg-neutral-50 shadow-2xl overflow-hidden">
              <div className="h-full flex flex-col p-6 space-y-6">
                <SheetHeader className="text-left">
                  <SheetTitle className="text-xl font-[1000] tracking-tighter flex items-center justify-between">
                    ARCHIVES.
                    <Button variant="ghost" size="icon" onClick={() => clearHistory()} className="h-8 w-8 text-orange-500">
                      <RotateCcw className="h-4 w-4" />
                    </Button>
                  </SheetTitle>
                  <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Dernières opérations</p>
                </SheetHeader>
                
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 hide-scrollbar">
                  {history.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-20 text-neutral-300">
                      <History className="h-10 w-10 mb-2 opacity-20" />
                      <p className="text-[10px] font-black uppercase tracking-widest">Vide</p>
                    </div>
                  ) : (
                    history.map((item) => (
                      <div key={item.id} className="bg-white p-4 rounded-2xl border border-neutral-100 shadow-sm space-y-1">
                        <div className="flex justify-between items-start gap-4">
                          <p className="text-xs font-bold text-neutral-400 uppercase tracking-tight truncate flex-1">{item.expression}</p>
                          <span className="text-[8px] font-black text-neutral-300 uppercase">{format(item.timestamp, 'HH:mm')}</span>
                        </div>
                        <p className="text-lg font-[1000] tracking-tighter text-orange-600 tabular-nums">= {item.result}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <div className="h-9 px-3 rounded-full bg-white/50 backdrop-blur-md flex items-center justify-center border border-white/60 shadow-sm">
            <span className="text-[10px] font-black tabular-nums tracking-tighter text-neutral-600">
              {new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        <AnimatePresence mode="wait">
          {mode === 'calc' ? (
            <motion.div 
              key="calc"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col justify-end p-5 gap-6"
            >
              {/* Calc Display */}
              <section className="flex flex-col items-end gap-2 px-2">
                <div className="text-right text-xl font-medium text-neutral-400 tracking-tight h-8 overflow-hidden truncate w-full">
                  {expression || '0'}
                </div>
                <div className="text-right text-5xl font-[1000] tracking-tighter text-neutral-900 break-all min-h-[60px]">
                  {calcResult && <span className="text-orange-500 mr-2">=</span>}
                  {calcResult || (error ? <span className="text-red-500 text-sm">{error}</span> : '0')}
                </div>
              </section>

              {/* Calc Buttons Grid */}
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
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex-1 overflow-y-auto p-5 space-y-6 hide-scrollbar"
            >
              <section className="bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-6">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Expression f(x)</label>
                  <div className="relative">
                    <Variable className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-orange-500" />
                    <Input 
                      value={analysisFunc}
                      onChange={e => setAnalysisFunc(e.target.value)}
                      className="pl-12 h-14 bg-neutral-50 text-xl font-bold tracking-tight rounded-2xl border-none"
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
                  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                    <div className="bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center"><Tangent className="h-5 w-5" /></div>
                        <h3 className="text-sm font-black uppercase tracking-tight leading-none">Dérivée f'(x)</h3>
                      </div>
                      <div className="p-4 bg-neutral-50 rounded-2xl">
                        <code className="text-xl font-[1000] tracking-tighter text-orange-600">{analysisResult.derivative}</code>
                      </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-6 border border-neutral-100 shadow-sm space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center"><BarChart2 className="h-5 w-5" /></div>
                        <h3 className="text-sm font-black uppercase tracking-tight leading-none">Signes locaux</h3>
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {analysisResult.points.map((p, i) => (
                          <div key={i} className="flex flex-col items-center p-3 bg-neutral-50 rounded-2xl space-y-1">
                            <span className="text-[9px] font-black text-neutral-300">x={p.x}</span>
                            <span className={cn("text-sm font-[1000]", p.y > 0 ? "text-emerald-500" : p.y < 0 ? "text-rose-500" : "text-neutral-400")}>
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

      {/* Floating Mode Switcher (Tab Dock) */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50">
        <nav className="h-16 bg-white/70 backdrop-blur-2xl border border-white/60 shadow-2xl rounded-full px-2 flex items-center gap-2">
          <button 
            onClick={() => setMode('calc')}
            className={cn(
              "flex items-center gap-2 h-12 px-5 rounded-full transition-all duration-300",
              mode === 'calc' ? "bg-orange-500 text-white shadow-lg" : "text-neutral-400 hover:text-neutral-600"
            )}
          >
            <Calculator className="h-5 w-5" />
            {mode === 'calc' && <span className="text-[10px] font-black uppercase tracking-widest">Calcul</span>}
          </button>
          
          <button 
            onClick={() => setMode('lab')}
            className={cn(
              "flex items-center gap-2 h-12 px-5 rounded-full transition-all duration-300",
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
