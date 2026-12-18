'use client';

import { useEffect } from 'react';
import { notificationManager } from '@/lib/notification-manager';
import { useSavingsGoals } from '@/lib/savings-store';
import { differenceInDays, isSameDay, isSameWeek, isSameMonth } from 'date-fns';

/**
 * NotificationEngine - Composant silencieux qui gère la logique temporelle des notifications.
 * Vérifie les rappels quotidiens, hebdomadaires et les échéances.
 */
export function NotificationEngine() {
  const { goals, isLoaded, activeGoalsSaved, currency } = useSavingsGoals();

  useEffect(() => {
    if (!isLoaded) return;

    const checkReminders = () => {
      const now = new Date();
      
      // 1. Rappel Quotidien
      const lastDaily = localStorage.getItem('last-notif-daily');
      if (!lastDaily || !isSameDay(new Date(parseInt(lastDaily)), now)) {
        notificationManager.send({
          title: 'D3 ÉPARGNE • Rappel',
          body: "Avez-vous pensé à mettre un peu de côté aujourd'hui ? Chaque petit pas compte.",
          tag: 'daily-reminder'
        });
        localStorage.setItem('last-notif-daily', now.getTime().toString());
      }

      // 2. Rapport Hebdomadaire (Le Lundi ou tous les 7 jours)
      const lastWeekly = localStorage.getItem('last-notif-weekly');
      if (!lastWeekly || !isSameWeek(new Date(parseInt(lastWeekly)), now)) {
        notificationManager.send({
          title: 'Rapport Hebdomadaire 📊',
          body: `Votre épargne totale s'élève à ${Math.round(activeGoalsSaved).toLocaleString()} ${currency}. Continuez ainsi !`,
          tag: 'weekly-report'
        });
        localStorage.setItem('last-notif-weekly', now.getTime().toString());
      }

      // 3. Alertes d'échéances
      goals.forEach(goal => {
        if (goal.targetDate) {
          const daysLeft = differenceInDays(new Date(goal.targetDate), now);
          if (daysLeft === 7 || daysLeft === 3 || daysLeft === 1) {
            notificationManager.send({
              title: `Échéance proche ! ⏳`,
              body: `Votre projet "${goal.name}" arrive à terme dans ${daysLeft} jours.`,
              tag: `deadline-${goal.id}-${daysLeft}`
            });
          }
        }
      });
    };

    // Vérifier au montage
    const timer = setTimeout(checkReminders, 5000); // Délai pour ne pas spammer au chargement

    return () => clearTimeout(timer);
  }, [isLoaded, goals, activeGoalsSaved, currency]);

  return null;
}
