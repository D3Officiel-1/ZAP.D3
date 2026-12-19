'use client';

import { useEffect, useRef } from 'react';
import { notificationManager } from '@/lib/notification-manager';
import { useSavingsGoals } from '@/lib/savings-store';
import { differenceInDays, isSameDay } from 'date-fns';

const DEADLINE_ALERT_DAYS = [7, 3, 1];

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeValue(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* stockage indisponible : on ne bloque pas l'app */
  }
}

/**
 * NotificationEngine — rappels utiles, jamais bavards.
 * Rappel du jour (seulement si aucun versement), bilan du lundi et échéances proches.
 */
export function NotificationEngine() {
  const { goals, transactions, isLoaded, activeGoalsSaved, currency } = useSavingsGoals();
  const hasInitialChecked = useRef(false);

  useEffect(() => {
    if (!isLoaded || hasInitialChecked.current) return;

    const runAssistantLogic = () => {
      // Rien à faire (et rien à marquer comme « déjà fait ») tant que les notifications sont désactivées
      if (!notificationManager.isEnabled()) return;

      const now = new Date();

      // 1. Rappel du jour : uniquement s'il reste un objectif à alimenter et qu'aucun versement n'a eu lieu aujourd'hui
      const lastDaily = localStorage.getItem('last-notif-daily');
      const alreadyRemindedToday = lastDaily ? isSameDay(new Date(parseInt(lastDaily, 10)), now) : false;
      const hasOpenGoal = goals.some((g) => g.currentAmount < g.targetAmount);
      const depositedToday = transactions.some(
        (t) => t.amount > 0 && t.type !== 'transfer' && isSameDay(new Date(t.timestamp), now)
      );

      if (!alreadyRemindedToday && hasOpenGoal && !depositedToday) {
        notificationManager.notifyEvent('reminder_daily');
        writeValue('last-notif-daily', now.getTime().toString());
      }

      // 2. Bilan hebdomadaire (le lundi)
      const lastWeekly = localStorage.getItem('last-notif-weekly');
      const alreadyReportedToday = lastWeekly ? isSameDay(new Date(parseInt(lastWeekly, 10)), now) : false;
      if (now.getDay() === 1 && !alreadyReportedToday) {
        notificationManager.notifyEvent('reminder_weekly', { total: activeGoalsSaved, currency });
        writeValue('last-notif-weekly', now.getTime().toString());
      }

      // 3. Échéances proches : une seule alerte par coffre et par palier (7 j, 3 j, 1 j)
      const alerted = readJSON<Record<string, boolean>>('notified-deadlines', {});
      let alertedChanged = false;

      goals.forEach((goal) => {
        if (!goal.targetDate || goal.currentAmount >= goal.targetAmount) return;

        const daysLeft = differenceInDays(new Date(goal.targetDate), now);
        if (!DEADLINE_ALERT_DAYS.includes(daysLeft)) return;

        const key = `${goal.id}:${daysLeft}`;
        if (alerted[key]) return;

        notificationManager.notifyEvent('deadline_warning', {
          goalId: goal.id,
          goalName: goal.name,
          daysLeft,
          remaining: Math.max(0, goal.targetAmount - goal.currentAmount),
          currency,
        });
        alerted[key] = true;
        alertedChanged = true;
      });

      if (alertedChanged) writeValue('notified-deadlines', JSON.stringify(alerted));

      hasInitialChecked.current = true;
    };

    // Petit délai pour ne pas alourdir le rendu initial
    const timer = setTimeout(runAssistantLogic, 3000);
    return () => clearTimeout(timer);
  }, [isLoaded, goals, transactions, activeGoalsSaved, currency]);

  return null;
}
