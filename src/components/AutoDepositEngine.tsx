
'use client';

import { useEffect, useRef } from 'react';
import { useSavingsGoals } from '@/lib/savings-store';
import { doc, updateDoc, collection } from 'firebase/firestore';
import { firestore } from '@/firebase/config';
import { useUser } from '@/firebase/auth/use-user';
import { addDays, addWeeks, addMonths, isAfter } from 'date-fns';
import { notificationManager } from '@/lib/notification-manager';

/**
 * AutoDepositEngine - Le cerveau des virements automatiques.
 * S'occupe de vérifier les échéances et d'exécuter les dépôts programmés.
 */
export function AutoDepositEngine() {
  const { autoDeposits, updateAmount, isLoaded, currency } = useSavingsGoals();
  const { user } = useUser();
  const isChecking = useRef(false);

  useEffect(() => {
    if (!isLoaded || !user || isChecking.current) return;

    const checkAndExecute = async () => {
      isChecking.current = true;
      const now = Date.now();

      for (const ad of autoDeposits) {
        // On n'exécute que si c'est actif et que la date prochaine est passée
        if (ad.isActive && now >= ad.nextRun) {
          try {
            // 1. Exécuter le dépôt (montant déjà désajusté par le store, on repasse par updateAmount)
            await updateAmount(ad.goalId, ad.amount, undefined, 'auto');

            // 2. Calculer la prochaine échéance
            let nextRun = ad.nextRun;
            const nextDate = new Date(nextRun);
            
            if (ad.frequency === 'daily') nextRun = addDays(nextDate, 1).getTime();
            else if (ad.frequency === 'weekly') nextRun = addWeeks(nextDate, 1).getTime();
            else if (ad.frequency === 'monthly') nextRun = addMonths(nextDate, 1).getTime();

            // S'assurer que le nextRun est bien dans le futur (au cas où l'app est restée fermée longtemps)
            while (nextRun <= now) {
                const d = new Date(nextRun);
                if (ad.frequency === 'daily') nextRun = addDays(d, 1).getTime();
                else if (ad.frequency === 'weekly') nextRun = addWeeks(d, 1).getTime();
                else if (ad.frequency === 'monthly') nextRun = addMonths(d, 1).getTime();
            }

            // 3. Mettre à jour la programmation dans Firestore
            const autoRef = doc(firestore, 'users', user.uid, 'autoDeposits', ad.id);
            await updateDoc(autoRef, {
              lastRun: now,
              nextRun: nextRun
            });

            // 4. Notifier l'utilisateur de l'épargne automatique
            notificationManager.send({
              title: 'Épargne automatique',
              body: `${Math.round(ad.amount).toLocaleString('fr-FR')} ${currency} versés automatiquement dans « ${ad.goalName} ».`,
              tag: `auto-deposit-${ad.id}`,
              url: `/goal/${ad.goalId}`
            });

          } catch (error) {
            console.error("Erreur exécution virement auto:", error);
          }
        }
      }
      isChecking.current = false;
    };

    const timer = setTimeout(checkAndExecute, 5000); // Délai de 5s au démarrage
    return () => clearTimeout(timer);
  }, [isLoaded, autoDeposits, user, updateAmount, currency]);

  return null;
}
