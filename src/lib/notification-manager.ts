'use client';

/**
 * @fileOverview Gestionnaire de notifications D3 Épargne.
 * Permissions, affichage des notifications locales et textes sobres, à l'iOS.
 * Intégration de l'App Badge API pour l'icône de l'écran d'accueil.
 */

export type NotificationType =
  | 'deposit_success'
  | 'withdraw_success'
  | 'transfer_success'
  | 'progress_milestone'
  | 'goal_reached'
  | 'reminder_daily'
  | 'reminder_weekly'
  | 'deadline_warning'
  | 'financial_tip'
  | 'streak_congrats';

interface NotifyPayload {
  title: string;
  body: string;
  tag?: string;
  url?: string;
}

const STORAGE_KEYS = {
  enabled: 'app-notifications-enabled',
  notifiedMilestones: 'notified-milestones',
  privacyMode: 'app-privacy-mode',
};

const MILESTONES = [25, 50, 75, 100];
const ICON = '/logo.svg';
const BADGE = '/logo.svg';

const hasNotificationApi = () => typeof window !== 'undefined' && 'Notification' in window;
const hasBadgeApi = () => typeof navigator !== 'undefined' && 'setAppBadge' in navigator;

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const quote = (name: string) => `«\u00A0${name}\u00A0»`;

class NotificationManager {
  private static instance: NotificationManager;

  private constructor() {}

  public static getInstance(): NotificationManager {
    if (!NotificationManager.instance) {
      NotificationManager.instance = new NotificationManager();
    }
    return NotificationManager.instance;
  }

  public async requestPermission(): Promise<boolean> {
    if (!hasNotificationApi()) return false;

    try {
      const permission = await Notification.requestPermission();
      const isGranted = permission === 'granted';
      localStorage.setItem(STORAGE_KEYS.enabled, String(isGranted));
      return isGranted;
    } catch {
      return false;
    }
  }

  public isEnabled(): boolean {
    if (!hasNotificationApi()) return false;
    try {
      return localStorage.getItem(STORAGE_KEYS.enabled) === 'true' && Notification.permission === 'granted';
    } catch {
      return false;
    }
  }

  public updateAppBadge(count?: number): void {
    if (!hasBadgeApi()) return;
    try {
      if (count === undefined || count <= 0) {
        (navigator as any).clearAppBadge();
      } else {
        (navigator as any).setAppBadge(count);
      }
    } catch (e) {
      console.warn('Badge API error:', e);
    }
  }

  public formatAmount(amount: number, currency: string): string {
    let privacy = false;
    try {
      privacy = localStorage.getItem(STORAGE_KEYS.privacyMode) === 'true';
    } catch { /* ignored */ }
    return privacy ? `•••• ${currency}` : `${Math.round(amount).toLocaleString('fr-FR')} ${currency}`;
  }

  public send(options: NotifyPayload): void {
    void this.show(options);
  }

  private async show({ title, body, tag = 'd3-general', url }: NotifyPayload): Promise<void> {
    if (!this.isEnabled()) return;

    const displayOptions = {
      body,
      tag,
      icon: ICON,
      badge: BADGE,
      lang: 'fr',
      data: { url },
    };

    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          await registration.showNotification(title, displayOptions);
          return;
        }
      }
    } catch { /* fallback */ }

    try {
      const notif = new Notification(title, displayOptions);
      notif.onclick = () => {
        window.focus();
        if (url) window.location.assign(url);
        notif.close();
      };
    } catch {
      console.warn('Notifications not supported in this context.');
    }
  }

  public notifyEvent(type: NotificationType, data: Record<string, any> = {}): void {
    switch (type) {
      case 'deposit_success':
        this.send({
          title: 'Versement confirmé',
          body: `${this.formatAmount(data.amount, data.currency)} ajoutés à ${quote(data.goalName)}.`,
          tag: data.goalId ? `deposit-${data.goalId}` : 'finance-update',
          url: data.goalId ? `/goal/${data.goalId}` : undefined,
        });
        break;

      case 'withdraw_success':
        this.send({
          title: 'Retrait effectué',
          body: `${this.formatAmount(Math.abs(data.amount), data.currency)} retirés de ${quote(data.goalName)}.`,
          tag: data.goalId ? `withdraw-${data.goalId}` : 'finance-update',
          url: data.goalId ? `/goal/${data.goalId}` : undefined,
        });
        break;

      case 'transfer_success':
        this.send({
          title: 'Transfert réussi',
          body: `${this.formatAmount(data.amount, data.currency)} envoyés de ${quote(data.sourceGoalName)} vers ${quote(data.destGoalName)}.`,
          tag: `transfer-${data.sourceId}`,
          url: '/home',
        });
        break;

      case 'progress_milestone':
        this.send({
          title: `${data.percent} % atteint`,
          body: `${quote(data.goalName)} avance bien.`,
          tag: `progress-${data.goalId}`,
          url: `/goal/${data.goalId}`,
        });
        break;

      case 'goal_reached':
        this.send({
          title: 'Objectif atteint',
          body: `${quote(data.goalName)} est complet.`,
          tag: `complete-${data.goalId}`,
          url: `/goal/${data.goalId}`,
        });
        break;

      case 'reminder_daily':
        this.send({
          title: 'Rappel du jour',
          body: 'Aucun versement aujourd’hui. Un petit pas suffit.',
          tag: 'daily-briefing',
          url: '/deposit',
        });
        break;

      case 'reminder_weekly':
        this.send({
          title: 'Votre semaine',
          body: `Épargne totale : ${this.formatAmount(data.total, data.currency)}.`,
          tag: 'weekly-report',
          url: '/home',
        });
        break;

      case 'deadline_warning':
        this.send({
          title: data.daysLeft === 1 ? 'Échéance demain' : `Échéance dans ${data.daysLeft} jours`,
          body: `${quote(data.goalName)} : il reste ${this.formatAmount(data.remaining, data.currency)} à épargner.`,
          tag: `deadline-${data.goalId}`,
          url: `/goal/${data.goalId}`,
        });
        break;

      case 'streak_congrats':
        this.send({
          title: `${data.days} jours de suite`,
          body: 'Votre régularité paie. Continuez ainsi.',
          tag: 'streak',
        });
        break;

      case 'financial_tip':
        this.send({
          title: 'Conseil',
          body: String(data.message ?? ''),
          tag: 'daily-tip',
        });
        break;
    }
  }

  public checkAndNotifyProgress(goalId: string, goalName: string, current: number, target: number): void {
    if (target <= 0) return;
    const progress = (current / target) * 100;

    const saved = readJSON<Record<string, number[]>>(STORAGE_KEYS.notifiedMilestones, {});
    const alreadyDone = saved[goalId] ?? [];

    const crossed = MILESTONES.filter((m) => progress >= m);
    const fresh = crossed.filter((m) => !alreadyDone.includes(m));
    if (fresh.length === 0) return;

    const highest = Math.max(...fresh);
    if (highest === 100) {
      this.notifyEvent('goal_reached', { goalId, goalName });
    } else {
      this.notifyEvent('progress_milestone', { goalId, goalName, percent: highest });
    }

    saved[goalId] = Array.from(new Set([...alreadyDone, ...crossed]));
    try {
      localStorage.setItem(STORAGE_KEYS.notifiedMilestones, JSON.stringify(saved));
    } catch { /* full storage */ }
  }
}

export const notificationManager = NotificationManager.getInstance();
