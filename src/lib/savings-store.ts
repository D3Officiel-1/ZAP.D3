'use client';

import { useState, useEffect, useMemo } from 'react';
import { 
  collection, 
  onSnapshot, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  writeBatch,
  query,
  orderBy
} from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { format, addDays, addWeeks, addMonths } from 'date-fns';
import { notificationManager } from '@/lib/notification-manager';

export type TransactionType = 'deposit' | 'withdraw' | 'transfer' | 'auto';

export type Transaction = {
  id: string;
  goalId: string;
  goalName: string;
  otherGoalName?: string; 
  amount: number; 
  timestamp: number;
  type: TransactionType;
};

export type SavingsGoal = {
  id: string;
  name: string;
  targetAmount: number; 
  currentAmount: number; 
  category: string;
  createdAt: number;
  targetDate?: number;
  unlockDate?: number;
  color?: string;
  image?: string;
  isPriority?: boolean;
  isArchived?: boolean;
  isPrivate?: boolean;
  isMain?: boolean;
  minDeposit?: number;
};

export type AutoDeposit = {
  id: string;
  goalId: string;
  goalName: string;
  amount: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  nextRun: number;
  lastRun?: number;
  isActive: boolean;
};

const CURRENCY_KEY = 'app-currency';

const EXCHANGE_RATES: Record<string, number> = {
  'FCFA': 1,
  'EUR': 655.957,
  'USD': 610,
};

export const generateTransactionId = () => {
  const now = new Date();
  const datePart = format(now, 'yyyyMMdd');
  const randomPart = Math.random().toString(36).toUpperCase().substring(2, 6);
  return `D3-TXN-${datePart}-${randomPart}`;
};

