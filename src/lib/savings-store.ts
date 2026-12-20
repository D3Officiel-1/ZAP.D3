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
  orderBy,
  getDoc,
  serverTimestamp,
  increment
} from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { format, addDays, addWeeks, addMonths, isYesterday, isToday, startOfDay } from 'date-fns';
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

export type UserChallenge = {
  id: string;
  type: '30days' | '52weeks' | '100days' | '365days' | 'noWithdraw';
  startDate: number;
  progress: number;
  target: number;
  isCompleted: boolean;
  rewardXp: number;
};

export type UserStats = {
  xp: number;
  level: number;
  streak: number;
  badges: string[];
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
  const randomPart = Math.random().toString(36).toUpperCase().substring(2, 9);
  return `D3-TXN-${datePart}-${randomPart}`;
};

export function useSavingsGoals() {
  const { user, loading: userLoading } = useUser();
  const [rawGoals, setRawGoals] = useState<SavingsGoal[]>([]);
  const [rawTransactions, setRawTransactions] = useState<Transaction[]>([]);
  const [rawAutoDeposits, setRawAutoDeposits] = useState<AutoDeposit[]>([]);
  const [rawChallenges, setRawChallenges] = useState<UserChallenge[]>([]);
  const [userStats, setUserStats] = useState<UserStats>({ xp: 0, level: 1, streak: 0, badges: [] });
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
      setRawChallenges([]);
      setIsLoaded(true);
      return;
    }

    const goalsRef = collection(firestore, 'users', user.uid, 'goals');
    const transRef = collection(firestore, 'users', user.uid, 'transactions');
    const autoRef = collection(firestore, 'users', user.uid, 'autoDeposits');
    const challRef = collection(firestore, 'users', user.uid, 'challenges');
    const userRef = doc(firestore, 'users', user.uid);

    const unsubscribeGoals = onSnapshot(goalsRef, (snapshot) => {
      setRawGoals(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SavingsGoal)));
    });

    const unsubscribeTrans = onSnapshot(query(transRef, orderBy('timestamp', 'desc')), (snapshot) => {
      setRawTransactions(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction)));
    });

    const unsubscribeAuto = onSnapshot(autoRef, (snapshot) => {
      setRawAutoDeposits(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AutoDeposit)));
    });

    const unsubscribeChall = onSnapshot(challRef, (snapshot) => {
      setRawChallenges(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserChallenge)));
    });

    const unsubscribeUser = onSnapshot(userRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setUserStats({
          xp: data.xp || 0,
          level: data.level || 1,
          streak: data.streak || 0,
          badges: data.badges || []
        });
      }
      setIsLoaded(true);
    });

    return () => {
      unsubscribeGoals();
      unsubscribeTrans();
      unsubscribeAuto();
      unsubscribeChall();
      unsubscribeUser();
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

  const duplicateGoal = async (id: string) => {
    const original = rawGoals.find(g => g.id === id);
    if (!original) return;
    await addGoal({
      ...original,
      name: `${original.name} (Copie)`,
      currentAmount: 0,
    });
  };

  const processGamification = async (amountFCFA: number) => {
    if (!user || amountFCFA <= 0) return;
    const userRef = doc(firestore, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return;

    const data = userSnap.data();
    const lastDate = data.lastSavingsDate ? startOfDay(new Date(data.lastSavingsDate)) : null;
    const today = startOfDay(new Date());
    
    let newStreak = data.streak || 0;
    if (!lastDate) {
      newStreak = 1;
    } else if (isYesterday(lastDate)) {
      newStreak += 1;
    } else if (!isToday(lastDate)) {
      newStreak = 1;
    }

    const gainedXp = Math.floor(amountFCFA / 100) + (newStreak * 5);
    const totalXp = (data.xp || 0) + gainedXp;
    const newLevel = Math.floor(Math.sqrt(totalXp / 100)) + 1;

    const updates: any = {
      xp: totalXp,
      level: newLevel,
      streak: newStreak,
      lastSavingsDate: Date.now()
    };

    const currentBadges = data.badges || [];
    if (newStreak >= 7 && !currentBadges.includes('week_streak')) {
      currentBadges.push('week_streak');
      updates.badges = currentBadges;
      notificationManager.notifyEvent('streak_congrats', { days: 7 });
    }

    await updateDoc(userRef, updates);

    const challRef = collection(firestore, 'users', user.uid, 'challenges');
    rawChallenges.forEach(async (c) => {
      if (!c.isCompleted) {
        let newProgress = c.progress;
        if (c.type === '30days' && isToday(today)) newProgress += 1;
        if (newProgress >= c.target) {
          await updateDoc(doc(challRef, c.id), { progress: c.target, isCompleted: true });
          await updateDoc(userRef, { xp: increment(c.rewardXp) });
        } else {
          await updateDoc(doc(challRef, c.id), { progress: newProgress });
        }
      }
    });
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

    if (amountFCFA > 0) {
      await processGamification(amountFCFA);
      if (type !== 'auto') {
        notificationManager.notifyEvent('deposit_success', {
          amount: amountInSelectedCurrency,
          currency,
          goalName: goal.name,
          goalId: id
        });
      }
    } else if (amountFCFA < 0) {
      notificationManager.notifyEvent('withdraw_success', {
        amount: Math.abs(amountInSelectedCurrency),
        currency,
        goalName: goal.name,
        goalId: id
      });
    }

    notificationManager.checkAndNotifyProgress(id, goal.name, newAmount, goal.targetAmount);
    return tid;
  };

  const transferAmount = async (sourceId: string, destId: string, amountInSelectedCurrency: number, customTxId?: string) => {
    if (!user) return "";
    const source = rawGoals.find(g => g.id === sourceId);
    const dest = rawGoals.find(g => g.id === destId);
    if (!source || !dest) return "";

    const amountFCFA = amountInSelectedCurrency * rate;
    const tid = customTxId || generateTransactionId();
    
    const batch = writeBatch(firestore);
    batch.update(doc(firestore, 'users', user.uid, 'goals', sourceId), { currentAmount: source.currentAmount - amountFCFA });
    batch.update(doc(firestore, 'users', user.uid, 'goals', destId), { currentAmount: dest.currentAmount + amountFCFA });

    const txRef = doc(firestore, 'users', user.uid, 'transactions', tid);
    batch.set(txRef, {
      id: tid,
      goalId: destId,
      goalName: dest.name,
      otherGoalName: source.name,
      amount: amountFCFA,
      timestamp: Date.now(),
      type: 'transfer'
    });

    await batch.commit();

    notificationManager.notifyEvent('transfer_success', {
      amount: amountInSelectedCurrency,
      currency,
      sourceGoalName: source.name,
      destGoalName: dest.name,
      sourceId
    });

    notificationManager.checkAndNotifyProgress(destId, dest.name, dest.currentAmount + amountFCFA, dest.targetAmount);
    return tid;
  };

  const startChallenge = async (type: UserChallenge['type']) => {
    if (!user) return;
    const targets = { '30days': 30, '52weeks': 52, '100days': 100, '365days': 365, 'noWithdraw': 30 };
    const rewards = { '30days': 500, '52weeks': 2000, '100days': 2000, '365days': 10000, 'noWithdraw': 1000 };
    
    const id = Math.random().toString(36).substring(2, 9);
    await setDoc(doc(firestore, 'users', user.uid, 'challenges', id), {
      id,
      type,
      startDate: Date.now(),
      progress: 0,
      target: targets[type],
      isCompleted: false,
      rewardXp: rewards[type]
    });
  };

  const activeGoals = useMemo(() => rawGoals.filter(g => !g.isArchived), [rawGoals]);
  const activeGoalsSaved = useMemo(() => activeGoals.reduce((sum, goal) => sum + goal.currentAmount, 0), [activeGoals]);
  const totalTarget = useMemo(() => activeGoals.reduce((sum, goal) => sum + goal.targetAmount, 0), [activeGoals]);

  const addAutoDeposit = async (goalId: string, amount: number, frequency: 'daily' | 'weekly' | 'monthly') => {
    if (!user) return;
    const goal = rawGoals.find(g => g.id === goalId);
    if (!goal) return;
    const id = Math.random().toString(36).substring(2, 9);
    const amountFCFA = amount * rate;
    
    let nextRun = Date.now();
    if (frequency === 'daily') nextRun = addDays(new Date(), 1).getTime();
    else if (frequency === 'weekly') nextRun = addWeeks(new Date(), 1).getTime();
    else if (frequency === 'monthly') nextRun = addMonths(new Date(), 1).getTime();

    await setDoc(doc(firestore, 'users', user.uid, 'autoDeposits', id), {
      id,
      goalId,
      goalName: goal.name,
      amount: amountFCFA,
      frequency,
      nextRun,
      isActive: true
    });
  };

  const toggleAutoDeposit = async (id: string, isActive: boolean) => {
    if (!user) return;
    await updateDoc(doc(firestore, 'users', user.uid, 'autoDeposits', id), { isActive });
  };

  const deleteAutoDeposit = async (id: string) => {
    if (!user) return;
    await deleteDoc(doc(firestore, 'users', user.uid, 'autoDeposits', id));
  };

  return { 
    goals: activeGoals, 
    archivedGoals: rawGoals.filter(g => g.isArchived),
    transactions,
    autoDeposits,
    challenges: rawChallenges,
    userStats,
    currency,
    setCurrency,
    addGoal,
    updateGoal,
    duplicateGoal,
    updateAmount, 
    transferAmount,
    startChallenge,
    addAutoDeposit,
    toggleAutoDeposit,
    deleteAutoDeposit,
    deleteGoal: (id: string) => user && deleteDoc(doc(firestore, 'users', user.uid, 'goals', id)),
    deleteTransaction: (id: string) => user && deleteDoc(doc(firestore, 'users', user.uid, 'transactions', id)),
    activeGoalsSaved,
    totalTarget, 
    isLoaded 
  };
}
