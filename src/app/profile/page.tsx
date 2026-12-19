'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Bell, LogOut, ChevronRight, EyeOff, Settings as SettingsIcon, CreditCard } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { auth } from '@/firebase/config';
import { signOut } from 'firebase/auth';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';
import { notificationManager } from '@/lib/notification-manager';
import { useToast } from '@/hooks/use-toast';

const SF_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const SECONDARY = '#8E8E93';
const RED = '#FF3B30';
const GREEN = '#34C759';

const CARD = 'overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { isLoaded, activeGoalsSaved, currency } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [notifsEnabled, setNotifsEnabled] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
    setNotifsEnabled(notificationManager.isEnabled());
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
      }
    } else {
      localStorage.setItem('app-notifications-enabled', 'false');
      setNotifsEnabled(false);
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
      toast({
        variant: 'destructive',
        title: 'Déconnexion impossible',
        description: 'Vérifiez votre connexion et réessayez.',
      });
    }
  };

  const initial = useMemo(() => user?.displayName?.charAt(0).toUpperCase() || 'E', [user]);
  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  if (!isLoaded) return null;

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: SF_FONT }}
    >
      {/* ---------- BARRE DE NAVIGATION (titre compact au défilement) ---------- */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 pt-safe transition-[background-color,box-shadow] duration-300',
          scrolled
            ? 'bg-[#F2F2F7]/70 shadow-[0_0.5px_0_rgba(0,0,0,0.12)] backdrop-blur-2xl backdrop-saturate-[180%]'
            : 'bg-transparent'
        )}
      >
        <div className="relative flex h-11 items-center justify-center px-4">
          <AnimatePresence>
            {scrolled && (
              <motion.h1
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className="text-[17px] font-semibold tracking-[-0.01em]"
              >
                Profil
              </motion.h1>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        {/* ---------- GRAND TITRE ---------- */}
        <h1 className="pt-1 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Profil</h1>

        {/* ---------- IDENTITÉ ---------- */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 flex flex-col items-center"
        >
          <div className="relative">
            <div
              className="flex h-[96px] w-[96px] items-center justify-center rounded-full text-[40px] font-semibold text-white shadow-[0_14px_28px_-10px_rgba(10,95,214,0.6),inset_0_1px_0_rgba(255,255,255,0.35)]"
              style={{ background: 'linear-gradient(150deg, #5AC8FA 0%, #168FFF 50%, #0A5FD6 100%)' }}
            >
              {initial}
            </div>
            <div
              className="absolute -bottom-0.5 -right-0.5 flex h-[30px] w-[30px] items-center justify-center rounded-full border-[3px] border-[#F2F2F7]"
              style={{ backgroundColor: GREEN }}
            >
              <ShieldCheck size={14} strokeWidth={2.6} className="text-white" />
            </div>
          </div>

          <h2 className="mt-4 text-[24px] font-bold tracking-[-0.02em]">{user?.displayName || 'Membre Elite'}</h2>
          {user?.email && (
            <p className="text-[15px]" style={{ color: SECONDARY }}>
              {user.email}
            </p>
          )}

          <div className="mt-4 flex items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[13px] font-medium text-primary">
              Statut Elite
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-[13px] font-medium tabular-nums shadow-[0_0_0_0.5px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.03)]">
              {mask(fmt(activeGoalsSaved))} {currency}
            </span>
          </div>
        </motion.section>

        {/* ---------- RÉGLAGES ---------- */}
        <div className="mt-9 space-y-7">
          {/* Groupe : Préférences */}
          <section>
            <GroupTitle>Préférences</GroupTitle>
            <div className={CARD}>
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
              <SettingsRow
                icon={CreditCard}
                iconBg={GREEN}
                label="Devise"
                value={currency}
                onClick={() => router.push('/settings')}
                isLast
              />
            </div>
            <GroupFooter>Le mode discret masque tous les montants dans l’application.</GroupFooter>
          </section>

          {/* Groupe : Système */}
          <section>
            <GroupTitle>Sécurité et système</GroupTitle>
            <div className={CARD}>
              <SettingsRow
                icon={ShieldCheck}
                iconBg="#168FFF"
                label="Confidentialité et données"
                onClick={() => router.push('/settings')}
              />
              <SettingsRow
                icon={SettingsIcon}
                iconBg="#8E8E93"
                label="Préférences système"
                onClick={() => router.push('/settings')}
                isLast
              />
            </div>
          </section>

          {/* Groupe : Action */}
          <section>
            <div className={CARD}>
              <button
                onClick={() => setSheetOpen(true)}
                className="flex w-full items-center justify-center py-3.5 text-[17px] transition-colors duration-100 active:bg-black/[0.04]"
                style={{ color: RED }}
              >
                Se déconnecter
              </button>
            </div>
          </section>
        </div>

        <footer className="mb-6 mt-10 text-center">
          <p className="text-[13px]" style={{ color: '#C7C7CC' }}>
            D3 Épargne · version 4.2
          </p>
        </footer>
      </main>

      {/* ---------- FEUILLE D'ACTION iOS (Confirmation Déconnexion) ---------- */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            {/* Overlay sombre */}
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => !isSigningOut && setSheetOpen(false)}
              className="fixed inset-0 z-[200] bg-black/30 backdrop-blur-[2px]"
            />
            {/* Sheet */}
            <motion.div
              key="sheet"
              role="dialog"
              aria-modal="true"
              aria-label="Confirmer la déconnexion"
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              exit={{ y: '110%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 38 }}
              className="fixed inset-x-0 bottom-0 z-[210] mx-auto w-full max-w-[640px] space-y-2 px-2 pb-[calc(env(safe-area-inset-bottom)+8px)]"
              style={{ fontFamily: SF_FONT }}
            >
              {/* Conteneur d'actions */}
              <div className="overflow-hidden rounded-[14px] bg-white/90 backdrop-blur-2xl backdrop-saturate-[180%]">
                <p className="px-4 py-3.5 text-center text-[13px] font-medium leading-snug" style={{ color: SECONDARY }}>
                  Voulez-vous vraiment vous déconnecter ?
                </p>
                <div className="h-[0.5px] bg-black/[0.12]" />
                <button
                  onClick={handleSignOut}
                  disabled={isSigningOut}
                  className="w-full py-4 text-[20px] transition-colors duration-100 active:bg-black/[0.06] disabled:opacity-50"
                  style={{ color: RED }}
                >
                  {isSigningOut ? 'Déconnexion…' : 'Se déconnecter'}
                </button>
              </div>

              {/* Bouton Annuler (séparé) */}
              <button
                onClick={() => setSheetOpen(false)}
                disabled={isSigningOut}
                className="w-full rounded-[14px] bg-white py-4 text-[20px] font-semibold text-primary transition-colors duration-100 active:bg-neutral-100 disabled:opacity-50"
              >
                Annuler
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <NavigationDock />
    </div>
  );
}

/* ----------------- COMPOSANTS INTERNES ----------------- */

function GroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>
      {children}
    </h3>
  );
}

