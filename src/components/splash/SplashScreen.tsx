'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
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

  // Gestion de la timeline d'animation
  useEffect(() => {
    if (reduceMotion) {
      setStage('ready');
      return;
    }

    const timeline: Array<[number, Stage]> = [
      [600, 'reveal'],
      [1800, 'identity'],
      [2800, 'signature'],
      [4000, 'ready'],
    ];
    const timers = timeline.map(([t, s]) => setTimeout(() => setStage(s), t));

    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  // Redirection sécurisée après l'animation
  useEffect(() => {
    if (stage !== 'ready' || loading) return;

    let exitTimer: ReturnType<typeof setTimeout>;
    let redirectTimer: ReturnType<typeof setTimeout>;

    // Petit délai de confort avant l'exit
    const startExit = setTimeout(() => {
      setStage('exit');
      
      // On attend que l'animation "exit" du Canvas (zoom fov) se termine
      redirectTimer = setTimeout(() => {
        setIsRedirecting(true);
        // Utiliser une petite attente pour laisser React 19 finir ses rendus
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 50);
      }, 1200);
    }, 500);

    return () => {
      clearTimeout(startExit);
      clearTimeout(exitTimer);
      clearTimeout(redirectTimer);
    };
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
          className="fixed inset-0 z-[200] flex select-none touch-none flex-col items-center justify-center overflow-hidden"
          style={{ background: IVORY, color: INK }}
        >
          {/* Le Canvas reste monté jusqu'à la fin de la timeline */}
          <SplashCanvas stage={stage} />

          <div className="relative z-10 flex flex-col items-center text-center">
            <h1
              aria-label="D3 EPARGNE"
              className="flex items-baseline font-black leading-none tracking-[-0.07em]"
              style={{ fontSize: 'clamp(2.5rem, 10vw, 8rem)' }}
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
                    transition={{ duration: 1, delay: i * 0.04, ease: EASE_EXPO }}
                  >
                    {l === ' ' ? '\u00A0' : l}
                  </motion.span>
                </span>
              ))}
              <motion.span
                aria-hidden
                initial={{ scale: 0, opacity: 0 }}
                animate={showTitle ? { scale: 1, opacity: 1 } : {}}
                transition={{ delay: 0.8, type: 'spring', stiffness: 200, damping: 15 }}
                className="ml-[0.05em] inline-block text-[#FF9500]"
              >
                .
              </motion.span>
            </h1>

            {loading && idx >= STAGE_INDEX.signature && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-8 flex items-center gap-1.5"
              >
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="h-1 w-1 rounded-full bg-[#FF9500]"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.2, 1, 0.2] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </motion.div>
            )}
          </div>

          {/* Flash blanc final pour une transition fluide */}
          <motion.div
            className="pointer-events-none absolute inset-0 z-30 bg-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: stage === 'exit' ? 1 : 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE_EXPO }}
          />
        </motion.main>
      )}
    </AnimatePresence>
  );
}
