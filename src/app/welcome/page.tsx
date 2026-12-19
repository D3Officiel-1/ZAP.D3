'use client';

import React, { useCallback, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, ShieldCheck, Zap, Brain } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';

const FEATURES = [
  { label: 'Sécurisé', icon: ShieldCheck },
  { label: 'Rapide', icon: Zap },
  { label: 'Intelligent', icon: Brain },
] as const;

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const shouldReduceMotion = useReducedMotion();

  const reduced = Boolean(shouldReduceMotion);

  useEffect(() => {
    // Redirection automatique si déjà connecté
    if (!loading && user) {
      router.replace('/home');
    }
  }, [user, loading, router]);

  useEffect(() => {
    // Only apply blue background to html/body for the duration of this page
    const originalBodyBg = document.body.style.backgroundColor;
    const originalHtmlBg = document.documentElement.style.backgroundColor;
    
    document.body.style.backgroundColor = '#168FFF';
    document.documentElement.style.backgroundColor = '#168FFF';
    
    return () => {
      document.body.style.backgroundColor = originalBodyBg;
      document.documentElement.style.backgroundColor = originalHtmlBg;
    };
  }, []);

  const handleStart = useCallback(() => {
    router.replace('/auth/register');
  }, [router]);

  const handleLogin = useCallback(() => {
    router.replace('/auth/login');
  }, [router]);

  const entrance = {
    hidden: { opacity: 0, y: reduced ? 0 : 22 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduced ? 0 : 0.65,
        ease: [0.22, 1, 0.36, 1] as const,
        staggerChildren: reduced ? 0 : 0.12,
      },
    },
  };

  const itemEntrance = {
    hidden: { opacity: 0, y: reduced ? 0 : 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduced ? 0 : 0.5,
        ease: 'easeOut' as const,
      },
    },
  };

  const floatTransition = {
    duration: reduced ? 0 : 5,
    repeat: reduced ? 0 : Infinity,
    repeatType: 'mirror' as const,
    ease: 'easeInOut' as const,
  };

  if (loading || user) return null;

  return (
    <div 
      className="relative isolate flex h-full w-full flex-col overflow-hidden bg-[#168FFF] font-sans text-white selection:bg-[#FFEE00] selection:text-black"
    >
      {/* ESPACE VIDE POUR POUSSER VERS LE BAS */}
      <div className="h-16 sm:h-24 w-full shrink-0" aria-hidden="true" />

      {/* HERO / 3D CARDS - Prend le maximum d'espace pour pousser le contenu vers le bas */}
      <section className="relative flex min-h-[300px] flex-1 flex-col items-center justify-center px-6 py-4">
        <motion.div
          initial={reduced ? false : { opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            duration: reduced ? 0 : 0.9,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative w-full max-w-[280px] sm:max-w-[310px]"
          style={{ perspective: 1200 }}
        >
          <div className="relative aspect-[4/5] w-full">
            {/* YELLOW CARD */}
            <motion.div
              initial={
                reduced
                  ? false
                  : {
                      opacity: 0,
                      rotateX: 22,
                      rotateY: -24,
                      rotateZ: -15,
                      x: 35,
                      y: 20,
                    }
              }
              animate={{
                opacity: 1,
                rotateX: reduced ? 0 : 10,
                rotateY: reduced ? 0 : -14,
                rotateZ: reduced ? 0 : -11,
                x: reduced ? 0 : 12,
                y: reduced ? 0 : [0, -9, 0],
              }}
              transition={{
                opacity: { duration: 0.7 },
                default: {
                  duration: reduced ? 0 : 1.1,
                  ease: [0.22, 1, 0.36, 1],
                },
                y: floatTransition,
              }}
              whileHover={
                reduced ? undefined : {
                  rotateY: -8,
                  scale: 1.035,
                  transition: { duration: 0.35 }
                }
              }
              className="absolute right-0 top-0 z-0 aspect-[1.6/1] w-[89%] overflow-hidden rounded-[25px] border border-white/30 bg-gradient-to-br from-[#FFF66A] via-[#FFEE00] to-[#F6C900] shadow-[0_25px_65px_rgba(0,0,0,0.20)] [transform-style:preserve-3d] will-change-transform"
            >
              <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
                <div className="flex items-start justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/[0.07]">
                    <div className="h-3 w-3 rounded-full bg-black/60" />
                  </div>
                  <span className="text-[9px] font-black uppercase tracking-[0.25em] text-black/35">
                    D3 OBJECTIF
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="h-[3px] w-12 rounded-full bg-black/15" />
                  <div className="h-[3px] w-20 rounded-full bg-black/15" />
                </div>
              </div>
            </motion.div>

            {/* NAVY CARD */}
            <motion.div
              initial={
                reduced
                  ? false
                  : {
                      opacity: 0,
                      rotateX: -12,
                      rotateY: 25,
                      rotateZ: -2,
                      x: -30,
                      y: 45,
                    }
              }
              animate={{
                opacity: 1,
                rotateX: reduced ? 0 : 5,
                rotateY: reduced ? 0 : 13,
                rotateZ: reduced ? 0 : -5,
                x: reduced ? 0 : -9,
                y: reduced ? 0 : [30, 39, 30],
              }}
              transition={{
                opacity: { duration: 0.7, delay: 0.15 },
                default: {
                  duration: reduced ? 0 : 1.1,
                  delay: 0.15,
                  ease: [0.22, 1, 0.36, 1],
                },
                y: {
                  ...floatTransition,
                  delay: 0.4,
                  duration: reduced ? 0 : 5.5,
                },
              }}
              whileHover={
                reduced ? undefined : {
                  rotateY: 7,
                  scale: 1.035,
                  transition: { duration: 0.35 }
                }
              }
              className="absolute left-0 top-10 z-10 aspect-[1.6/1] w-[95%] overflow-hidden rounded-[25px] border border-white/[0.14] bg-gradient-to-br from-[#183B70] via-[#0A1F44] to-[#06152F] shadow-[0_35px_80px_rgba(0,0,0,0.35)] [transform-style:preserve-3d] will-change-transform"
            >
              <div className="relative flex h-full flex-col justify-between p-5 sm:p-6">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.09] shadow-inner">
                    <div className="h-3 w-3 rounded-full bg-[#FFEE00] shadow-[0_0_15px_rgba(255,238,0,0.5)]" />
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-black uppercase tracking-[0.22em] text-white">
                      D3 ELITE
                    </p>
                    <p className="mt-1 text-[8px] font-medium tracking-widest text-white/35">
                      ÉPARGNE INTELLIGENTE
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="font-mono text-[12px] tracking-[0.22em] text-white/75 sm:text-[13px]">
                    •••• •••• •••• 4821
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[8px] font-bold uppercase tracking-[0.25em] text-white/35">
                        Votre patrimoine
                      </p>
                      <p className="mt-1 text-[10px] font-semibold text-white/80">
                        D3 Épargne
                      </p>
                    </div>
                    <div className="flex -space-x-2">
                      <div className="h-6 w-6 rounded-full border border-white/20 bg-[#FFEE00]/90" />
                      <div className="h-6 w-6 rounded-full border border-white/20 bg-[#168FFF]" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* MAIN CONTENT - Centré horizontalement et positionné vers le bas */}
      <main className="relative z-20 mx-auto w-full max-w-[520px] space-y-8 px-7 pb-16 text-center sm:px-10">
        {/* FEATURES BADGES */}
        <motion.div
          variants={entrance}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap gap-2 justify-center"
        >
          {FEATURES.map(({ label, icon: Icon }) => (
            <motion.div key={label} variants={itemEntrance}>
              <Badge
                variant="glass"
                className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.10] px-3 py-1.5 text-[10px] font-semibold tracking-wide text-white shadow-sm backdrop-blur-xl"
              >
                <Icon size={12} strokeWidth={2.2} />
                {label}
              </Badge>
            </motion.div>
          ))}
        </motion.div>

        {/* HEADLINE */}
        <motion.div
          variants={entrance}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <motion.h1
            variants={itemEntrance}
            className="text-[36px] font-black leading-[1.05] tracking-[-0.055em] text-white sm:text-[48px]"
          >
            Épargnez mieux,
            <br />
            <span className="text-[#FFEE00]">
              vivez libre.
            </span>
          </motion.h1>
          <motion.p
            variants={itemEntrance}
            className="mx-auto max-w-[310px] text-[14px] font-medium leading-[1.6] text-white/75 sm:text-[15px]"
          >
            Gérez vos projets, vos versements et votre épargne au même endroit avec Elite Financial.
          </motion.p>
        </motion.div>

        {/* ACTIONS */}
        <motion.div
          initial={reduced ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduced ? 0 : 0.6,
            delay: reduced ? 0 : 0.45,
            ease: 'easeOut',
          }}
          className="flex flex-col gap-3"
        >
          <Button
            onClick={handleStart}
            className="group relative h-[62px] w-full overflow-hidden rounded-[22px] border-0 bg-[#FFEE00] text-[13px] font-black uppercase tracking-[0.16em] text-[#07152D] shadow-lg transition-all duration-300 hover:bg-[#FFF36A] active:scale-[0.98]"
          >
            <span className="flex items-center justify-center gap-3">
              Commencer
              <ChevronRight
                size={19}
                strokeWidth={2.8}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </span>
          </Button>
          <Button
            variant="ghost"
            onClick={handleLogin}
            className="h-[56px] w-full rounded-[20px] border border-white/10 bg-white/[0.06] text-[12px] font-bold uppercase tracking-[0.13em] text-white transition-all duration-300 active:scale-[0.98]"
          >
            J'ai déjà un compte
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
