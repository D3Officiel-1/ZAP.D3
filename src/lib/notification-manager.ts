'use client';

/**
 * @fileOverview Gestionnaire de notifications D3 Elite.
 * Gère les permissions, l'envoi de notifications push locales et la sémantique prestigieuse.
 */

export type NotificationType = 
  | 'deposit_success' 
  | 'progress_milestone' 
  | 'goal_reached' 
  | 'reminder_daily' 
  | 'reminder_weekly' 
  | 'deadline_warning'
  | 'financial_tip'
  | 'streak_congrats';

interface NotificationOptions {
  title: string;
  body: string;
  tag?: string;
}

const STORAGE_KEYS = {
  enabled: 'app-notifications-enabled',
  notifiedMilestones: 'notified-milestones', // { goalId: [25, 50, 75, 100] }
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
   * Demande la permission d'envoyer des notifications avec un retour haptique visuel.
   */
  public async requestPermission(): Promise<boolean> {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    
    const permission = await Notification.requestPermission();
    const isGranted = permission === 'granted';
    localStorage.setItem(STORAGE_KEYS.enabled, String(isGranted));
    return isGranted;
  }

  /**
   * Vérifie si les notifications sont activées par l'utilisateur et le système.
   */
  public isEnabled(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(STORAGE_KEYS.enabled) === 'true' && Notification.permission === 'granted';
  }

  /**
   * Envoie une notification push locale avec un style iOS.
   */
  public send(options: NotificationOptions) {
    if (!this.isEnabled()) return;

    try {
      // Utilisation d'un tag pour éviter de spammer le centre de notifications
      const notif = new Notification(options.title, {
        body: options.body,
        tag: options.tag || 'd3-general',
        badge: '/icon-192.png', // Fallback icône
        icon: '/icon-512.png',
      });

      notif.onclick = () => {
        window.focus();
        notif.close();
      };
    } catch (e) {
      console.warn('Notifications non supportées sur ce navigateur/contexte.');
    }
  }

  /**
   * Gère les notifications basées sur les événements de l'utilisateur.
   */
  public notifyEvent(type: NotificationType, data: any) {
    switch (type) {
      case 'deposit_success':
        this.send({
          title: 'Patrimoine mis à jour 💎',
          body: `Versement de ${Math.round(data.amount).toLocaleString()} ${data.currency} confirmé dans "${data.goalName}".`,
          tag: 'finance-update'
        });
        break;

      case 'progress_milestone':
        this.send({
          title: 'Niveau Elite franchi ! 🚀',
          body: `Félicitations ! Vous avez atteint ${data.percent}% de votre objectif pour "${data.goalName}".`,
          tag: `progress-${data.goalId}`
        });
        break;

      case 'goal_reached':
        this.send({
          title: 'Objectif Atteint ! 🎉',
          body: `Incroyable ! Votre coffre "${data.goalName}" est désormais complet. Profitez de ce succès.`,
          tag: `complete-${data.goalId}`
        });
        break;
        
      case 'financial_tip':
        this.send({
          title: 'Conseil Elite 💡',
          body: data.message,
          tag: 'daily-tip'
        });
        break;
    }
  }

  /**
   * Vérifie les jalons de progression pour ne notifier qu'une seule fois par niveau.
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
