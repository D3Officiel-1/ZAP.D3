'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Bell,
  EyeOff,
  CreditCard,
  Clock,
  FileText,
  PieChart,
  Database,
  Flame,
  Calendar,
  Trophy,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { auth } from '@/firebase/config';
import { signOut } from 'firebase/auth';
import { useSavingsGoals } from '@/lib/savings-store';
import { NavigationDock } from '@/components/NavigationDock';
import { notificationManager } from '@/lib/notification-manager';
import { useToast } from '@/hooks/use-toast';
import {
  IOS_FONT,
  GREEN,
  haptic,
  IOSSwitch,
  SettingsRow,
  ActionSheet,
  Group,
  NavBar,
  LargeTitle,
  useScrolled,
} from '@/components/ios-ui';

/* =========================================================
   PROFIL — iOS 27
   ========================================================= */

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

const BADGE_LABELS: Record<string, string> = {
  week_streak: 'Série de 7 jours',
};

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const scrolled = useScrolled(40);
  const { isLoaded, activeGoalsSaved, currency, userStats } = useSavingsGoals();

  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [notifsEnabled, setNotifsEnabled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
    setNotifsEnabled(notificationManager.isEnabled());
  }, []);

  const togglePrivacy = (checked: boolean) => {
    setIsPrivacyActive(checked);
    localStorage.setItem('app-privacy-mode', String(checked));
  };

  const handleToggleNotifs = async (checked: boolean) => {
    if (checked) {
      const granted = await notificationManager.requestPermission();
      setNotifsEnabled(granted);
      if (!granted) {
        toast({
          variant: 'destructive',
          title: 'Permission refusée',
          description: 'Activez les notifications dans les réglages système.',
        });
      } else {
        toast({ title: 'Notifications activées' });
      }
    } else {
      localStorage.setItem('app-notifications-enabled', 'false');
      setNotifsEnabled(false);
      toast({ title: 'Notifications désactivées' });
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut(auth);
      router.replace('/welcome');
    } catch {
      setIsSigningOut(false);
      setSheetOpen(false);
      toast({ variant: 'destructive', title: 'Déconnexion impossible' });
    }
  };

  const initial = useMemo(() => user?.displayName?.charAt(0).toUpperCase() || 'E', [user]);
  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  /* Niveau : niveau = floor(sqrt(xp / 100)) + 1  →  seuil du niveau N = (N - 1)² × 100 */
  const levelProgress = useMemo(() => {
    const { level, xp } = userStats;
    const floor = Math.pow(level - 1, 2) * 100;
    const ceil = Math.pow(level, 2) * 100;
    return {
      pct: Math.max(0, Math.min(100, ((xp - floor) / Math.max(1, ceil - floor)) * 100)),
      toNext: Math.max(0, ceil - xp),
    };
  }, [userStats]);

  if (!isLoaded) return null;

  return (
    <div
      className="pb-tabbar relative min-h-[100dvh] w-full bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Profil" scrolled={scrolled} />

      <main className="stagger mx-auto w-full max-w-[640px] space-y-7 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle>Profil</LargeTitle>

        {/* ---------- IDENTITÉ ---------- */}
        <section className="flex flex-col items-center">
          <div className="relative">
            <div
              className="flex h-[92px] w-[92px] items-center justify-center rounded-full text-[38px] font-semibold text-white"
              style={{ background: 'linear-gradient(160deg, #2C9BFF 0%, #0A6FE0 100%)' }}
            >
              {initial}
            </div>
            <span
              className="absolute -bottom-0.5 -right-0.5 flex h-[28px] w-[28px] items-center justify-center rounded-full border-[3px] border-background"
              style={{ backgroundColor: GREEN }}
            >
              <ShieldCheck size={13} strokeWidth={2.6} className="text-white" />
            </span>
          </div>

          <h2 className="mt-4 text-[24px] font-bold tracking-[-0.02em]">
            {user?.displayName || 'Membre Elite'}
          </h2>
          {user?.email && <p className="text-[15px] text-muted-foreground">{user.email}</p>}

          <p className="mt-3 rounded-full bg-card px-3.5 py-1.5 text-[13px] font-medium tabular-nums shadow-apple">
            {mask(fmt(activeGoalsSaved))} {currency} épargnés
          </p>
        </section>

        {/* ---------- NIVEAU ---------- */}
        <section className="card-apple space-y-4 p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] bg-primary text-white">
                <Trophy size={18} strokeWidth={2.2} />
              </span>
              <div>
                <p className="text-[17px] font-semibold leading-tight tracking-[-0.01em]">
                  Niveau {userStats.level}
                </p>
                <p className="text-[13px] text-muted-foreground tabular-nums">
                  {fmt(userStats.xp)} XP
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[#FF9500]">
              <Flame size={18} fill="currentColor" />
              <span className="text-[17px] font-semibold tabular-nums">{userStats.streak} j</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--fill)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${levelProgress.pct}%` }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-primary"
              />
            </div>
            <p className="text-[12px] text-muted-foreground">
              Encore {fmt(levelProgress.toNext)} XP pour le niveau {userStats.level + 1}
            </p>
          </div>

          {userStats.badges.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {userStats.badges.map((b) => (
                <span
                  key={b}
                  className="rounded-full bg-accent/30 px-2.5 py-1 text-[12px] font-medium"
                >
                  {BADGE_LABELS[b] ?? b}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* ---------- RÉGLAGES ---------- */}
        <Group title="Progression">
          <SettingsRow icon={Trophy} iconBg="#FF9500" label="Défis d'épargne" onClick={() => router.push('/challenges')} />
          <SettingsRow icon={Calendar} iconBg="#FF3B30" label="Calendrier financier" onClick={() => router.push('/calendar')} isLast />
        </Group>

        <Group title="Documents & rapports">
          <SettingsRow icon={FileText} iconBg="#FF2D55" label="Rapports financiers" onClick={() => router.push('/reports')} />
          <SettingsRow icon={PieChart} iconBg="#AF52DE" label="Statistiques détaillées" onClick={() => router.push('/stats')} />
          <SettingsRow icon={Database} iconBg="#5856D6" label="Gestion des données" onClick={() => router.push('/settings/data-management')} isLast />
        </Group>

        <Group title="Épargne">
          <SettingsRow icon={Clock} iconBg="#5AC8FA" label="Versements programmés" onClick={() => router.push('/settings/auto-deposits')} />
          <SettingsRow
            icon={EyeOff}
            iconBg="#5856D6"
            label="Mode discret"
            right={<IOSSwitch checked={isPrivacyActive} onChange={togglePrivacy} label="Mode discret" />}
          />
          <SettingsRow
            icon={Bell}
            iconBg="#FF9500"
            label="Notifications"
            right={<IOSSwitch checked={notifsEnabled} onChange={handleToggleNotifs} label="Notifications" />}
          />
          <SettingsRow icon={CreditCard} iconBg={GREEN} label="Devise" value={currency} onClick={() => router.push('/settings/system-preferences')} isLast />
        </Group>

        <section className="card-apple">
          <button
            type="button"
            onClick={() => {
              haptic('light');
              setSheetOpen(true);
            }}
            className="row-press flex w-full items-center justify-center py-3.5 text-[17px] font-medium text-destructive"
          >
            Se déconnecter
          </button>
        </section>

        <footer className="pb-6 pt-2 text-center">
          <p className="text-[12px] tracking-wide text-muted-foreground/70">D3 Épargne · Version 4.2.0</p>
        </footer>
      </main>

      <ActionSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        message="Voulez-vous vraiment vous déconnecter ?"
        confirmLabel="Se déconnecter"
        busy={isSigningOut}
        onConfirm={handleSignOut}
      />

      <NavigationDock />
    </div>
  );
}