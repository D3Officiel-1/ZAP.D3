'use client';

import { useEffect, useRef } from 'react';
import { useSavingsGoals } from '@/lib/savings-store';
import { doc, updateDoc } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { addDays, addWeeks, addMonths } from 'date-fns';
import { notificationManager } from '@/lib/notification-manager';

const FIRST_CHECK_DELAY = 5000; // 5 s après le démarrage
const CHECK_INTERVAL = 60_000; // puis toutes les minutes tant que l'app est ouverte

type Frequency = 'daily' | 'weekly' | 'monthly';

const advance = (from: number, frequency: Frequency) => {
  const d = new Date(from);
  if (frequency === 'daily') return addDays(d, 1).getTime();
  if (frequency === 'weekly') return addWeeks(d, 1).getTime();
  return addMonths(d, 1).getTime();
};

/** Prochaine échéance strictement dans le futur (l'app a pu rester fermée longtemps). */
const nextFuture = (from: number, frequency: Frequency, now: number) => {
  let next = advance(from, frequency);
  while (next <= now) next = advance(next, frequency);
  return next;
};

/**
 * AutoDepositEngine — exécute les versements programmés arrivés à échéance.
 *
 * Corrections par rapport à la version précédente :
 * - les données récentes sont lues via une référence : le minuteur n'est plus
 *   relancé à chaque rendu (updateAmount change d'identité à chaque rendu du store) ;
 * - l'échéance est « réservée » AVANT le versement, ce qui évite un double versement
 *   si l'écriture de la nouvelle date échouait ou si deux onglets sont ouverts ;
 * - un programme dont le coffre n'existe plus, est archivé ou atteint est mis en pause
 *   au lieu de boucler en silence ;
 * - la vérification se répète toute les minutes.
 */
export function AutoDepositEngine() {
  const { goals, autoDeposits, updateAmount, isLoaded, currency } = useSavingsGoals();
  const { user } = useUser();

  const running = useRef(false);
  const latest = useRef({ goals, autoDeposits, updateAmount, currency });
  latest.current = { goals, autoDeposits, updateAmount, currency };

  const uid = user?.uid;

  useEffect(() => {
    if (!isLoaded || !uid) return;

    const checkAndExecute = async () => {
      if (running.current) return;
      running.current = true;

      try {
        const { goals, autoDeposits, updateAmount, currency } = latest.current;
        const now = Date.now();

        for (const ad of autoDeposits) {
          if (!ad.isActive || now < ad.nextRun) continue;

          const autoRef = doc(firestore, 'users', uid, 'autoDeposits', ad.id);
          const goal = goals.find((g) => g.id === ad.goalId);

          // Coffre supprimé, archivé ou déjà atteint : on met le programme en pause
          if (!goal || (goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount)) {
            await updateDoc(autoRef, { isActive: false }).catch(() => {});
            continue;
          }

          try {
            // 1. Réserver l'échéance d'abord
            await updateDoc(autoRef, { lastRun: now, nextRun: nextFuture(ad.nextRun, ad.frequency, now) });

            // 2. Exécuter le versement
            const txId = await updateAmount(ad.goalId, ad.amount, undefined, 'auto');
            if (!txId) throw new Error('Versement non enregistré');

            // 3. Prévenir l'utilisateur
            notificationManager.send({
              title: 'Épargne automatique',
              body: `${Math.round(ad.amount).toLocaleString('fr-FR')} ${currency} versés automatiquement dans « ${ad.goalName} ».`,
              tag: `auto-deposit-${ad.id}`,
              url: `/goal/${ad.goalId}`,
            });
          } catch (error) {
            console.error('Erreur exécution virement auto:', error);
            // Le versement a échoué : on rétablit l'ancienne échéance pour une nouvelle tentative
            await updateDoc(autoRef, { nextRun: ad.nextRun }).catch(() => {});
          }
        }
      } finally {
        running.current = false;
      }
    };

    const first = setTimeout(checkAndExecute, FIRST_CHECK_DELAY);
    const interval = setInterval(checkAndExecute, CHECK_INTERVAL);
    return () => {
      clearTimeout(first);
      clearInterval(interval);
    };
  }, [isLoaded, uid]);

  return null;
}