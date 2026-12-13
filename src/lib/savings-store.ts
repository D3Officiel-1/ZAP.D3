
'use client';

import { useState, useEffect } from 'react';

export type Transaction = {
  id: string;
  goalId: string;
  goalName: string;
  amount: number;
  timestamp: number;
};

export type SavingsGoal = {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  category: string;
  createdAt: number;
  targetDate?: number;
};

const STORAGE_KEY = 'savings-goals-local';
const HISTORY_KEY = 'savings-history-local';
const CURRENCY_KEY = 'app-currency';

export function useSavingsGoals() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [currency, setCurrency] = useState('FCFA');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedGoals = localStorage.getItem(STORAGE_KEY);
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    const savedCurrency = localStorage.getItem(CURRENCY_KEY);
    
    if (savedGoals) {
      try {
        setGoals(JSON.parse(savedGoals));
      } catch (e) {
        console.error("Erreur chargement objectifs", e);
      }
    }
    if (savedHistory) {
      try {
        setTransactions(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Erreur chargement historique", e);
      }
    }
    if (savedCurrency) {
      setCurrency(savedCurrency);
    } else {
      // Default to FCFA if not set
      setCurrency('FCFA');
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(goals));
      localStorage.setItem(HISTORY_KEY, JSON.stringify(transactions));
      localStorage.setItem(CURRENCY_KEY, currency);
    }
  }, [goals, transactions, currency, isLoaded]);

  const addGoal = (name: string, targetAmount: number, category: string, targetDate?: number) => {
    const newGoal: SavingsGoal = {
      id: Math.random().toString(36).substring(2, 9),
      name,
      targetAmount,
      currentAmount: 0,
      category,
      createdAt: Date.now(),
      targetDate,
    };
    setGoals(prev => [newGoal, ...prev]);
  };

  const updateAmount = (id: string, amountToAdd: number) => {
    const goal = goals.find(g => g.id === id);
    if (!goal) return;

    setGoals(prev => prev.map(g => 
      g.id === id 
        ? { ...g, currentAmount: Math.max(0, g.currentAmount + amountToAdd) } 
        : g
    ));

    const newTransaction: Transaction = {
      id: Math.random().toString(36).substring(2, 9),
      goalId: id,
      goalName: goal.name,
      amount: amountToAdd,
      timestamp: Date.now(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(goal => goal.id !== id));
    setTransactions(prev => prev.filter(t => t.goalId !== id));
  };

  const deleteTransaction = (tid: string) => {
    const t = transactions.find(item => item.id === tid);
    if (!t) return;
    
    // Reverse the amount in the goal
    setGoals(prev => prev.map(g => 
      g.id === t.goalId 
        ? { ...g, currentAmount: Math.max(0, g.currentAmount - t.amount) } 
        : g
    ));
    setTransactions(prev => prev.filter(item => item.id !== tid));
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
