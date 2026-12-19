'use client';

import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  User, 
  ShieldCheck, 
  Bell, 
  LogOut,
  ChevronRight,
  Eye,
  EyeOff,
  Settings as SettingsIcon,
  CreditCard,
  ChevronLeft
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { auth } from '@/firebase/config';
import { signOut } from 'firebase/auth';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';
import { Switch } from '@/components/ui/switch';
import { notificationManager } from '@/lib/notification-manager';
import { useToast } from '@/hooks/use-toast';

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const SECONDARY = '#8E8E93';
const RED = '#FF3B30';
const BLUE = '#168FFF';
const GREEN = '#34C759';

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { isLoaded, activeGoalsSaved, currency } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [notifsEnabled, setNotifsEnabled] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
    setNotifsEnabled(notificationManager.isEnabled());
    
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
          description: 'Activez les notifications dans les réglages système.'
        });
      }
    } else {
      localStorage.setItem('app-notifications-enabled', 'false');
      setNotifsEnabled(false);
    }
  };

  const handleSignOut = async () => {
    if (confirm("Voulez-vous vous déconnecter ?")) {
      await signOut(auth);
      router.replace('/welcome');
    }
  };

  const initial = useMemo(() => {
    return user?.displayName?.charAt(0).toUpperCase() || 'E';
  }, [user]);

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  return (
    <div 
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: SF_FONT }}
    >
      {/* ---------- HEADER TRANSLUCIDE ---------- */}
      <header className={cn(
        "fixed inset-x-0 top-0 z-50 pt-safe transition-all duration-300",
        scrolled ? "bg-[#F2F2F7]/70 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_0.5px_0_rgba(0,0,0,0.12)]" : "bg-transparent"
      )}>
        <div className="relative flex h-11 items-center justify-between px-4">
          <div className="w-10" />
          <AnimatePresence>
            {scrolled && (
              <motion.h1 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="text-[17px] font-semibold"
              >
                Profil
              </motion.h1>
            )}
          </AnimatePresence>
          <div className="w-10" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        
        {/* ---------- TITRE PRINCIPAL ---------- */}
        <h1 className="pt-2 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Profil</h1>

        {/* ---------- CARTE IDENTITÉ ---------- */}
        <section className="mt-6 flex flex-col items-center">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative"
          >
            <div className="h-24 w-24 rounded-full bg-white flex items-center justify-center text-3xl font-bold text-primary shadow-apple ring-4 ring-[#F2F2F7]">
              {initial}
            </div>
            <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-emerald-500 border-4 border-[#F2F2F7] flex items-center justify-center">
              <ShieldCheck size={14} className="text-white" />
            </div>
          </motion.div>

          <div className="mt-4 text-center">
            <h2 className="text-[22px] font-bold tracking-tight">{user?.displayName || 'Elite Member'}</h2>
            <p className="text-[15px] font-medium" style={{ color: SECONDARY }}>{user?.email || 'compte@elite.com'}</p>
          </div>

          <div className="mt-6 flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-[11px] font-bold uppercase tracking-wider">
              Statut Elite
            </span>
            <span className="px-3 py-1 rounded-full bg-white text-[#1C1C1E] text-[11px] font-bold uppercase tracking-wider shadow-sm border border-black/5">
              {mask(Math.round(activeGoalsSaved).toLocaleString())} {currency}
            </span>
          </div>
        </section>

        {/* ---------- GROUPES DE RÉGLAGES ---------- */}
        <div className="mt-10 space-y-8">
          
          {/* Groupe : Préférences */}
          <section className="space-y-2">
            <h3 className="px-4 text-[13px] font-medium uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>Préférences</h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-apple">
              <SettingsRow 
                icon={EyeOff} 
                iconBg="#5856D6" 
                label="Mode Discret" 
                right={<Switch checked={isPrivacyActive} onCheckedChange={togglePrivacy} />}
              />
              <SettingsRow 
                icon={Bell} 
                iconBg="#FF9500" 
                label="Notifications Push" 
                right={<Switch checked={notifsEnabled} onCheckedChange={handleToggleNotifs} />}
              />
              <SettingsRow 
                icon={CreditCard} 
                iconBg="#34C759" 
                label="Devise du compte" 
                value={currency}
                onClick={() => router.push('/settings')}
              />
            </div>
          </section>

          {/* Groupe : Sécurité & Système */}
          <section className="space-y-2">
            <h3 className="px-4 text-[13px] font-medium uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>Sécurité & Système</h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-apple">
              <SettingsRow 
                icon={ShieldCheck} 
                iconBg="#007AFF" 
                label="Confidentialité & Données" 
                onClick={() => router.push('/settings')}
              />
              <SettingsRow 
                icon={SettingsIcon} 
                iconBg="#8E8E93" 
                label="Préférences Système" 
                onClick={() => router.push('/settings')}
                isLast
              />
            </div>
          </section>

          {/* Groupe : Action */}
          <section className="mt-8">
            <div className="overflow-hidden rounded-[22px] bg-white shadow-apple">
              <button 
                onClick={handleSignOut}
                className="flex w-full items-center gap-3 py-3.5 px-4 text-left transition-colors active:bg-black/[0.04]"
              >
                <div className="h-8 w-8 rounded-lg flex items-center justify-center text-white" style={{ backgroundColor: RED }}>
                  <LogOut size={18} strokeWidth={2.5} />
                </div>
                <span className="flex-1 text-[17px] font-medium" style={{ color: RED }}>Déconnexion</span>
                <ChevronRight size={15} strokeWidth={2.5} style={{ color: '#C7C7CC' }} />
              </button>
            </div>
          </section>

        </div>

        <footer className="mt-12 mb-10 text-center opacity-30">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em]">Elite Financial Core v4.2</p>
        </footer>
      </main>

      <NavigationDock />
    </div>
  );
}

function SettingsRow({ 
  icon: Icon, 
  iconBg, 
  label, 
  right, 
  value, 
  onClick, 
  isLast = false 
}: { 
  icon: any, 
  iconBg: string, 
  label: string, 
  right?: React.ReactNode,
  value?: string,
  onClick?: () => void,
  isLast?: boolean
}) {
  const content = (
    <div className="relative flex w-full items-center gap-3 py-3 px-4">
      <div 
        className="h-8 w-8 rounded-[9px] flex items-center justify-center text-white shrink-0"
        style={{ backgroundColor: iconBg }}
      >
        <Icon size={18} strokeWidth={2.5} />
      </div>
      <span className="flex-1 text-[17px] font-medium tracking-tight truncate">{label}</span>
      
      {value && <span className="text-[17px]" style={{ color: SECONDARY }}>{value}</span>}
      {right}
      {onClick && !right && <ChevronRight size={15} strokeWidth={2.5} style={{ color: '#C7C7CC' }} />}
      
      {!isLast && (
        <span className="absolute bottom-0 left-[52px] right-0 h-[0.5px] bg-black/[0.08]" />
      )}
    </div>
  );

  if (onClick) {
    return (
      <button 
        onClick={onClick}
        className="flex w-full items-center text-left transition-colors active:bg-black/[0.04]"
      >
        {content}
      </button>
    );
  }

  return <div className="flex w-full items-center">{content}</div>;
}
