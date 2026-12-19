'use client';

import { useEffect, useRef } from 'react';
import { notificationManager } from '@/lib/notification-manager';
import { useSavingsGoals } from '@/lib/savings-store';
import { differenceInDays, isSameDay } from 'date-fns';

/**
 * NotificationEngine - Assistant intelligent D3 Épargne.
 * Analyse les données en arrière-plan pour déclencher des rappels sobres.
 */
export function NotificationEngine() {
  const { goals, isLoaded, activeGoalsSaved, currency } = useSavingsGoals();
  const hasInitialChecked = useRef(false);

  useEffect(() => {
    if (!isLoaded || hasInitialChecked.current) return;

    const runAssistantLogic = () => {
      const now = new Date();
      
      // 1. Briefing Quotidien / Rappel
      const lastDaily = localStorage.getItem('last-notif-daily');
      if (!lastDaily || !isSameDay(new Date(parseInt(lastDaily)), now)) {
        notificationManager.notifyEvent('reminder_daily');
        localStorage.setItem('last-notif-daily', now.getTime().toString());
      }

      // 2. Rapport Hebdomadaire (Le lundi)
      const dayOfWeek = now.getDay(); // 1 = Lundi
      const lastWeekly = localStorage.getItem('last-notif-weekly');
      if (dayOfWeek === 1 && (!lastWeekly || !isSameDay(new Date(parseInt(lastWeekly)), now))) {
        notificationManager.notifyEvent('reminder_weekly', { 
          total: activeGoalsSaved, 
          currency 
        });
        localStorage.setItem('last-notif-weekly', now.getTime().toString());
      }

      // 3. Alertes d'échéances critiques
      goals.forEach(goal => {
        if (goal.targetDate && goal.currentAmount < goal.targetAmount) {
          const daysLeft = differenceInDays(new Date(goal.targetDate), now);
          // Notifier à J-7, J-3 et J-1
          if ([7, 3, 1].includes(daysLeft)) {
            notificationManager.notifyEvent('deadline_warning', {
              goalId: goal.id,
              goalName: goal.name,
              daysLeft,
              remaining: goal.targetAmount - goal.currentAmount,
              currency
            });
          }
        }
      });

      hasInitialChecked.current = true;
    };

    // Petit délai pour ne pas ralentir le chargement initial de l'interface
    const timer = setTimeout(runAssistantLogic, 3000);
    return () => clearTimeout(timer);
  }, [isLoaded, goals, activeGoalsSaved, currency]);

  return null;
}
