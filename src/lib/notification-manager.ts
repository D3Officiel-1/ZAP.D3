'use client';

/**
 * @fileOverview Gestionnaire de notifications locales pour D3 ÉPARGNE.
 * Gère les permissions, l'envoi de notifications push locales et la logique de programmation.
 */

export type NotificationType = 
  | 'deposit_success' 
  | 'progress_milestone' 
  | 'goal_reached' 
  | 'reminder_daily' 
  | 'reminder_weekly' 
  | 'reminder_monthly' 
  | 'deadline_warning'
  | 'financial_report';

interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
}

const STORAGE_KEYS = {
  enabled: 'app-notifications-enabled',
  lastDaily: 'last-notif-daily',
  lastWeekly: 'last-notif-weekly',
  lastMonthly: 'last-notif-monthly',
  notifiedMilestones: 'notified-milestones', // Format: { goalId: [25, 50, 75, 100] }
};

class NotificationManager {
  private static instance: NotificationManager;

  private constructor() {}

  public static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  /**
   * Demande la permission d'envoyer des notifications.
   */
  public async requestPermission(): Promise<boolean> {
    if (!('Notification' in window)) return false;
    const permission = await Notification.requestPermission();
    const isGranted = permission === 'granted';
    localStorage.setItem(STORAGE_KEYS.enabled, String(isGranted));
    return isGranted;
  }

  /**
   * Vérifie si les notifications sont activées par l'utilisateur.
   */
  public isEnabled(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(STORAGE_KEYS.enabled) === 'true' && Notification.permission === 'granted';
  }

  /**
   * Envoie une notification push locale.
   */
  public send(options: NotificationOptions) {
    if (!this.isEnabled()) return;

    try {
      const notif = new Notification(options.title, {
        body: options.body,
        icon: '/logo.svg',
        tag: options.tag,
        badge: '/logo.svg',
      });

      notif.onclick = () => {
        window.focus();
        notif.close();
      };
    } catch (e) {
      console.error('Erreur lors de l\'envoi de la notification:', e);
    }
  }

  /**
   * Gère les notifications basées sur les événements (Dépôt, Progression).
   */
  public notifyEvent(type: NotificationType, data: any) {
    switch (type) {
      case 'deposit_success':
        this.send({
          title: 'Dépôt réussi ! 💎',
          body: `Vous avez versé ${data.amount.toLocaleString()} ${data.currency} dans "${data.goalName}".`,
          tag: 'finance-update'
        });
        break;

      case 'progress_milestone':
        this.send({
          title: `Étape franchie ! 🚀`,
          body: `Félicitations ! Vous avez atteint ${data.percent}% de votre objectif pour "${data.goalName}".`,
          tag: `progress-${data.goalId}`
        });
        break;

      case 'goal_reached':
        this.send({
          title: `Objectif Atteint ! 🎉`,
          body: `Incroyable ! Votre coffre "${data.goalName}" est désormais plein.`,
          tag: `complete-${data.goalId}`
        });
        break;
    }
  }

  /**
   * Vérifie les jalons de progression pour ne notifier qu'une seule fois.
   */
  public checkAndNotifyProgress(goalId: string, goalName: string, current: number, target: number) {
    if (target <= 0) return;
    const progress = (current / target) * 100;
    const milestones = [25, 50, 75, 100];
    
    let saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.notifiedMilestones) || '{}');
    if (!saved[goalId]) saved[goalId] = [];

    for (const m of milestones) {
      if (progress >= m && !saved[goalId].includes(m)) {
        if (m === 100) {
          this.notifyEvent('goal_reached', { goalId, goalName });
        } else {
          this.notifyEvent('progress_milestone', { goalId, goalName, percent: m });
        }
        saved[goalId].push(m);
      }
    }

    localStorage.setItem(STORAGE_KEYS.notifiedMilestones, JSON.stringify(saved));
  }
}

export const notificationManager = NotificationManager.getInstance();
