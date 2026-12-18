'use client';

import React, { useMemo, useState, useEffect, useRef, useLayoutEffect } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { 
  User, 
  Settings, 
  ShieldCheck, 
  Bell, 
  Link as LinkIcon, 
  LogOut,
  ChevronRight,
  Target,
  CreditCard,
  Award
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { auth } from '@/firebase/config';
import { signOut } from 'firebase/auth';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';
import { Switch } from '@/components/ui/switch';

export default function ProfilePage() {
  const router = useRouter();
  const { user } = useUser();
  const { goals, transactions, isLoaded, activeGoalsSaved, currency } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Détection du scroll pour l'en-tête dynamique (identique à la Home)
  const { scrollY } = useScroll({
    container: containerRef,
  });

  // Animation de l'en-tête collant
  const stickyHeaderOpacity = useTransform(scrollY, [60, 110], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [60, 110], [-10, 0]);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const togglePrivacy = () => {
    const newState = !isPrivacyActive;
    setIsPrivacyActive(newState);
    localStorage.setItem('app-privacy-mode', String(newState));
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
      {/* STICKY HEADER (Identique à la Home pour la cohérence Elite) */}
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
      
      {/* HERO SECTION (BLUE) */}
      <header className="bg-primary pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-12 px-6 rounded-b-[48px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0 flex flex-col items-center">
        <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        {/* Avatar */}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative mb-6 z-10"
        >
          <div className="h-24 w-24 rounded-full bg-accent border-[6px] border-white/20 flex items-center justify-center text-4xl font-black text-neutral-900 shadow-xl">
            {initial}
          </div>
          <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-emerald-500 border-4 border-primary flex items-center justify-center">
             <div className="h-2 w-2 rounded-full bg-white animate-pulse" />
          </div>
        </motion.div>

        {/* User Info */}
        <div className="text-center space-y-1 z-10">
          <h1 className="text-white text-2xl font-black tracking-tight">
            {user?.displayName || 'Utilisateur Elite'}
          </h1>
          <p className="text-white/60 text-sm font-medium">
            {user?.email || 'compte@d3epargne.com'}
          </p>
        </div>

        {/* Premium Badge */}
        <div className="mt-6 px-5 py-2 rounded-full bg-accent text-neutral-900 flex items-center gap-2 shadow-xl shadow-accent/20 border border-white/20 active:scale-95 transition-transform cursor-default z-10">
           <Award size={16} strokeWidth={2.5} />
           <span className="text-[10px] font-black uppercase tracking-[0.1em]">Membre Premium</span>
        </div>
      </header>

      {/* MAIN CONTENT Area */}
      <main className="px-6 -mt-8 relative z-20 space-y-6 pb-32">
        {/* STATS ROW */}
        <div className="bg-white rounded-[32px] p-6 shadow-xl shadow-neutral-200/50 border border-neutral-100 flex items-center justify-around text-center">
          <div className="space-y-1">
            <p className="text-xl font-black tracking-tight text-neutral-900">{isLoaded ? goals.length : '--'}</p>
            <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">Projets</p>
          </div>
          <div className="h-8 w-px bg-neutral-100" />
          <div className="space-y-1">
            <p className="text-xl font-black tracking-tight text-neutral-900">{isLoaded ? transactions.length : '--'}</p>
            <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">Activités</p>
          </div>
          <div className="h-8 w-px bg-neutral-100" />
          <div className="space-y-1">
            <p className="text-xl font-black tracking-tight text-neutral-900">Elite</p>
            <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">Statut</p>
          </div>
        </div>

        {/* MENU LIST */}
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
            <div className="flex items-center justify-between px-5 py-4.5 bg-white">
              <div className="flex items-center gap-4">
                <div className="h-10 w-10 rounded-2xl bg-blue-50 text-primary flex items-center justify-center">
                  <Bell size={20} />
                </div>
                <span className="text-[14px] font-bold text-neutral-900">Notifications</span>
              </div>
              <Switch defaultChecked />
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

      {/* BOTTOM NAVIGATION BAR */}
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
