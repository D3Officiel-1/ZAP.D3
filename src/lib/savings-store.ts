
'use client';

import { useState, useEffect, useMemo } from 'react';

export type Transaction = {
  id: string;
  goalId: string;
  goalName: string;
  amount: number; // Toujours stocké en FCFA
  timestamp: number;
};

export type SavingsGoal = {
  id: string;
  name: string;
  targetAmount: number; // Toujours stocké en FCFA
  currentAmount: number; // Toujours stocké en FCFA
  category: string;
  createdAt: number;
  targetDate?: number;
};

const STORAGE_KEY = 'savings-goals-local';
const HISTORY_KEY = 'savings-history-local';
const CURRENCY_KEY = 'app-currency';

// Taux de change fixes (Base FCFA)
const EXCHANGE_RATES: Record<string, number> = {
  'FCFA': 1,
  'EUR': 655.957,
  'USD': 610, // Taux approximatif
};

export function useSavingsGoals() {
  const [rawGoals, setRawGoals] = useState<SavingsGoal[]>([]);
  const [rawTransactions, setRawTransactions] = useState<Transaction[]>([]);
  const [currency, setCurrency] = useState('FCFA');
  const [isLoaded, setIsLoaded] = useState(false);

  // Initial Load
  useEffect(() => {
    const savedGoals = localStorage.getItem(STORAGE_KEY);
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    const savedCurrency = localStorage.getItem(CURRENCY_KEY);
    
    if (savedGoals) {
      try {
        setRawGoals(JSON.parse(savedGoals));
      } catch (e) {
        console.error("Erreur chargement objectifs", e);
      }
    }
    if (savedHistory) {
      try {
        setRawTransactions(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Erreur chargement historique", e);
      }
    }
    if (savedCurrency) {
      setCurrency(savedCurrency);
    }
    setIsLoaded(true);
  }, []);

  // Sync across tabs
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (!isLoaded) return;
      try {
        if (e.key === STORAGE_KEY && e.newValue) {
          setRawGoals(JSON.parse(e.newValue));
        }
        if (e.key === HISTORY_KEY && e.newValue) {
          setRawTransactions(JSON.parse(e.newValue));
        }
        if (e.key === CURRENCY_KEY && e.newValue) {
          setCurrency(e.newValue);
        }
      } catch (err) {
        console.error("Erreur de synchronisation multi-onglets", err);
      }
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [isLoaded]);

  // Save to localStorage on change
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rawGoals));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(rawTransactions));
      localStorage.setItem(CURRENCY_KEY, currency);
    }
  }, [rawGoals, rawTransactions, currency, isLoaded]);

  const rate = EXCHANGE_RATES[currency] || 1;

  // Conversion des données pour l'affichage
  const goals = useMemo(() => rawGoals.map(g => ({
    ...g,
    targetAmount: g.targetAmount / rate,
    currentAmount: g.currentAmount / rate,
  })), [rawGoals, rate]);

  const transactions = useMemo(() => rawTransactions.map(t => ({
    ...t,
    amount: t.amount / rate,
  })), [rawTransactions, rate]);

  const addGoal = (name: string, targetAmountInSelectedCurrency: number, category: string, targetDate?: number) => {
    // Conversion en FCFA avant stockage
    const targetAmountFCFA = targetAmountInSelectedCurrency * rate;
    
    const newGoal: SavingsGoal = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      targetAmount: targetAmountFCFA,
      currentAmount: 0,
      category,
      createdAt: Date.now(),
      targetDate,
    };
    setRawGoals(prev => [newGoal, ...prev]);
  };

  const updateAmount = (id: string, amountInSelectedCurrency: number) => {
    const goal = rawGoals.find(g => g.id === id);
    if (!goal) return;

    // Conversion en FCFA avant stockage
    const amountFCFA = amountInSelectedCurrency * rate;

    setRawGoals(prev => prev.map(g => 
      g.id === id 
        ? { ...g, currentAmount: Math.max(0, g.currentAmount + amountFCFA) } 
        : g
    ));

    const newTransaction: Transaction = {
      id: Math.random().toString(36).substring(2, 9),
      goalId: id,
      goalName: goal.name,
      amount: amountFCFA,
      timestamp: Date.now(),
    };
    setRawTransactions(prev => [newTransaction, ...prev]);
  };

  const deleteGoal = (id: string) => {
    setRawGoals(prev => prev.filter(goal => goal.id !== id));
    setRawTransactions(prev => prev.filter(t => t.goalId !== id));
  };

  const deleteTransaction = (tid: string) => {
    const t = rawTransactions.find(item => item.id === tid);
    if (!t) return;
    
    setRawGoals(prev => prev.map(g => 
      g.id === t.goalId 
        ? { ...g, currentAmount: Math.max(0, g.currentAmount - t.amount) } 
        : g
    ));
    setRawTransactions(prev => prev.filter(item => item.id !== tid));
  };

  const totalSaved = goals.reduce((sum, goal) => sum + goal.currentAmount, 0);
  const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);

  return { 
    goals, 
    transactions,
    currency,
    setCurrency,
    addGoal, 
    updateAmount, 
    deleteGoal, 
    deleteTransaction,
    totalSaved, 
    totalTarget, 
    isLoaded 
  };
}
