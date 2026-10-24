
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Calculator, 
  Delete, 
  Divide, 
  Minus, 
  Plus, 
  X, 
  Equal,
  RotateCcw,
  Sigma,
  Variable
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { evaluate } from 'mathjs';
import { cn } from '@/lib/utils';

export default function CalculatorPage() {
  const [expression, setExpression] = useState('');
  const [result, setResult] = useState('');

  const append = (val: string) => {
    setExpression(prev => prev + val);
  };

  const clear = () => {
    setExpression('');
    setResult('');
  };

  const backspace = () => {
    setExpression(prev => prev.slice(0, -1));
  };

  const calculate = () => {
    try {
      const res = evaluate(expression.replace('×', '*').replace('÷', '/'));
      setResult(String(res));
    } catch (e) {
      setResult('Erreur');
    }
  };

  const buttons = [
    { label: 'C', action: clear, type: 'special' },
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
    { label: '-', action: () => append('-'), type: 'operator', icon: Minus },
    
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
    <div className="mx-auto max-w-md h-full flex flex-col justify-end gap-6 pb-6">
      {/* Display */}
      <div className="flex flex-col items-end px-4 space-y-2">
        <motion.div 
          layout
          className="text-neutral-400 text-2xl font-medium tracking-tight overflow-x-auto whitespace-nowrap hide-scrollbar w-full text-right"
        >
          {expression || '0'}
        </motion.div>
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          key={result}
          className="text-6xl font-[1000] tracking-tighter text-neutral-900 tabular-nums"
        >
          {result ? `= ${result}` : ''}
        </motion.div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-4 gap-3 p-4 bg-white/50 backdrop-blur-3xl rounded-[40px] border border-white/50 shadow-2xl">
        {buttons.map((btn, i) => (
          <button
            key={i}
            onClick={btn.action}
            className={cn(
              "h-16 rounded-[24px] flex items-center justify-center transition-all active:scale-90 text-xl font-bold",
              btn.type === 'number' && "bg-neutral-50 text-neutral-900 hover:bg-neutral-100",
              btn.type === 'operator' && "bg-orange-50 text-orange-600 hover:bg-orange-100",
              btn.type === 'special' && "bg-neutral-100 text-neutral-500 hover:bg-neutral-200",
              btn.type === 'equal' && "orange-gradient text-white shadow-lg shadow-orange-500/20"
            )}
          >
            {btn.icon ? <btn.icon className="h-6 w-6" /> : btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