function GroupFooter({ children }: { children: React.ReactNode }) {
  return (
    <p className="px-4 pt-2 text-[13px] leading-snug" style={{ color: SECONDARY }}>
      {children}
    </p>
  );
}

function IOSSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-300"
      style={{ backgroundColor: checked ? GREEN : '#E9E9EA' }}
    >
      <motion.span
        initial={false}
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 520, damping: 34 }}
        className="absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.15),0_1px_1px_rgba(0,0,0,0.16),0_3px_1px_rgba(0,0,0,0.1)]"
      />
    </button>
  );
}

function SettingsRow({
  icon: Icon,
  iconBg,
  label,
  right,
  value,
  onClick,
  isLast = false,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  iconBg: string;
  label: string;
  right?: React.ReactNode;
  value?: string;
  onClick?: () => void;
  isLast?: boolean;
}) {
  const content = (
    <>
      <div
        className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] text-white"
        style={{ backgroundColor: iconBg }}
      >
        <Icon size={17} strokeWidth={2.4} />
      </div>
      <span className="flex-1 truncate text-[17px] tracking-[-0.01em]">{label}</span>

      {value && (
        <span className="text-[17px]" style={{ color: SECONDARY }}>
          {value}
        </span>
      )}
      {right}
      {onClick && !right && <ChevronRight size={15} strokeWidth={2.6} style={{ color: '#C7C7CC' }} />}

      {!isLast && <span className="absolute bottom-0 left-[58px] right-0 h-[0.5px] bg-black/[0.12]" />}
    </>
  );

  const base = 'relative flex min-h-[48px] w-full items-center gap-3 px-4 py-2 text-left';

  if (onClick) {
    return (
      <button onClick={onClick} className={cn(base, 'transition-colors duration-100 active:bg-black/[0.04]')}>
        {content}
      </button>
    );
  }

  return <div className={base}>{content}</div>;
}