export function useSavingsGoals() {
  const { user, loading: userLoading } = useUser();
  const [rawGoals, setRawGoals] = useState<SavingsGoal[]>([]);
  const [rawTransactions, setRawTransactions] = useState<Transaction[]>([]);
  const [rawAutoDeposits, setRawAutoDeposits] = useState<AutoDeposit[]>([]);
  const [currency, setCurrency] = useState('FCFA');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedCurrency = localStorage.getItem(CURRENCY_KEY);
    if (savedCurrency) setCurrency(savedCurrency);
  }, []);

  useEffect(() => {
    localStorage.setItem(CURRENCY_KEY, currency);
  }, [currency]);

  useEffect(() => {
    if (userLoading) return;
    if (!user) {
      setRawGoals([]);
      setRawTransactions([]);
      setRawAutoDeposits([]);
      setIsLoaded(true);
      return;
    }

    const goalsRef = collection(firestore, 'users', user.uid, 'goals');
    const transRef = collection(firestore, 'users', user.uid, 'transactions');
    const autoRef = collection(firestore, 'users', user.uid, 'autoDeposits');

    const unsubscribeGoals = onSnapshot(goalsRef, (snapshot) => {
      const goalsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavingsGoal));
      setRawGoals(goalsData);
    });

    const unsubscribeTrans = onSnapshot(query(transRef, orderBy('timestamp', 'desc')), (snapshot) => {
      const transData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
      setRawTransactions(transData);
    });

    const unsubscribeAuto = onSnapshot(autoRef, (snapshot) => {
      const autoData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AutoDeposit));
      setRawAutoDeposits(autoData);
      setIsLoaded(true);
    });

    return () => {
      unsubscribeGoals();
      unsubscribeTrans();
      unsubscribeAuto();
    };
  }, [user, userLoading]);

  const rate = EXCHANGE_RATES[currency] || 1;

  const goals = useMemo(() => rawGoals.map(g => ({
    ...g,
    targetAmount: g.targetAmount / rate,
    currentAmount: g.currentAmount / rate,
    minDeposit: (g.minDeposit || 0) / rate
  })), [rawGoals, rate]);

  const transactions = useMemo(() => rawTransactions.map(t => ({
    ...t,
    amount: t.amount / rate,
  })), [rawTransactions, rate]);

  const autoDeposits = useMemo(() => rawAutoDeposits.map(ad => ({
    ...ad,
    amount: ad.amount / rate
  })), [rawAutoDeposits, rate]);

  const addGoal = async (data: Partial<SavingsGoal>) => {
    if (!user) return;
    const id = Math.random().toString(36).substring(2, 9);
    
    const finalData = {
      ...data,
      id,
      targetAmount: (data.targetAmount || 0) * rate,
      currentAmount: 0,
      minDeposit: (data.minDeposit || 0) * rate,
      createdAt: Date.now(),
      isArchived: false
    };

    await setDoc(doc(firestore, 'users', user.uid, 'goals', id), finalData);
  };

  const updateGoal = async (id: string, data: Partial<SavingsGoal>) => {
    if (!user) return;
    const goalRef = doc(firestore, 'users', user.uid, 'goals', id);
    
    const updateData: any = { ...data };
    if (data.targetAmount !== undefined) updateData.targetAmount = data.targetAmount * rate;
    if (data.minDeposit !== undefined) updateData.minDeposit = data.minDeposit * rate;
    
    await updateDoc(goalRef, updateData);
  };

  const updateAmount = async (id: string, amountInSelectedCurrency: number, customTxId?: string, type: TransactionType = 'deposit') => {
    if (!user) return "";
    const goal = rawGoals.find(g => g.id === id);
    if (!goal) return "";

    if (amountInSelectedCurrency < 0 && goal.unlockDate && Date.now() < goal.unlockDate) {
      throw new Error("Ce coffre est verrouillé temporairement.");
    }

    const amountFCFA = amountInSelectedCurrency * rate;
    const newAmount = Math.max(0, goal.currentAmount + amountFCFA);

    const batch = writeBatch(firestore);
    const goalRef = doc(firestore, 'users', user.uid, 'goals', id);
    batch.update(goalRef, { currentAmount: newAmount });

    const tid = customTxId || generateTransactionId();
    const transRef = doc(firestore, 'users', user.uid, 'transactions', tid);
    batch.set(transRef, {
      id: tid,
      goalId: id,
      goalName: goal.name,
      amount: amountFCFA,
      timestamp: Date.now(),
      type: type === 'auto' ? 'auto' : (amountFCFA > 0 ? 'deposit' : 'withdraw')
    });

    await batch.commit();

    if (type !== 'auto') {
      if (amountFCFA > 0) {
        notificationManager.notifyEvent('deposit_success', {
          amount: amountInSelectedCurrency,
          currency,
          goalName: goal.name,
          goalId: id
        });
      } else if (amountFCFA < 0) {
        notificationManager.notifyEvent('withdraw_success', {
          amount: Math.abs(amountInSelectedCurrency),
          currency,
          goalName: goal.name,
          goalId: id
        });
      }
    }

    notificationManager.checkAndNotifyProgress(id, goal.name, newAmount, goal.targetAmount);

    return tid;
  };

  const deleteTransaction = async (txId: string) => {
    if (!user) return;
    const tx = rawTransactions.find(t => t.id === txId);
    if (!tx) return;

    const goal = rawGoals.find(g => g.id === tx.goalId);
    if (!goal) return;

    const batch = writeBatch(firestore);
    const goalRef = doc(firestore, 'users', user.uid, 'goals', tx.goalId);
    const transRef = doc(firestore, 'users', user.uid, 'transactions', txId);

    // Revert balance
    const revertedAmount = goal.currentAmount - tx.amount;
    batch.update(goalRef, { currentAmount: Math.max(0, revertedAmount) });
    batch.delete(transRef);

    await batch.commit();
    notificationManager.send({
      title: 'Opération annulée',
      body: `L'opération de ${Math.round(Math.abs(tx.amount / rate)).toLocaleString()} ${currency} a été supprimée.`
    });
  };

  const transferAmount = async (sourceId: string, destId: string, amountInSelectedCurrency: number, customBaseId?: string) => {
    if (!user) return "";
    const sourceGoal = rawGoals.find(g => g.id === sourceId);
    const destGoal = rawGoals.find(g => g.id === destId);
    if (!sourceGoal || !destGoal) return "";

    if (sourceGoal.unlockDate && Date.now() < sourceGoal.unlockDate) {
      throw new Error("La source est verrouillée.");
    }

    const amountFCFA = amountInSelectedCurrency * rate;
    const newDestAmount = destGoal.currentAmount + amountFCFA;
    const newSourceAmount = Math.max(0, sourceGoal.currentAmount - amountFCFA);
    
    const batch = writeBatch(firestore);
    const sourceRef = doc(firestore, 'users', user.uid, 'goals', sourceId);
    batch.update(sourceRef, { currentAmount: newSourceAmount });

    const destRef = doc(firestore, 'users', user.uid, 'goals', destId);
    batch.update(destRef, { currentAmount: newDestAmount });

    const now = Date.now();
    const baseId = customBaseId || generateTransactionId();
    
    const tid1 = `${baseId}-S`;
    const transRef1 = doc(firestore, 'users', user.uid, 'transactions', tid1);
    batch.set(transRef1, {
      id: tid1,
      goalId: sourceId,
      goalName: sourceGoal.name,
      otherGoalName: destGoal.name,
      amount: -amountFCFA,
      timestamp: now,
      type: 'transfer'
    });

    const tid2 = `${baseId}-D`;
    const transRef2 = doc(firestore, 'users', user.uid, 'transactions', tid2);
    batch.set(transRef2, {
      id: tid2,
      goalId: destId,
      goalName: destGoal.name,
      otherGoalName: sourceGoal.name,
      amount: amountFCFA,
      timestamp: now + 1,
      type: 'transfer'
    });

    await batch.commit();

    notificationManager.notifyEvent('transfer_success', {
      amount: amountInSelectedCurrency,
      currency,
      sourceGoalName: sourceGoal.name,
      destGoalName: destGoal.name,
      sourceId,
      destId
    });

    return baseId;
  };

  const addAutoDeposit = async (goalId: string, amount: number, frequency: 'daily' | 'weekly' | 'monthly') => {
    if (!user) return;
    const goal = rawGoals.find(g => g.id === goalId);
    if (!goal) return;

    const amountFCFA = amount * rate;
    const id = Math.random().toString(36).substring(2, 9);

    let nextRun = Date.now();
    if (frequency === 'daily') nextRun = addDays(new Date(), 1).getTime();
    else if (frequency === 'weekly') nextRun = addWeeks(new Date(), 1).getTime();
    else if (frequency === 'monthly') nextRun = addMonths(new Date(), 1).getTime();

    const newAuto: AutoDeposit = {
      id,
      goalId,
      goalName: goal.name,
      amount: amountFCFA,
      frequency,
      nextRun,
      isActive: true,
    };

    await setDoc(doc(firestore, 'users', user.uid, 'autoDeposits', id), newAuto);
  };

  const toggleAutoDeposit = async (id: string, active: boolean) => {
    if (!user) return;
    await updateDoc(doc(firestore, 'users', user.uid, 'autoDeposits', id), { isActive: active });
  };

  const deleteAutoDeposit = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(firestore, 'users', user.uid, 'autoDeposits', id));
  };

  const deleteGoal = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(firestore, 'users', user.uid, 'goals', id));
  };

  const activeGoals = useMemo(() => goals.filter(g => !g.isArchived), [goals]);
  const archivedGoals = useMemo(() => goals.filter(g => g.isArchived), [goals]);

  const activeGoalsSaved = useMemo(() => activeGoals.reduce((sum, goal) => sum + goal.currentAmount, 0), [activeGoals]);
  const totalTarget = useMemo(() => activeGoals.reduce((sum, goal) => sum + goal.targetAmount, 0), [activeGoals]);

  return { 
    goals: activeGoals, 
    archivedGoals,
    transactions,
    autoDeposits,
    currency,
    setCurrency,
    addGoal,
    updateGoal,
    updateAmount, 
    transferAmount,
    deleteTransaction,
    addAutoDeposit,
    toggleAutoDeposit,
    deleteAutoDeposit,
    deleteGoal, 
    activeGoalsSaved,
    totalTarget, 
    isLoaded 
  };
}
