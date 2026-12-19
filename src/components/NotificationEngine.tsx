'use client';

import { useEffect, useRef } from 'react';
import { notificationManager } from '@/lib/notification-manager';
import { useSavingsGoals } from '@/lib/savings-store';
import { differenceInDays, isSameDay, format } from 'date-fns';

/**
 * NotificationEngine - Assistant intelligent D3 Elite.
 * Gère les rappels temporels, les rapports de patrimoine et les conseils financiers.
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
        notificationManager.send({
          title: 'Bonjour Elite ☕️',
          body: "Un petit pas aujourd'hui pour une liberté totale demain. Avez-vous alimenté vos projets ?",
          tag: 'daily-briefing'
        });
        localStorage.setItem('last-notif-daily', now.getTime().toString());
      }

      // 2. Rapport Hebdomadaire (Le lundi par exemple)
      const dayOfWeek = now.getDay(); // 1 = Lundi
      const lastWeekly = localStorage.getItem('last-notif-weekly');
      if (dayOfWeek === 1 && (!lastWeekly || !isSameDay(new Date(parseInt(lastWeekly)), now))) {
        notificationManager.send({
          title: 'Rapport de Patrimoine 📊',
          body: `Votre épargne totale s'élève à ${Math.round(activeGoalsSaved).toLocaleString()} ${currency}. Une excellente semaine s'annonce.`,
          tag: 'weekly-report'
        });
        localStorage.setItem('last-notif-weekly', now.getTime().toString());
      }

      // 3. Alertes d'échéances critiques
      goals.forEach(goal => {
        if (goal.targetDate && goal.currentAmount < goal.targetAmount) {
          const daysLeft = differenceInDays(new Date(goal.targetDate), now);
          if (daysLeft === 7 || daysLeft === 3 || daysLeft === 1) {
            notificationManager.send({
              title: `Échéance imminente ⏳`,
              body: `Plus que ${daysLeft} jour${daysLeft > 1 ? 's' : ''} pour finaliser votre projet "${goal.name}".`,
              tag: `deadline-${goal.id}`
            });
          }
        }
      });

      // 4. Financial Tip Aléatoire (Optionnel)
      if (Math.random() > 0.8) { // 20% de chance au démarrage
        const tips = [
          "Diversifiez vos coffres pour mieux visualiser vos priorités.",
          "La régularité bat toujours l'intensité en épargne.",
          "Petit rappel : vos données sont chiffrées et sécurisées localement.",
          "Atteindre 10% d'un projet est souvent l'étape la plus dure. Continuez !"
        ];
        const randomTip = tips[Math.floor(Math.random() * tips.length)];
        notificationManager.notifyEvent('financial_tip', { message: randomTip });
      }

      hasInitialChecked.current = true;
    };

    // Petit délai pour ne pas surcharger le rendu initial
    const timer = setTimeout(runAssistantLogic, 3000);
    return () => clearTimeout(timer);
  }, [isLoaded, goals, activeGoalsSaved, currency]);

  return null;
}
