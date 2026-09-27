'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Users, Plus, MessageCircle, User, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from '@/components/logo';

export function ZapNavigation() {
  const pathname = usePathname();

  // Pages où masquer la navigation pour une immersion totale
  const hideOn = [
    '/zap/studio',
    '/zap/scanner',
    '/zap/profile/qrcode',
  ];

  if (hideOn.some(path => pathname.startsWith(path))) {
    return null;
  }

  const navItems = [
    { id: 'feed', href: '/zap', icon: Home, label: 'Flux' },
    { id: 'friends', href: '/zap/friends', icon: Users, label: 'Amis' },
    { id: 'studio', href: '/zap/studio', isCenter: true, label: 'Créer' },
    { id: 'chat', href: '/zap/chat', icon: MessageCircle, label: 'Inbox' },
    { id: 'profile', href: '/zap/profile', icon: User, label: 'Moi' },
  ];

  const getActiveTab = () => {
    if (pathname === '/zap') return 'feed';
    if (pathname.startsWith('/zap/friends')) return 'friends';
    if (pathname.startsWith('/zap/chat')) return 'chat';
    if (pathname.startsWith('/zap/profile')) return 'profile';
    return 'feed';
  };

  const activeTab = getActiveTab();
  const isFeedMode = pathname === '/zap';

  return (
    <>
      {/* =========================================================
          MOBILE: FLOATING GLASS DOCK
          ========================================================= */}
      <div className="md:hidden fixed bottom-6 inset-x-0 z-[100] flex justify-center px-6 pointer-events-none">
        <nav 
          className={cn(
            "pointer-events-auto flex items-center justify-around h-16 w-full max-w-[400px] rounded-[2rem] border transition-all duration-500 shadow-2xl overflow-hidden px-2",
            isFeedMode 
              ? "bg-black/60 backdrop-blur-2xl border-white/10 text-white" 
              : "bg-white/80 backdrop-blur-2xl border-neutral-200/50 text-neutral-900"
          )}
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;

            if (item.isCenter) {
              return (
                <Link key={item.id} href={item.href} className="relative group">
                  <motion.div
                    whileTap={{ scale: 0.9 }}
                    className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all relative z-10",
                      isFeedMode ? "bg-primary text-white" : "bg-neutral-900 text-white"
                    )}
                  >
                    <Plus className="w-6 h-6 stroke-[3]" />
                    <motion.div 
                      animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0, 0.3] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute inset-0 bg-primary rounded-2xl -z-10 blur-md"
                    />
                  </motion.div>
                </Link>
              );
            }

            const Icon = item.icon!;

            return (
              <Link
                key={item.id}
                href={item.href}
                className="relative flex flex-col items-center justify-center w-12 h-full"
              >
                <div className="relative">
                  <Icon 
                    className={cn(
                      "w-5 h-5 transition-all duration-300",
                      isActive ? "scale-110" : "opacity-40 grayscale-[50%]"
                    )} 
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                  {isActive && (
                    <motion.div 
                      layoutId="navIndicatorMobile"
                      className={cn(
                        "absolute -bottom-2 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full",
                        isFeedMode ? "bg-white" : "bg-primary"
                      )}
                    />
                  )}
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* =========================================================
          DESKTOP: FLOATING COMMAND PILLAR
          ========================================================= */}
      <aside className="hidden md:flex fixed left-8 top-1/2 -translate-y-1/2 z-[100] h-[85vh] flex-col items-center pointer-events-none">
        <div 
          className={cn(
            "pointer-events-auto flex flex-col h-full w-20 lg:w-[280px] rounded-[2.5rem] border transition-all duration-700 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] py-8 px-4",
            isFeedMode 
              ? "bg-black/40 backdrop-blur-3xl border-white/10" 
              : "bg-white/70 backdrop-blur-3xl border-neutral-200/50"
          )}
        >
          
          {/* Logo Branding */}
          <div className="flex items-center gap-4 px-2 mb-12">
            <div className={cn(
              "w-12 h-12 rounded-2xl flex items-center justify-center shadow-xl shrink-0 group hover:rotate-6 transition-transform",
              isFeedMode ? "bg-white" : "bg-neutral-900"
            )}>
              <Logo className={cn("w-7 h-7", isFeedMode ? "text-neutral-900" : "text-white")} />
            </div>
            <div className="hidden lg:block overflow-hidden">
              <motion.h1 
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                className={cn(
                  "text-2xl font-[1000] tracking-tighter italic transition-colors duration-500",
                  isFeedMode ? "text-white" : "text-neutral-950"
                )}
              >
                ZAP<span className="text-primary">!</span>
              </motion.h1>
              <p className="text-[9px] font-black uppercase tracking-widest text-neutral-400 opacity-60">Creative Studio</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 space-y-3">
            {navItems.map((item) => {
              if (item.isCenter) return null;

              const Icon = item.icon!;
              const isActive = activeTab === item.id;

              return (
                <Link
                  key={item.id}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-4 p-4 rounded-[1.5rem] transition-all relative group overflow-hidden",
                    isActive 
                      ? (isFeedMode ? "bg-white text-neutral-950 shadow-xl" : "bg-neutral-900 text-white shadow-xl shadow-neutral-900/20")
                      : (isFeedMode ? "text-white/40 hover:bg-white/10 hover:text-white" : "text-neutral-400 hover:bg-neutral-50 hover:text-neutral-950")
                  )}
                >
                  <div className="relative z-10 flex items-center justify-center">
                    <Icon className={cn("w-6 h-6 transition-all", isActive ? "scale-100" : "scale-90 opacity-60")} strokeWidth={isActive ? 2.5 : 2} />
                  </div>
                  <span className={cn(
                    "hidden lg:block text-xs font-black uppercase tracking-widest relative z-10",
                    isActive ? "opacity-100" : "opacity-40"
                  )}>
                    {item.label}
                  </span>
                  {isActive && !isFeedMode && (
                    <motion.div 
                      layoutId="activeGlow"
                      className="absolute inset-0 bg-gradient-to-tr from-primary/10 to-transparent opacity-50"
                    />
                  )}
                </Link>
              );
            })}

            {/* Separator */}
            <div className={cn(
              "h-px mx-4 my-6 opacity-50 transition-colors",
              isFeedMode ? "bg-white/10" : "bg-neutral-100"
            )} />

            {/* Main Action: Create */}
            <Link
              href="/zap/studio"
              className="flex items-center gap-4 p-4 rounded-[1.5rem] bg-primary text-white shadow-2xl shadow-primary/30 hover:scale-105 active:scale-95 transition-all group"
            >
              <div className="flex items-center justify-center">
                <Plus className="w-6 h-6 stroke-[4]" />
              </div>
              <span className="hidden lg:block text-xs font-black uppercase tracking-widest">
                Nouveau Projet
              </span>
            </Link>
          </nav>

          {/* Bottom Card - Challenge */}
          <div className="mt-auto hidden lg:block">
            <motion.div 
              whileHover={{ y: -5 }}
              className={cn(
                "p-5 border rounded-[2rem] relative overflow-hidden transition-all duration-500",
                isFeedMode 
                  ? "bg-white/5 border-white/10 text-white" 
                  : "bg-gradient-to-br from-neutral-50 to-neutral-100 border-neutral-200/50 text-neutral-900"
              )}
            >
              <div className={cn(
                "absolute -right-2 -top-2 opacity-5",
                isFeedMode ? "text-white" : "text-neutral-900"
              )}>
                <Sparkles className="w-16 h-16" />
              </div>
              <p className="text-[9px] font-black uppercase text-primary tracking-widest mb-1.5">Challenge</p>
              <p className={cn(
                "text-[11px] font-bold leading-tight",
                isFeedMode ? "text-white/90" : "text-neutral-900"
              )}>ZAP d'Or : Remporte 50k points de talent !</p>
              <button className={cn(
                "mt-4 w-full py-3 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm",
                isFeedMode 
                  ? "bg-white/10 border-white/10 text-white hover:bg-white hover:text-neutral-900" 
                  : "bg-white border-neutral-200 text-neutral-900 hover:bg-neutral-900 hover:text-white"
              )}>
                Participer
              </button>
            </motion.div>
          </div>
        </div>
      </aside>
    </>
  );
}
