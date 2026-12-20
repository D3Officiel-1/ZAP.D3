
'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldCheck, 
  Bell, 
  ChevronRight, 
  EyeOff, 
  Settings as SettingsIcon, 
  CreditCard, 
  Clock,
  FileText,
  PieChart
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { auth } from '@/firebase/config';
import { signOut } from 'firebase/auth';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';
import { notificationManager } from '@/lib/notification-manager';
import { useToast } from '@/hooks/use-toast';
import { 
  IOS_FONT, 
  SECONDARY, 
  RED, 
  GREEN, 
  IOSSwitch, 
  SettingsRow, 
  ActionSheet 
} from '@/components/ios-ui';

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
      } else {
        toast({ title: "Notifications actives 🔔" });
      }
    } else {
      localStorage.setItem('app-notifications-enabled', 'false');
      setNotifsEnabled(false);
      toast({ title: "Notifications désactivées" });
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
      });
    }
  };

  const initial = useMemo(() => user?.displayName?.charAt(0).toUpperCase() || 'E', [user]);
  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  if (!isLoaded) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: IOS_FONT }}>
      <header className={cn(
        'fixed inset-x-0 top-0 z-40 pt-safe transition-all duration-300',
        scrolled ? 'bg-[#F2F2F7]/70 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_0.5px_0_rgba(0,0,0,0.12)]' : 'bg-transparent'
      )}>
        <div className="relative flex h-11 items-center justify-center px-4">
          <AnimatePresence>
            {scrolled && (
              <motion.h1 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} className="text-[17px] font-semibold tracking-[-0.01em]">
                Profil
              </motion.h1>
            )}
          </AnimatePresence>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <h1 className="pt-1 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Profil</h1>

        {/* ---------- HERO SECTION ---------- */}
        <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-6 flex flex-col items-center">
          <div className="relative">
            <div className="flex h-[96px] w-[96px] items-center justify-center rounded-full text-[40px] font-semibold text-white shadow-xl" style={{ background: 'linear-gradient(150deg, #5AC8FA 0%, #168FFF 50%, #0A5FD6 100%)' }}>
              {initial}
            </div>
            <div className="absolute -bottom-0.5 -right-0.5 flex h-[30px] w-[30px] items-center justify-center rounded-full border-[3px] border-[#F2F2F7]" style={{ backgroundColor: GREEN }}>
              <ShieldCheck size={14} strokeWidth={2.6} className="text-white" />
            </div>
          </div>
          <h2 className="mt-4 text-[24px] font-bold tracking-[-0.02em]">{user?.displayName || 'Membre Elite'}</h2>
          {user?.email && <p className="text-[15px]" style={{ color: SECONDARY }}>{user.email}</p>}
          <div className="mt-4 flex items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-[13px] font-medium text-primary">Statut Elite</span>
            <span className="rounded-full bg-white px-3 py-1 text-[13px] font-medium tabular-nums shadow-sm">{mask(fmt(activeGoalsSaved))} {currency}</span>
          </div>
        </motion.section>

        {/* ---------- LISTES DE RÉGLAGES ---------- */}
        <div className="mt-9 space-y-7">
          <section>
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>Documents & Rapports</h3>
            <div className={CARD}>
              <SettingsRow 
                icon={FileText} 
                iconBg="#FF2D55" 
                label="Rapports financiers" 
                onClick={() => router.push('/reports')} 
              />
              <SettingsRow 
                icon={PieChart} 
                iconBg="#AF52DE" 
                label="Statistiques détaillées" 
                onClick={() => router.push('/stats')} 
                isLast
              />
            </div>
          </section>

          <section>
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>Épargne</h3>
            <div className={CARD}>
              <SettingsRow 
                icon={Clock} 
                iconBg="#5AC8FA" 
                label="Versements programmés" 
                onClick={() => router.push('/settings/auto-deposits')} 
              />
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
                onClick={() => router.push('/settings/system-preferences')} 
                isLast 
              />
            </div>
          </section>

          <section>
            <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>Sécurité et système</h3>
            <div className={CARD}>
              <SettingsRow icon={ShieldCheck} iconBg="#168FFF" label="Confidentialité et données" onClick={() => router.push('/settings/privacy-data')} />
              <SettingsRow icon={SettingsIcon} iconBg="#8E8E93" label="Préférences système" onClick={() => router.push('/settings/system-preferences')} isLast />
            </div>
          </section>

          <section>
            <div className={CARD}>
              <button onClick={() => setSheetOpen(true)} className="flex w-full items-center justify-center py-3.5 text-[17px] font-medium transition-colors active:bg-black/[0.04]" style={{ color: RED }}>
                Se déconnecter
              </button>
            </div>
          </section>
        </div>

        <footer className="mt-12 pb-10 text-center opacity-40">
          <p className="text-[12px] font-medium tracking-wide">D3 ÉPARGNE ELITE · VERSION 4.2.0</p>
        </footer>
      </main>

      <ActionSheet 
        open={sheetOpen} 
        onClose={() => setSheetOpen(false)} 
        message="Voulez-vous vraiment vous déconnecter de votre session Elite ?" 
        confirmLabel="Se déconnecter" 
        busy={isSigningOut}
        onConfirm={handleSignOut} 
      />

      <NavigationDock />
    </div>
  );
}
