'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { Stage, STAGE_INDEX, IVORY, INK } from '../stage';

const SplashCanvas = dynamic(() => import('./SplashCanvas').then((m) => m.SplashCanvas), {
  ssr: false,
});

const EASE_EXPO: [number, number, number, number] = [0.76, 0, 0.24, 1];

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>('origin');
  const [isRedirecting, setIsRedirecting] = useState(false);

  const idx = STAGE_INDEX[stage];
  const letters = useMemo(() => 'D3 EPARGNE'.split(''), []);

  // Timeline d'animation
  useEffect(() => {
    if (reduceMotion) {
      setStage('ready');
      return;
    }

    const timeline: Array<[number, Stage]> = [
      [500, 'reveal'],
      [1500, 'identity'],
      [2500, 'signature'],
      [3500, 'ready'],
    ];
    const timers = timeline.map(([t, s]) => setTimeout(() => setStage(s), t));

    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  // Redirection avec gestion du délai de sortie WebGL
  useEffect(() => {
    if (stage !== 'ready' || loading) return;

    const startExit = setTimeout(() => {
      setStage('exit');
      
      // On laisse le temps à l'animation de sortie WebGL (FOV zoom) de se terminer
      const redirectTimer = setTimeout(() => {
        setIsRedirecting(true);
        // Délai de sécurité pour iPhone (permet au moteur de rendu de se mettre en pause)
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 150);
      }, 1000);

      return () => clearTimeout(redirectTimer);
    }, 400);

    return () => clearTimeout(startExit);
  }, [stage, loading, user, router]);

  const showTitle = idx >= STAGE_INDEX.identity;

  return (
    <AnimatePresence mode="wait">
      {!isRedirecting && (
        <motion.main
          key="splash-screen"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: EASE_EXPO }}
          className="fixed inset-0 z-[200] flex select-none touch-none flex-col items-center justify-center overflow-hidden"
          style={{ background: IVORY, color: INK }}
        >
          <SplashCanvas stage={stage} />

          <div className="relative z-10 flex flex-col items-center text-center">
            <h1
              aria-label="D3 EPARGNE"
              className="flex items-baseline font-black leading-none tracking-[-0.07em]"
              style={{ fontSize: 'clamp(2.2rem, 9vw, 7rem)' }}
            >
              {letters.map((l, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="inline-block overflow-hidden"
                  style={{ width: l === ' ' ? '0.25em' : undefined }}
                >
                  <motion.span
                    className="inline-block"
                    initial={{ y: '100%', rotate: 5 }}
                    animate={showTitle ? { y: '0%', rotate: 0 } : {}}
                    transition={{ duration: 0.8, delay: i * 0.03, ease: EASE_EXPO }}
                  >
                    {l === ' ' ? '\u00A0' : l}
                  </motion.span>
                </span>
              ))}
              <motion.span
                aria-hidden
                initial={{ scale: 0, opacity: 0 }}
                animate={showTitle ? { scale: 1, opacity: 1 } : {}}
                transition={{ delay: 0.7, type: 'spring', stiffness: 200, damping: 15 }}
                className="ml-[0.05em] inline-block text-[#FF9500]"
              >
                .
              </motion.span>
            </h1>

            {loading && idx >= STAGE_INDEX.signature && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-6 flex items-center gap-1"
              >
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-0.5 w-0.5 rounded-full bg-[#FF9500]"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: i * 0.15 }}
                  />
                ))}
              </motion.div>
            )}
          </div>

          <motion.div
            className="pointer-events-none absolute inset-0 z-30 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === 'exit' ? 1 : 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: EASE_EXPO }}
          />
        </motion.main>
      )}
    </AnimatePresence>
  );
}
