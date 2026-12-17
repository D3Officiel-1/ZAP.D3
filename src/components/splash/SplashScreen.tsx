'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence, useReducedMotion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { Stage, STAGE_INDEX, INK, IVORY } from '../stage';

// WebGL uniquement côté client
const SplashCanvas = dynamic(() => import('./SplashCanvas').then((m) => m.SplashCanvas), {
  ssr: false,
});

const EASE_EXPO: [number, number, number, number] = [0.76, 0, 0.24, 1];
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='.6'/></svg>\")";

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>('origin');
  const [isRedirecting, setIsRedirecting] = useState(false);

  const idx = STAGE_INDEX[stage];
  const letters = useMemo(() => 'ELITE CORE'.split(''), []);

  // Compteur 000 → 100
  const count = useMotionValue(0);
  const counter = useTransform(count, (v) => Math.round(v).toString().padStart(3, '0'));

  useEffect(() => {
    if (reduceMotion) {
      setStage('ready');
      count.set(100);
      return;
    }

    const controls = animate(count, 100, { duration: 4.5, ease: 'easeInOut' });
    const timeline: Array<[number, Stage]> = [
      [800, 'reveal'],
      [2000, 'identity'],
      [3200, 'signature'],
      [4500, 'ready'],
    ];
    const timers = timeline.map(([t, s]) => setTimeout(() => setStage(s), t));

    return () => {
      controls.stop();
      timers.forEach(clearTimeout);
    };
  }, [reduceMotion, count]);

  useEffect(() => {
    if (stage !== 'ready' || loading) return;

    let redirectTimer: ReturnType<typeof setTimeout>;
    const exitTimer = setTimeout(() => {
      setStage('exit');
      redirectTimer = setTimeout(() => {
        setIsRedirecting(true);
        router.replace(user ? '/home' : '/welcome');
      }, 1500);
    }, 800);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(redirectTimer);
    };
  }, [stage, loading, user, router]);

  const showTitle = idx >= STAGE_INDEX.identity;
  const showSignature = idx >= STAGE_INDEX.signature;

  return (
    <AnimatePresence>
      {!isRedirecting && (
        <motion.main
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex select-none touch-none flex-col items-center justify-end overflow-hidden"
          style={{ background: IVORY, color: INK }}
        >
          {/* Scène 3D */}
          <SplashCanvas stage={stage} />

          {/* Repères éditoriaux (coins) */}
          <motion.header
            initial={{ opacity: 0 }}
            animate={{ opacity: idx >= 1 ? 1 : 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-x-0 top-0 z-10 flex items-start justify-between px-6 pt-7 sm:px-10"
          >
            <span className="text-[10px] font-black uppercase tracking-[0.5em]">EC — 01</span>
            <motion.span className="font-mono text-[11px] font-bold tabular-nums tracking-[0.3em]">
              {counter}
            </motion.span>
          </motion.header>

          {/* Filet de progression */}
          <div className="absolute inset-x-6 top-14 z-10 h-px bg-black/10 sm:inset-x-10">
            <motion.div
              className="h-full origin-left bg-[#FF9500]"
              style={{ scaleX: useTransform(count, (v) => v / 100) }}
            />
          </div>

          {/* Titre : masques par lettre */}
          <div className="relative z-10 mb-28 flex flex-col items-center text-center sm:mb-32">
            <h1
              aria-label="ELITE CORE"
              className="flex items-baseline font-black leading-[0.85] tracking-[-0.07em]"
              style={{ fontSize: 'clamp(2.75rem, 10vw, 8.5rem)' }}
            >
              {letters.map((l, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="inline-block overflow-hidden pb-[0.08em]"
                  style={{ width: l === ' ' ? '0.28em' : undefined }}
                >
                  <motion.span
                    className="inline-block"
                    initial={{ y: '115%', rotate: 6 }}
                    animate={showTitle ? { y: '0%', rotate: 0 } : {}}
                    transition={{ duration: 1.1, delay: i * 0.05, ease: EASE_EXPO }}
                  >
                    {l === ' ' ? '\u00A0' : l}
                  </motion.span>
                </span>
              ))}
              <motion.span
                aria-hidden
                initial={{ scale: 0, opacity: 0 }}
                animate={showTitle ? { scale: 1, opacity: 1 } : {}}
                transition={{ delay: 0.9, type: 'spring', stiffness: 220, damping: 14 }}
                className="ml-[0.04em] inline-block text-[#FF9500]"
              >
                .
              </motion.span>
            </h1>

            <AnimatePresence>
              {showSignature && (
                <motion.div
                  initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
                  className="mt-6 flex flex-col items-center gap-5"
                >
                  <p className="text-[11px] font-black uppercase tracking-[0.7em] pl-[0.7em] text-black/60">
                    Sovereign Wealth Protocol
                  </p>

                  {loading && (
                    <div className="flex items-center gap-2">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="h-1.5 w-1.5 rounded-full bg-[#FF9500]"
                          animate={{ scale: [1, 1.8, 1], opacity: [0.3, 1, 0.3] }}
                          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.25 }}
                        />
                      ))}
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Pied de page */}
          <motion.footer
            initial={{ opacity: 0 }}
            animate={{ opacity: idx >= STAGE_INDEX.ready ? 0.45 : 0 }}
            transition={{ duration: 1 }}
            className="absolute inset-x-0 bottom-7 z-10 flex items-center justify-between px-6 text-[9px] font-black uppercase tracking-[0.55em] sm:px-10"
          >
            <span>D3 Quantum Core</span>
            <span>Vault Secured</span>
          </motion.footer>

          {/* Grain papier (inline, sans requête réseau) */}
          <div
            className="pointer-events-none absolute inset-0 z-20 opacity-[0.06] mix-blend-multiply"
            style={{ backgroundImage: GRAIN }}
          />

          {/* Voile de sortie : fondu vers le blanc pendant la plongée */}
          <motion.div
            className="pointer-events-none absolute inset-0 z-30 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === 'exit' ? 1 : 0 }}
            transition={{ duration: 1.1, delay: stage === 'exit' ? 0.35 : 0, ease: [0.4, 0, 0.2, 1] }}
          />
        </motion.main>
      )}
    </AnimatePresence>
  );
}
