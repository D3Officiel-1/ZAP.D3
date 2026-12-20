'use client';

import React, { useCallback, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, Plane, ShieldCheck, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useUser } from '@/firebase/auth/use-user';
import { Logo } from '@/components/Logo';
import { IOS_FONT, haptic } from '@/components/ios-ui';

/* =========================================================
   BIENVENUE — iOS 27
   Un aperçu de l'app, une promesse, deux actions.
   ========================================================= */

const EASE = [0.22, 1, 0.36, 1] as const;

export default function WelcomePage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (!loading && user) router.replace('/home');
  }, [user, loading, router]);

  // Les deux destinations sont préchargées : la navigation est instantanée
  useEffect(() => {
    router.prefetch('/auth/register');
    router.prefetch('/auth/login');
  }, [router]);

  const handleStart = useCallback(() => {
    router.push('/auth/register');
  }, [router]);

  const handleLogin = useCallback(() => {
    haptic('light');
    router.push('/auth/login');
  }, [router]);

  if (loading || user) return null;

  const rise = (delay: number) => ({
    initial: reduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { delay, duration: 0.7, ease: EASE },
  });

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-background px-6 pb-safe pt-safe text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col">
        {/* ---------- MARQUE ---------- */}
        <motion.header {...rise(0)} className="flex items-center gap-2.5 pt-5">
          <Logo size={34} status="visible" />
          <span className="text-[19px] font-bold tracking-[-0.02em]">
            D3 Épargne<span className="text-primary">.</span>
          </span>
        </motion.header>

        {/* ---------- APERÇU DE L'APP ---------- */}
        <section className="flex flex-1 items-center justify-center py-8" aria-hidden>
          <div className="relative h-[270px] w-full max-w-[320px]">
            {/* Carte du fond */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 0.55, y: 0, scale: 0.88 }}
              transition={{ delay: 0.15, duration: 0.8, ease: EASE }}
              className="absolute inset-x-0 top-0"
            >
              <GoalPreview icon={ShieldCheck} tint="#34C759" name="Fonds d'urgence" percent={85} />
            </motion.div>

            {/* Carte du milieu */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 30, scale: 0.94 }}
              animate={{ opacity: 0.8, y: 0, scale: 0.94 }}
              transition={{ delay: 0.3, duration: 0.8, ease: EASE }}
              className="absolute inset-x-0 top-[34px]"
            >
              <GoalPreview icon={Plane} tint="#5856D6" name="Voyage" percent={62} />
            </motion.div>

            {/* Carte principale */}
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.8, ease: EASE }}
              className="absolute inset-x-0 top-[78px]"
            >
              <motion.div
                animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                className="hero-card"
              >
                <div className="relative z-10 space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-[13px] font-medium text-white/70">Patrimoine total</p>
                      <p className="mt-1.5 flex items-baseline gap-1.5">
                        <span className="text-[34px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                          2 450 000
                        </span>
                        <span className="text-[15px] font-semibold text-white/60">FCFA</span>
                      </p>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                      <ArrowUpRight size={17} />
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[12px] text-white/70">
                      <span>Progression globale</span>
                      <span className="font-semibold tabular-nums text-white">68 %</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                      <motion.div
                        initial={{ width: reduceMotion ? '68%' : 0 }}
                        animate={{ width: '68%' }}
                        transition={{ delay: 1, duration: 1.2, ease: EASE }}
                        className="h-full rounded-full bg-accent"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ---------- PROMESSE & ACTIONS ---------- */}
        <main className="pb-6 text-center">
          <motion.div {...rise(0.7)} className="space-y-3">
            <h1 className="text-[40px] font-bold leading-[1.06] tracking-[-0.035em]">
              Bâtissez votre
              <br />
              <span className="text-primary">liberté.</span>
            </h1>
            <p className="mx-auto max-w-[300px] text-[17px] leading-snug text-muted-foreground">
              Des coffres pour chaque projet, un suivi clair et une épargne qui avance toute seule.
            </p>
          </motion.div>

          <motion.div {...rise(0.9)} className="mt-9 space-y-3">
            <Button size="lg" className="w-full" hapticIntensity="medium" onClick={handleStart}>
              Commencer <ChevronRight />
            </Button>
            <Button variant="tinted" size="lg" className="w-full" onClick={handleLogin}>
              J'ai déjà un compte
            </Button>
          </motion.div>
        </main>
      </div>
    </div>
  );
}

/** Ligne d'aperçu d'un coffre (illustration, non interactive). */
function GoalPreview({
  icon: Icon,
  tint,
  name,
  percent,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  tint: string;
  name: string;
  percent: number;
}) {
  return (
    <div className="card-apple flex items-center gap-3 px-4 py-3.5">
      <span
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] text-white"
        style={{ backgroundColor: tint }}
      >
        <Icon size={18} strokeWidth={2.2} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between">
          <p className="truncate text-[15px] font-semibold tracking-[-0.01em]">{name}</p>
          <p className="text-[13px] font-semibold tabular-nums text-muted-foreground">{percent} %</p>
        </div>
        <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[var(--fill)]">
          <div className="h-full rounded-full" style={{ width: `${percent}%`, backgroundColor: tint }} />
        </div>
      </div>
    </div>
  );
}