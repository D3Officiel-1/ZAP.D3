'use client';

import { useEffect, useRef } from 'react';
import { notificationManager } from '@/lib/notification-manager';
import { useSavingsGoals } from '@/lib/savings-store';
import { differenceInDays, isSameDay, startOfDay } from 'date-fns';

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
    /* stockage indisponible */
  }
}

/**
 * NotificationEngine — Cerveau des alertes automatiques.
 * Gère les rappels de discipline, les bilans hebdomadaires et les alertes d'échéances.
 */
export function NotificationEngine() {
  const { goals, transactions, isLoaded, activeGoalsSaved, currency } = useSavingsGoals();
  const hasInitialChecked = useRef(false);

  useEffect(() => {
    if (!isLoaded || hasInitialChecked.current) return;

    const runAssistantLogic = () => {
      if (!notificationManager.isEnabled()) return;

      const now = new Date();
      const todayStart = startOfDay(now).getTime();

      // 1. Rappel de discipline (si aucun versement aujourd'hui)
      const lastDaily = localStorage.getItem('last-notif-daily');
      const alreadyRemindedToday = lastDaily ? isSameDay(new Date(parseInt(lastDaily, 10)), now) : false;
      const hasUnfinishedGoal = goals.some((g) => g.currentAmount < g.targetAmount);
      const depositedToday = transactions.some(
        (t) => t.amount > 0 && t.type !== 'transfer' && t.timestamp >= todayStart
      );

      if (!alreadyRemindedToday && hasUnfinishedGoal && !depositedToday) {
        // On attend que l'utilisateur soit un peu plus tard dans sa journée pour le rappel quotidien (ex: après 10h)
        if (now.getHours() >= 10) {
          notificationManager.notifyEvent('reminder_daily');
          writeValue('last-notif-daily', now.getTime().toString());
        }
      }

      // 2. Bilan Hebdomadaire (le Lundi)
      const lastWeekly = localStorage.getItem('last-notif-weekly');
      const alreadyReportedToday = lastWeekly ? isSameDay(new Date(parseInt(lastWeekly, 10)), now) : false;
      if (now.getDay() === 1 && !alreadyReportedToday) {
        notificationManager.notifyEvent('reminder_weekly', { total: activeGoalsSaved, currency });
        writeValue('last-notif-weekly', now.getTime().toString());
      }

      // 3. Alertes d'échéances proches (7j, 3j, 1j)
      const notifiedDeadlines = readJSON<Record<string, number[]>>('notified-deadlines-v2', {});
      let alertedChanged = false;

      goals.forEach((goal) => {
        if (!goal.targetDate || goal.currentAmount >= goal.targetAmount) return;

        const daysLeft = differenceInDays(startOfDay(new Date(goal.targetDate)), startOfDay(now));
        if (!DEADLINE_ALERT_DAYS.includes(daysLeft)) return;

        const alreadyNotifiedLevels = notifiedDeadlines[goal.id] || [];
        if (alreadyNotifiedLevels.includes(daysLeft)) return;

        notificationManager.notifyEvent('deadline_warning', {
          goalId: goal.id,
          goalName: goal.name,
          daysLeft,
          remaining: Math.max(0, goal.targetAmount - goal.currentAmount),
          currency,
        });

        notifiedDeadlines[goal.id] = [...alreadyNotifiedLevels, daysLeft];
        alertedChanged = true;
      });

      if (alertedChanged) writeValue('notified-deadlines-v2', JSON.stringify(notifiedDeadlines));

      hasInitialChecked.current = true;
    };

    // Délai de 4s après le chargement pour ne pas perturber l'entrée du user
    const timer = setTimeout(runAssistantLogic, 4000);
    return () => clearTimeout(timer);
  }, [isLoaded, goals, transactions, activeGoalsSaved, currency]);

  return null;
}
