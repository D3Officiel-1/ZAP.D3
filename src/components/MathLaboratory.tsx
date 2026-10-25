'use client';

import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Tangent, Variable, History } from 'lucide-react';
import { derivative, evaluate, simplify } from 'mathjs';
import { cn } from '@/lib/utils';
import { useMathHistory } from '@/lib/math-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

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

/**
 * Normalise une expression mathématique pour corriger les syntaxes ambiguës.
 */
function normalizeMathSyntax(expr: string): string {
  let result = expr.replace(/--(\d+(\.\d+)?|x)/g, '-(-$1)');
  let openCount = 0;
  for (const char of result) {
    if (char === '(') openCount++;
    if (char === ')') openCount--;
  }
  if (openCount > 0) result += ')'.repeat(openCount);
  return result;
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

export function MathLaboratory() {
  const [analysisFunc, setAnalysisFunc] = useState('x^2 + 2*x + 1');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [analysisError, setAnalysisError] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  const { addCalculation } = useMathHistory();
  const { toast } = useToast();

  const analyze = useCallback(() => {
    let source = analysisFunc.trim();
    if (!source) {
      setAnalysisError('Saisis une fonction de x.');
      setAnalysisResult(null);
      return;
    }

    source = normalizeMathSyntax(source);
    setAnalysisFunc(source);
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

  return (
    <div className="space-y-6 max-w-xl mx-auto">
      <header className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500 text-white">
          <Variable className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight text-neutral-900">Laboratoire</h1>
          <p className="text-xs text-neutral-400">Étude de f(x)</p>
        </div>
      </header>

      <section className="bg-neutral-50 rounded-[2rem] p-6 space-y-6 border border-neutral-100">
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Expression f(x)</label>
          <Input 
            value={analysisFunc}
            onChange={e => setAnalysisFunc(e.target.value)}
            className="h-14 bg-white text-xl font-bold tracking-tight rounded-2xl border border-neutral-200 focus-visible:ring-2 focus-visible:ring-orange-500"
            placeholder="x^2 + 2*x + 1"
          />
        </div>
        <Button 
          onClick={analyze} 
          disabled={isAnalyzing}
          className="w-full h-14 rounded-2xl bg-orange-500 text-white font-bold text-lg hover:bg-orange-600 shadow-lg shadow-orange-500/20"
        >
          <Sparkles className="mr-2 h-4 w-4" /> {isAnalyzing ? 'Analyse...' : 'Analyser'}
        </Button>
        {analysisError && <p className="text-xs text-red-500 font-bold px-2">{analysisError}</p>}
      </section>

      <AnimatePresence>
        {analysisResult && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="space-y-4"
          >
            <div className="bg-neutral-50 rounded-[2rem] p-6 space-y-3 border border-neutral-100">
              <div className="flex items-center gap-3">
                <Tangent className="h-5 w-5 text-orange-500" />
                <h3 className="text-sm font-black uppercase text-neutral-900">Dérivée f'(x)</h3>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-neutral-200 overflow-x-auto">
                <code className="text-xl font-bold text-orange-500 whitespace-nowrap">
                  {analysisResult.derivative}
                </code>
              </div>
            </div>

            <div className="bg-neutral-50 rounded-[2rem] p-6 space-y-4 border border-neutral-100">
              <div className="flex items-center gap-3">
                <History className="h-5 w-5 text-emerald-500" />
                <h3 className="text-sm font-black uppercase text-neutral-900">Signes locaux</h3>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {analysisResult.points.map((p, i) => (
                  <div key={i} className="flex flex-col items-center p-3 bg-white rounded-2xl border border-neutral-200 space-y-1">
                    <span className="text-[9px] font-bold text-neutral-400">x={p.x}</span>
                    <span className={cn(
                      "text-sm font-black",
                      p.sign > 0 ? "text-emerald-500" : p.sign < 0 ? "text-rose-500" : "text-neutral-300"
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
  );
}
