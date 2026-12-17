'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { SplashCanvas } from '@/components/splash/SplashCanvas';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

/**
 * Expérience "D3 Wallet" Premium - Point d'entrée synchronisé.
 * Orchestration : Portefeuille (0s) -> Ouverture (0.7s) -> Billets & Branding (1.6s) -> Fin (3.8s).
 */
export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();

  const [isFinished, setIsFinished] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const navigationStarted = useRef(false);

  // Verrouillage du scroll et de l'overscroll pendant l'expérience
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousOverscroll = document.body.style.overscrollBehavior;

    document.body.style.overflow = 'hidden';
    document.body.style.overscrollBehavior = 'none';

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.overscrollBehavior = previousOverscroll;
    };
  }, []);

  // Navigation automatique après l'animation ET vérification Firebase
  useEffect(() => {
    if (!isFinished || loading || navigationStarted.current) return;

    navigationStarted.current = true;
    setIsExiting(true);

    const timer = window.setTimeout(() => {
      router.replace(user ? '/home' : '/welcome');
    }, reduceMotion ? 0 : 600);

    return () => window.clearTimeout(timer);
  }, [isFinished, loading, user, router, reduceMotion]);

  return (
    <main
      className="fixed inset-0 z-[2000] overflow-hidden select-none touch-none bg-[#F7FCFF]"
      style={{
        height: '100dvh',
        width: '100%',
        WebkitUserSelect: 'none',
      }}
    >
      <AnimatePresence mode="sync">
        {!isExiting && (
          <motion.div
            key="d3-wallet-experience"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.01 }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 overflow-hidden"
          >
            {/* SCÈNE 3D WEBGL (Portefeuille & Billets) */}
            <div className="absolute inset-0">
              <SplashCanvas
                onComplete={() => setIsFinished(true)}
              />
            </div>

            {/* IDENTITÉ DE MARQUE HTML - Synchronisée avec la sortie des billets (1.6s) */}
            <div className="absolute inset-0 flex flex-col items-center justify-end pb-[20dvh] pointer-events-none">
              
              <motion.div
                initial={{ opacity: 0, y: 15, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  delay: reduceMotion ? 0 : 1.6, // Départ synchrone avec les billets
                  duration: 0.8,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="text-center px-6"
              >
                <h1
                  className="text-[clamp(32px,10vw,46px)] font-black tracking-[-0.07em] leading-none"
                  style={{
                    color: '#168FFF'
                  }}
                >
                  D3 ÉPARGNE
                  <span style={{ color: '#65C9FF' }}>.</span>
                </h1>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 2.0, duration: 0.6 }}
                  className="mt-4 text-[10px] font-bold uppercase text-[#86BFE5] tracking-[0.4em]"
                >
                  VOTRE ÉPARGNE, EN MOUVEMENT
                </motion.p>
              </motion.div>

            </div>

            {/* INDICATEUR DE SÉCURITÉ BAS DE PAGE */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              transition={{ delay: 2.8, duration: 1 }}
              className="absolute bottom-[max(34px,env(safe-area-inset-bottom))] left-0 right-0 flex justify-center"
            >
               <span className="text-[8px] font-black tracking-[0.35em] text-[#A7C8DD] uppercase">
                  Protection Financière Souveraine
                </span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TRANSITION FINALE BLANCHE (PURETÉ) */}
      <AnimatePresence>
        {isExiting && (
          <motion.div
            key="exit-veil"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-[2001] pointer-events-none bg-[#F7FCFF]"
          />
        )}
      </AnimatePresence>
    </main>
  );
}
