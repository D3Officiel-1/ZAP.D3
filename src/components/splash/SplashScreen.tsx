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

const EASE_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>('origin');
  const [isRedirecting, setIsRedirecting] = useState(false);

  const idx = STAGE_INDEX[stage];
  const letters = useMemo(() => 'D3 EPARGNE'.split(''), []);

  // Timeline d'animation cinématique
  useEffect(() => {
    if (reduceMotion) {
      setStage('ready');
      return;
    }

    const timeline: Array<[number, Stage]> = [
      [300, 'reveal'],
      [1200, 'identity'],
      [2200, 'signature'],
      [3200, 'ready'],
    ];
    const timers = timeline.map(([t, s]) => setTimeout(() => setStage(s), t));

    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  // Redirection fluide après l'animation 3D
  useEffect(() => {
    if (stage !== 'ready' || loading) return;

    const startExit = setTimeout(() => {
      setStage('exit');
      
      const redirectTimer = setTimeout(() => {
        setIsRedirecting(true);
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 100);
      }, 900);

      return () => clearTimeout(redirectTimer);
    }, 500);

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
          transition={{ duration: 0.8, ease: EASE_EXPO }}
          className="fixed inset-0 z-[200] flex select-none touch-none flex-col items-center justify-center overflow-hidden bg-white"
          style={{ color: INK }}
        >
          {/* Moteur 3D Ultra Stylé */}
          <SplashCanvas stage={stage} />

          {/* Interface Typographique Minimale */}
          <div className="relative z-10 flex flex-col items-center text-center">
            <h1
              aria-label="D3 EPARGNE"
              className="flex items-baseline font-[1000] leading-none tracking-[-0.08em]"
              style={{ fontSize: 'clamp(2.5rem, 10vw, 8rem)' }}
            >
              {letters.map((l, i) => (
                <span
                  key={i}
                  aria-hidden
                  className="inline-block overflow-hidden"
                  style={{ width: l === ' ' ? '0.3em' : undefined }}
                >
                  <motion.span
                    className="inline-block"
                    initial={{ y: '110%' }}
                    animate={showTitle ? { y: '0%' } : {}}
                    transition={{ duration: 1.2, delay: i * 0.04, ease: EASE_EXPO }}
                  >
                    {l === ' ' ? '\u00A0' : l}
                  </motion.span>
                </span>
              ))}
              <motion.span
                aria-hidden
                initial={{ scale: 0, opacity: 0 }}
                animate={showTitle ? { scale: 1, opacity: 1 } : {}}
                transition={{ delay: 1, type: 'spring', stiffness: 200, damping: 20 }}
                className="ml-[0.05em] inline-block text-primary"
              >
                .
              </motion.span>
            </h1>

            {/* Indicateur de chargement minimaliste */}
            {loading && idx >= STAGE_INDEX.signature && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 flex items-center gap-1.5"
              >
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-1 w-1 rounded-full bg-primary"
                    animate={{ scale: [1, 1.6, 1], opacity: [0.2, 1, 0.2] }}
                    transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </motion.div>
            )}
          </div>

          {/* Flash blanc final de transition */}
          <motion.div
            className="pointer-events-none absolute inset-0 z-30 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === 'exit' ? 1 : 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: 'easeInOut' }}
          />
        </motion.main>
      )}
    </AnimatePresence>
  );
}
