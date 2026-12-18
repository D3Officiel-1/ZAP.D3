'use client';

import React, { useMemo, useState, useEffect, useRef, useLayoutEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  User, 
  Settings, 
  ShieldCheck, 
  Bell, 
  LogOut,
  ChevronRight,
  CreditCard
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

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useUser();
  const { toast } = useToast();
  const { isLoaded, activeGoalsSaved, currency } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [notifsEnabled, setNotifsEnabled] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll({
    container: containerRef,
  });

  const stickyHeaderOpacity = useTransform(scrollY, [60, 110], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [60, 110], [-10, 0]);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
    setNotifsEnabled(notificationManager.isEnabled());
  }, []);

  const togglePrivacy = () => {
    const newState = !isPrivacyActive;
    setIsPrivacyActive(newState);
    localStorage.setItem('app-privacy-mode', String(newState));
  };

  const handleToggleNotifs = async (checked: boolean) => {
    if (checked) {
      const granted = await notificationManager.requestPermission();
      setNotifsEnabled(granted);
      if (!granted) {
        toast({
          variant: 'destructive',
          title: 'Permission refusée',
          body: 'Activez les notifications dans les réglages de votre navigateur.'
        });
      }
    } else {
      localStorage.setItem('app-notifications-enabled', 'false');
      setNotifsEnabled(false);
    }
  };

  useLayoutEffect(() => {
    const originalBodyBg = document.body.style.backgroundColor;
    const originalHtmlBg = document.documentElement.style.backgroundColor;
    
    document.body.style.backgroundColor = '#168FFF';
    document.documentElement.style.backgroundColor = '#168FFF';
    
    return () => {
      document.body.style.backgroundColor = originalBodyBg;
      document.documentElement.style.backgroundColor = originalHtmlBg;
    };
  }, []);

  const handleSignOut = async () => {
    if (confirm("Voulez-vous vous déconnecter ?")) {
      await signOut(auth);
      router.replace('/welcome');
    }
  };

  const initial = useMemo(() => {
    return user?.displayName?.charAt(0).toUpperCase() || 'U';
  }, [user]);

  return (
    <div 
      ref={containerRef}
      className="relative h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 overflow-y-auto overscroll-none ios-scroll"
    >
      <motion.header 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[100] bg-primary h-14 flex items-center justify-center px-6 pointer-events-auto shadow-lg"
      >
        <button 
          onClick={togglePrivacy}
          className="flex flex-col items-center outline-none active:opacity-70 transition-opacity"
        >
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-[17px] font-[1000] tracking-tighter tabular-nums text-white">
              {isLoaded ? (isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()) : '---'}
            </span>
            <span className="text-[9px] font-black text-white/30 uppercase">{currency}</span>
          </div>
        </button>
      </motion.header>
      
      <header className="bg-primary pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-12 px-6 rounded-b-[48px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0 flex flex-col items-center">
        <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative mb-6 z-10"
        >
          <div className="h-24 w-24 rounded-full bg-accent border-[6px] border-white/20 flex items-center justify-center text-4xl font-black text-neutral-900 shadow-xl">
            {initial}
          </div>
        </motion.div>

        <div className="text-center space-y-1 z-10">
          <h1 className="text-white text-2xl font-black tracking-tight">
            {user?.displayName || 'Utilisateur Elite'}
          </h1>
          <p className="text-white/60 text-sm font-medium">
            {user?.email || 'compte@d3epargne.com'}
          </p>
        </div>

        <button 
          onClick={togglePrivacy}
          className="mt-6 px-5 py-2.5 rounded-full bg-accent text-neutral-900 flex items-center gap-2.5 shadow-xl shadow-accent/20 border border-white/20 active:scale-95 transition-transform z-10 group"
        >
           <CreditCard size={14} strokeWidth={3} className="group-active:rotate-12 transition-transform" />
           <span className="text-[11px] font-black uppercase tracking-[0.1em] tabular-nums">
             {isLoaded ? (isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()) : '---'} {currency}
           </span>
        </button>
      </header>

      <main className="px-6 -mt-8 relative z-20 space-y-6 pb-32">
        <section className="space-y-3">
          <div className="bg-white rounded-[32px] border border-neutral-100 shadow-sm overflow-hidden divide-y divide-neutral-50">
            <MenuButton 
              icon={User} 
              label="Informations Personnelles" 
              onClick={() => {}} 
            />
            <MenuButton 
              icon={ShieldCheck} 
              label="Sécurité & Confidentialité" 
              onClick={() => router.push('/settings')} 
            />
            <div className="flex items-center justify-between px-5 py-4.5 bg-white transition-colors">
              <div className="flex items-center gap-4">
                <div className={cn(
                  "h-10 w-10 rounded-2xl flex items-center justify-center transition-colors",
                  notifsEnabled ? "bg-blue-50 text-primary" : "bg-neutral-50 text-neutral-400"
                )}>
                  <Bell size={20} />
                </div>
                <span className="text-[14px] font-bold text-neutral-900">Notifications Push</span>
              </div>
              <Switch checked={notifsEnabled} onCheckedChange={handleToggleNotifs} />
            </div>
            <MenuButton 
              icon={Settings} 
              label="Réglages du Système" 
              onClick={() => router.push('/settings')} 
            />
          </div>

          <div className="bg-white rounded-[32px] border border-neutral-100 shadow-sm overflow-hidden">
            <button 
              onClick={handleSignOut}
              className="w-full flex items-center justify-between px-5 py-5 active:bg-rose-50 transition-colors group"
            >
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center group-active:scale-90 transition-transform">
                  <LogOut size={20} />
                </div>
                <span className="text-[14px] font-bold text-rose-600">Déconnexion</span>
              </div>
            </button>
          </div>
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}

function MenuButton({ icon: Icon, label, onClick }: { icon: any, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="w-full flex items-center justify-between px-5 py-5 active:bg-neutral-50 transition-colors group"
    >
      <div className="flex items-center gap-4">
        <div className="h-10 w-10 rounded-2xl bg-neutral-50 text-neutral-400 group-active:text-primary group-active:bg-primary/5 flex items-center justify-center transition-colors">
          <Icon size={20} />
        </div>
        <span className="text-[14px] font-bold text-neutral-800">{label}</span>
      </div>
      <ChevronRight size={18} className="text-neutral-200" />
    </button>
  );
}
