
'use client';

import { useState, useEffect } from 'react';

export type Calculation = {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  type: 'basic' | 'analysis';
};

const MATH_HISTORY_KEY = 'd3-math-history';

export function useMathHistory() {
  const [history, setHistory] = useState<Calculation[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(MATH_HISTORY_KEY);
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Erreur chargement historique math", e);
      }
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(MATH_HISTORY_KEY, JSON.stringify(history));
    }
  }, [history, isLoaded]);

  const addCalculation = (expression: string, result: string, type: 'basic' | 'analysis' = 'basic') => {
    const newCalc: Calculation = {
      id: Math.random().toString(36).substring(2, 9),
      expression,
      result,
      timestamp: Date.now(),
      type,
    };
    setHistory(prev => [newCalc, ...prev].slice(0, 50));
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return { history, addCalculation, clearHistory, isLoaded };
}
