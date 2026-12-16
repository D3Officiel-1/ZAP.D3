
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where,
  writeBatch
} from 'firebase/firestore';
import { firestore, auth } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';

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

const CURRENCY_KEY = 'app-currency';

const EXCHANGE_RATES: Record<string, number> = {
  'FCFA': 1,
  'EUR': 655.957,
  'USD': 610,
};

export function useSavingsGoals() {
  const { user, loading: userLoading } = useUser();
  const [rawGoals, setRawGoals] = useState<SavingsGoal[]>([]);
  const [rawTransactions, setRawTransactions] = useState<Transaction[]>([]);
  const [currency, setCurrency] = useState('FCFA');
  const [isLoaded, setIsLoaded] = useState(false);

  // Sync Currency from LocalStorage
  useEffect(() => {
    const savedCurrency = localStorage.getItem(CURRENCY_KEY);
    if (savedCurrency) setCurrency(savedCurrency);
  }, []);

  useEffect(() => {
    localStorage.setItem(CURRENCY_KEY, currency);
  }, [currency]);

  // Real-time Sync with Firestore
  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      setRawGoals([]);
      setRawTransactions([]);
      setIsLoaded(true);
      return;
    }

    const goalsRef = collection(firestore, 'users', user.uid, 'goals');
    const transRef = collection(firestore, 'users', user.uid, 'transactions');

    const unsubscribeGoals = onSnapshot(goalsRef, (snapshot) => {
      const goalsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavingsGoal));
      setRawGoals(goalsData);
    });

    const unsubscribeTrans = onSnapshot(transRef, (snapshot) => {
      const transData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setRawTransactions(transData.sort((a, b) => b.timestamp - a.timestamp));
      setIsLoaded(true);
    });

    return () => {
      unsubscribeGoals();
      unsubscribeTrans();
    };
  }, [user, userLoading]);

  const rate = EXCHANGE_RATES[currency] || 1;

  const goals = useMemo(() => rawGoals.map(g => ({
    ...g,
    targetAmount: g.targetAmount / rate,
    currentAmount: g.currentAmount / rate,
  })), [rawGoals, rate]);

  const transactions = useMemo(() => rawTransactions.map(t => ({
    ...t,
    amount: t.amount / rate,
  })), [rawTransactions, rate]);

  const addGoal = async (name: string, targetAmountInSelectedCurrency: number, category: string, targetDate?: number) => {
    if (!user) return;
    const targetAmountFCFA = targetAmountInSelectedCurrency * rate;
    const id = Math.random().toString(36).substring(2, 9);
    
    const newGoal: SavingsGoal = {
      id,
      name,
      targetAmount: targetAmountFCFA,
      currentAmount: 0,
      category,
      createdAt: Date.now(),
      targetDate,
    };

    await setDoc(doc(firestore, 'users', user.uid, 'goals', id), newGoal);
  };

  const updateAmount = async (id: string, amountInSelectedCurrency: number) => {
    if (!user) return;
    const goal = rawGoals.find(g => g.id === id);
    if (!goal) return;

    const amountFCFA = amountInSelectedCurrency * rate;
    const newAmount = Math.max(0, goal.currentAmount + amountFCFA);

    const batch = writeBatch(firestore);
    
    // Update Goal
    const goalRef = doc(firestore, 'users', user.uid, 'goals', id);
    batch.update(goalRef, { currentAmount: newAmount });

    // Add Transaction
    const tid = Math.random().toString(36).substring(2, 9);
    const transRef = doc(firestore, 'users', user.uid, 'transactions', tid);
    batch.set(transRef, {
      id: tid,
      goalId: id,
      goalName: goal.name,
      amount: amountFCFA,
      timestamp: Date.now(),
    });

    await batch.commit();
  };

  const deleteGoal = async (id: string) => {
    if (!user) return;
    // Supprime uniquement l'objectif. Les transactions restent dans la collection 'transactions'
    // pour préserver l'historique financier global.
    await deleteDoc(doc(firestore, 'users', user.uid, 'goals', id));
  };

  const deleteTransaction = async (tid: string) => {
    if (!user) return;
    const t = rawTransactions.find(item => item.id === tid);
    if (!t) return;
    
    const goal = rawGoals.find(g => g.id === t.goalId);
    
    const batch = writeBatch(firestore);
    
    // Si l'objectif existe encore, on ajuste son montant
    if (goal) {
      const goalRef = doc(firestore, 'users', user.uid, 'goals', t.goalId);
      batch.update(goalRef, { currentAmount: Math.max(0, goal.currentAmount - t.amount) });
    }

    // On supprime la transaction
    const transRef = doc(firestore, 'users', user.uid, 'transactions', tid);
    batch.delete(transRef);

    await batch.commit();
  };

  // Capital Total = Somme de TOUTES les transactions (historique préservé même si un goal est supprimé)
  const totalSaved = useMemo(() => transactions.reduce((sum, t) => sum + t.amount, 0), [transactions]);
  
  // Progression = Somme des montants des objectifs ACTIFS / Somme des cibles des objectifs ACTIFS
  const activeGoalsSaved = useMemo(() => goals.reduce((sum, goal) => sum + goal.currentAmount, 0), [goals]);
  const totalTarget = useMemo(() => goals.reduce((sum, goal) => sum + goal.targetAmount, 0), [goals]);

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
    activeGoalsSaved,
    totalTarget, 
    isLoaded 
  };
}
