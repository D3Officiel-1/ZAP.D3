
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Variable, 
  Tangent, 
  ArrowRightLeft, 
  BarChart2, 
  Sparkles,
  Info
} from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { derivative, simplify, evaluate } from 'mathjs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function AnalysisPage() {
  const [func, setFunc] = useState('x^2 + 2x + 1');
  const [result, setResult] = useState<{
    derivative: string;
    simplified: string;
    points: { x: number; y: number }[];
  } | null>(null);
  const { toast } = useToast();

  const analyze = () => {
    try {
      const d = derivative(func, 'x').toString();
      const s = simplify(func).toString();
      
      // Calculate some points for "Tableau de signe" logic
      const points = [-2, -1, 0, 1, 2].map(x => ({
        x,
        y: Number(evaluate(func, { x }))
      }));

      setResult({
        derivative: d,
        simplified: s,
        points
      });
      toast({ title: "Analyse terminée" });
    } catch (e) {
      toast({ variant: 'destructive', title: "Erreur de syntaxe", description: "Vérifiez votre fonction." });
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8 pt-4 pb-32">
      <header className="flex flex-col space-y-1">
        <h1 className="text-3xl font-[1000] tracking-tighter text-neutral-900">Labo de Fonctions<span className="text-orange-500">.</span></h1>
        <p className="text-sm font-medium text-neutral-400 uppercase tracking-widest">Analyse symbolique f(x)</p>
      </header>

      {/* Input Section */}
      <section className="bg-white rounded-[32px] border border-neutral-100 p-6 shadow-sm space-y-6">
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Expression f(x)</label>
          <div className="relative">
            <Variable className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-orange-500" />
            <Input 
              value={func}
              onChange={e => setFunc(e.target.value)}
              className="pl-12 h-14 bg-neutral-50 text-xl font-bold tracking-tight rounded-2xl"
              placeholder="x^2 + 2x + 1"
            />
          </div>
        </div>

        <Button onClick={analyze} className="w-full h-14 rounded-2xl orange-gradient text-sm font-black uppercase tracking-widest shadow-xl">
          <Sparkles className="mr-2 h-4 w-4" /> Analyser la fonction
        </Button>
      </section>

      {/* Results Section */}
      <AnimatePresence>
        {result && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Derivative Card */}
            <div className="bg-white rounded-[32px] border border-neutral-100 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                  <Tangent className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-tight">Dérivée f'(x)</h3>
                  <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">Calcul symbolique</p>
                </div>
              </div>
              <div className="p-4 bg-neutral-50 rounded-2xl">
                <code className="text-xl font-[1000] tracking-tighter text-orange-600">{result.derivative}</code>
              </div>
            </div>

            {/* Sign Table Simulation */}
            <div className="bg-white rounded-[32px] border border-neutral-100 p-6 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                  <BarChart2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-tight">Valeurs & Signes</h3>
                  <p className="text-[10px] text-neutral-400 font-bold uppercase tracking-widest">Points d'intérêt</p>
                </div>
              </div>
              
              <div className="grid grid-cols-5 gap-2">
                {result.points.map((p, i) => (
                  <div key={i} className="flex flex-col items-center p-3 bg-neutral-50 rounded-2xl space-y-1">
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

            {/* Info */}
            <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-3">
              <Info className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
              <p className="text-[10px] font-medium text-blue-600 leading-relaxed uppercase tracking-wider">
                Utilisez ^ pour les puissances, * pour les multiplications (ex: 2*x) et sqrt() pour les racines carrées.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
