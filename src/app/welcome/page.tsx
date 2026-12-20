'use client';

import React, { useCallback, useEffect } from 'react';
import { motion, useReducedMotion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChevronRight, ShieldCheck, Zap, Brain, Target, ArrowUpRight } from 'lucide-react';
import { useUser } from '@/firebase/auth/use-user';
import { IOS_FONT, haptic } from '@/components/ios-ui';

/* =========================================================
   PAGE BIENVENUE — ELITE FINANCIAL iOS 27
   Immersive · Luxueuse · Cinétique
   ========================================================= */

const FEATURES = [
  { label: 'SÉCURISÉ', icon: ShieldCheck, color: '#34C759' },
  { label: 'PRÉCIS', icon: Target, color: '#FFEE00' },
  { label: 'INTELLIGENT', icon: Brain, color: '#168FFF' },
] as const;

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!loading && user) {
      router.replace('/home');
    }
  }, [user, loading, router]);

  const handleStart = useCallback(() => {
    haptic('medium');
    router.replace('/auth/register');
  }, [router]);

  const handleLogin = useCallback(() => {
    haptic('light');
    router.replace('/auth/login');
  }, [router]);

  if (loading || user) return null;

  return (
    <div 
      className="relative flex h-full min-h-dvh w-full flex-col overflow-hidden bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      {/* ---------- ARRIÈRE-PLAN DYNAMIQUE ---------- */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Cercles de lumière diffus */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
            x: [0, 50, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-[10%] -right-[10%] w-[500px] h-[500px] rounded-full bg-primary/15 blur-[120px]" 
        />
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            opacity: [0.2, 0.4, 0.2],
            x: [0, -40, 0],
            y: [0, 40, 0]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-[5%] -left-[5%] w-[400px] h-[400px] rounded-full bg-accent/10 blur-[100px]" 
        />
        
        {/* Grain de texture élégant */}
        <div className="absolute inset-0 opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] brightness-100 contrast-150" />
      </div>

      {/* ---------- HERO : CARTES 3D ---------- */}
      <section className="relative flex flex-[1.2] flex-col items-center justify-center px-6 pt-safe">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotateY: 15 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full max-w-[320px]"
          style={{ perspective: 1200 }}
        >
          <div className="relative aspect-[4/5] w-full">
            {/* CARTE ACCENT (JAUNE) */}
            <motion.div
              animate={{ 
                y: [0, -12, 0],
                rotateX: [10, 12, 10],
                rotateY: [-14, -12, -14],
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute right-0 top-0 z-0 aspect-[1.6/1] w-[90%] overflow-hidden rounded-[28px] border border-white/40 bg-gradient-to-br from-accent via-accent to-[#F6C900] shadow-[0_30px_70px_rgba(0,0,0,0.15)] [transform-style:preserve-3d]"
            >
              <div className="relative flex h-full flex-col justify-between p-6">
                <div className="flex items-start justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-black/5 backdrop-blur-sm">
                    <ArrowUpRight size={20} className="text-black/60" />
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-black/30">
                    Elite Vault
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="h-1 w-16 rounded-full bg-black/10" />
                  <div className="h-1 w-24 rounded-full bg-black/10" />
                </div>
              </div>
            </motion.div>

            {/* CARTE PRINCIPALE (LIQUID GLASS / NAVY) */}
            <motion.div
              animate={{ 
                y: [30, 42, 30],
                rotateX: [5, 3, 5],
                rotateY: [13, 15, 13],
              }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute left-0 top-12 z-10 aspect-[1.6/1] w-full overflow-hidden rounded-[30px] border border-white/20 bg-gradient-to-br from-[#1C1C1E] via-[#0A0A0B] to-black shadow-[0_40px_90px_rgba(0,0,0,0.4)] [transform-style:preserve-3d]"
            >
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent opacity-50" />
              <div className="relative flex h-full flex-col justify-between p-7">
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/5 shadow-inner">
                    <div className="h-3.5 w-3.5 rounded-full bg-accent shadow-[0_0_20px_rgba(255,238,0,0.6)]" />
                  </div>
                  <div className="text-right">
                    <p className="text-[12px] font-black uppercase tracking-[0.25em] text-white">
                      ELITE
                    </p>
                    <p className="mt-1 text-[8px] font-medium tracking-[0.3em] text-white/30">
                      FINANCIAL SYSTEM
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="font-mono text-[14px] tracking-[0.25em] text-white/70">
                    •••• •••• •••• 8827
                  </div>
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.3em] text-white/25">
                        Patrimoine
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-white/90">
                        Membre Certifié
                      </p>
                    </div>
                    <div className="flex -space-x-2.5">
                      <div className="h-7 w-7 rounded-full border-2 border-black bg-accent/90" />
                      <div className="h-7 w-7 rounded-full border-2 border-black bg-primary" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ---------- TEXTE & ACTIONS ---------- */}
      <main className="relative z-20 flex flex-1 flex-col items-center justify-end px-8 pb-[calc(env(safe-area-inset-bottom,0px)+32px)] text-center">
        {/* Badges de fonctionnalités */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mb-8 flex flex-wrap justify-center gap-2.5"
        >
          {FEATURES.map(({ label, icon: Icon, color }) => (
            <Badge
              key={label}
              variant="outline"
              className="flex items-center gap-1.5 border-none bg-secondary/50 px-3.5 py-2 text-[10px] font-bold tracking-widest text-foreground/80 backdrop-blur-md"
            >
              <Icon size={12} style={{ color }} strokeWidth={2.5} />
              {label}
            </Badge>
          ))}
        </motion.div>

        {/* Titre & Slogan */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mb-10 space-y-4"
        >
          <h1 className="text-[42px] font-bold leading-[1.05] tracking-[-0.04em] text-foreground">
            Bâtissez votre<br />
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              liberté.
            </span>
          </h1>
          <p className="mx-auto max-w-[280px] text-[16px] font-medium leading-snug text-muted-foreground">
            Le coffre-fort numérique intelligent pour votre patrimoine Elite Financial.
          </p>
        </motion.div>

        {/* Boutons d'action */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1 }}
          className="flex w-full max-w-[340px] flex-col gap-3.5"
        >
          <Button
            onClick={handleStart}
            size="lg"
            className="group relative h-[64px] w-full overflow-hidden rounded-[24px] border-none bg-foreground text-[14px] font-bold uppercase tracking-[0.2em] text-background shadow-xl transition-all duration-300 active:scale-[0.97]"
          >
            <span className="relative z-10 flex items-center justify-center gap-3">
              Commencer l'aventure
              <ChevronRight
                size={20}
                strokeWidth={3}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </span>
          </Button>
          
          <button
            onClick={handleLogin}
            className="flex h-[56px] w-full items-center justify-center rounded-[24px] text-[13px] font-bold uppercase tracking-[0.15em] text-muted-foreground transition-all hover:text-foreground active:opacity-60"
          >
            J'ai déjà un compte
          </button>
        </motion.div>

        {/* Mentions légales discrètes */}
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ delay: 1.5 }}
          className="mt-8 text-[10px] font-medium uppercase tracking-[0.1em]"
        >
          Elite Financial © 2024 · Systèmes Sécurisés
        </motion.p>
      </main>
    </div>
  );
}
