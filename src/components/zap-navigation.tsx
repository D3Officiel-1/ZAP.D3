'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, Plus, MessageCircle, User, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { Logo } from '@/components/logo';

export function ZapNavigation() {
  const pathname = usePathname();

  const hideOn = [
    '/zap/profile/edit',
    '/zap/profile/vue',
    '/zap/profile/qrcode',
    '/zap/scanner',
    '/zap/studio',
  ];

  if (hideOn.some(path => pathname.startsWith(path))) {
    return null;
  }

  const getActiveTab = () => {
    if (pathname === '/zap') return 'feed';
    if (pathname.startsWith('/zap/friends')) return 'friends';
    if (pathname.startsWith('/zap/studio')) return 'studio';
    if (pathname.startsWith('/zap/chat')) return 'chat';
    if (pathname.startsWith('/zap/profile')) return 'profile';
    return 'feed';
  };

  const activeTab = getActiveTab();
  const isFeedMode = activeTab === 'feed';

  const navItems = [
    { id: 'feed', href: '/zap', icon: Home, label: 'Accueil' },
    { id: 'friends', href: '/zap/friends', icon: Users, label: 'Amis' },
    { id: 'studio', href: '/zap/studio', isCenter: true, label: 'Créer' },
    { id: 'chat', href: '/zap/chat', icon: MessageCircle, label: 'Messages' },
    { id: 'profile', href: '/zap/profile', icon: User, label: 'Profil' },
  ];

  return (
    <>
      {/* MOBILE NAVIGATION (Bottom Bar) */}
      <nav 
        className={cn(
          "fixed bottom-0 left-0 right-0 w-full z-50 border-t transition-all duration-500 ease-out md:hidden",
          isFeedMode 
            ? "bg-black/80 backdrop-blur-xl text-white border-white/10" 
            : "bg-white/95 backdrop-blur-xl text-black border-neutral-100"
        )}
      >
        <div className="flex items-center justify-between h-[calc(env(safe-area-inset-bottom,0px)+56px)] px-2 max-w-lg mx-auto pb-[env(safe-area-inset-bottom,0px)]">
          {navItems.map((item) => {
            if (item.isCenter) {
              return (
                <div key={item.id} className="flex-1 flex items-center justify-center h-full">
                  <Link 
                    href="/zap/studio"
                    className="relative w-11 h-7 block active:scale-95 transition-transform"
                  >
                    <div className="absolute inset-y-0 w-8 bg-[#00f2ea] rounded-md left-0" />
                    <div className="absolute inset-y-0 w-8 bg-[#ff0050] rounded-md right-0" />
                    <div className={cn(
                      "absolute inset-x-1.5 inset-y-0 rounded-md flex items-center justify-center transition-colors shadow-lg",
                      isFeedMode ? "bg-white text-black" : "bg-black text-white"
                    )}>
                      <Plus className="w-4 h-4 stroke-[4]" />
                    </div>
                  </Link>
                </div>
              );
            }

            const Icon = item.icon!;
            const isActive = activeTab === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex flex-col items-center justify-center flex-1 h-full min-w-0 transition-all active:scale-[0.88] relative group"
              >
                <Icon 
                  className={cn(
                    "w-[22px] h-[22px] transition-all duration-300", 
                    isActive ? "stroke-[2.5] scale-110" : "stroke-[2]",
                    !isActive && (isFeedMode ? "opacity-60" : "opacity-40")
                  )} 
                />
                <span className={cn(
                  "text-[9px] mt-1 font-black transition-all duration-300 truncate w-full text-center uppercase tracking-widest",
                  isActive ? "opacity-100 scale-105" : (isFeedMode ? "opacity-60" : "opacity-40")
                )}>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div 
                    layoutId="activeNavTabMobile" 
                    className={cn("absolute -top-0.5 w-1 h-1 rounded-full", isFeedMode ? "bg-white" : "bg-primary")} 
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* DESKTOP NAVIGATION (Sidebar) */}
      <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-20 lg:w-64 bg-white border-r border-neutral-100 flex-col py-8 z-50">
        <div className="px-6 mb-10 flex items-center gap-3">
          <div className="w-10 h-10 p-2 bg-primary rounded-xl shrink-0">
            <Logo className="text-white" />
          </div>
          <h1 className="hidden lg:block text-2xl font-black tracking-tighter text-neutral-950 italic">
            ZAP<span className="text-primary">!</span>
          </h1>
        </div>

        <nav className="flex-1 px-4 space-y-2">
          {navItems.map((item) => {
            if (item.isCenter) {
              return (
                <Link
                  key={item.id}
                  href="/zap/studio"
                  className="flex items-center gap-4 px-4 py-4 rounded-2xl bg-neutral-950 text-white font-black hover:bg-neutral-800 transition-all group"
                >
                  <div className="w-6 h-6 flex items-center justify-center">
                    <Plus className="w-5 h-5 stroke-[3]" />
                  </div>
                  <span className="hidden lg:block text-sm uppercase tracking-widest">Créer</span>
                </Link>
              );
            }

            const Icon = item.icon!;
            const isActive = activeTab === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center gap-4 px-4 py-4 rounded-2xl transition-all group relative",
                  isActive 
                    ? "bg-primary/5 text-primary" 
                    : "text-neutral-400 hover:bg-neutral-50 hover:text-neutral-600"
                )}
              >
                <div className="w-6 h-6 flex items-center justify-center">
                  <Icon className={cn("w-6 h-6 transition-transform group-active:scale-90", isActive ? "stroke-[2.5]" : "stroke-[2]")} />
                </div>
                <span className={cn(
                  "hidden lg:block text-sm font-black uppercase tracking-widest",
                  isActive ? "opacity-100" : "opacity-60"
                )}>
                  {item.label}
                </span>
                {isActive && (
                  <motion.div 
                    layoutId="activeNavTabDesktop" 
                    className="absolute left-0 w-1 h-6 bg-primary rounded-r-full" 
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="px-4 mt-auto">
          <div className="p-4 bg-gradient-to-br from-neutral-50 to-neutral-100 rounded-2xl border border-neutral-200/50 hidden lg:block">
            <p className="text-[10px] font-black uppercase text-neutral-400 tracking-[0.2em] mb-2">Challenge</p>
            <p className="text-xs font-bold text-neutral-900 leading-tight">Remporte le ZAP d'Or de la semaine !</p>
            <button className="mt-3 w-full py-2 bg-white border border-neutral-200 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-white hover:border-primary transition-all">
              Participer
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
