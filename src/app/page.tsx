'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { SplashCanvas } from '@/components/splash/SplashCanvas';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';

/**
 * Point d'entrée avec Splash Screen SKY VAULT.
 * Direction Artistique : Blanc Polaire, Cristal Liquide et Lumière Douce.
 */
export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();

  const [isFinished, setIsFinished] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const navigationStarted = useRef(false);

  // Verrouillage du scroll et gestion du cycle de vie du body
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

  // Attendre la fin de l'animation ET le chargement Firebase
  useEffect(() => {
    if (!isFinished || loading || navigationStarted.current) return;

    navigationStarted.current = true;
    setIsExiting(true);

    const timer = window.setTimeout(() => {
      router.replace(user ? '/home' : '/welcome');
    }, reduceMotion ? 0 : 650);

    return () => window.clearTimeout(timer);
  }, [isFinished, loading, user, router, reduceMotion]);

  return (
    <main
      className="fixed inset-0 z-[2000] overflow-hidden select-none touch-none"
      style={{
        background: '#F7FCFF',
        height: '100dvh',
        width: '100%',
        WebkitUserSelect: 'none',
      }}
    >
      <AnimatePresence mode="sync">
        {!isExiting && (
          <motion.div
            key="sky-vault"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.025 }}
            transition={{
              duration: reduceMotion ? 0 : 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 overflow-hidden"
          >
            {/* FOND LUMINEUX */}
            <div className="absolute inset-0 bg-[#F7FCFF]" />

            {/* HALO SUPÉRIEUR DYNAMIQUE */}
            <motion.div
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: [0.3, 0.65, 0.4], scale: [0.9, 1.1, 1] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="absolute left-1/2 top-[22%] -translate-x-1/2"
              style={{
                width: 'min(85vw, 420px)',
                height: 'min(85vw, 420px)',
                background: 'radial-gradient(circle, rgba(101,201,255,0.19), rgba(101,201,255,0.04) 50%, transparent 72%)',
                filter: 'blur(25px)',
              }}
            />

            {/* SCÈNE 3D WEBGL */}
            <div className="absolute inset-0">
              <SplashCanvas
                onComplete={() => setIsFinished(true)}
              />
            </div>

            {/* IDENTITÉ DE MARQUE HTML (Précision Typographique) */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              {/* ESPACE RÉSERVÉ AU LOGO 3D (Optimisation Responsive) */}
              <div className="h-[min(65vw,320px)] w-full" />

              {/* TITRE INSTITUTIONNEL */}
              <motion.div
                initial={{ opacity: 0, y: 22, filter: 'blur(12px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                transition={{
                  delay: reduceMotion ? 0 : 3.15,
                  duration: 1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="text-center px-5"
              >
                <h1
                  className="text-[clamp(30px,9vw,43px)] font-black tracking-[-0.075em] leading-none"
                  style={{
                    background: 'linear-gradient(110deg, #168FFF 10%, #65C9FF 65%, #168FFF 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  D3 ÉPARGNE
                  <span style={{ color: '#65C9FF' }}>.</span>
                </h1>
              </motion.div>

              {/* SLOGAN SOUVERAIN */}
              <motion.p
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: reduceMotion ? 0 : 3.5,
                  duration: 0.9,
                }}
                className="mt-4 text-[9px] sm:text-[10px] font-bold uppercase text-[#86BFE5] tracking-[0.32em] text-center"
              >
                VOTRE ÉPARGNE, EN MOUVEMENT
              </motion.p>
            </div>

            {/* SIGNATURE BASSE DE SÉCURITÉ */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 4.1, duration: 1 }}
              className="absolute bottom-[max(34px,env(safe-area-inset-bottom))] left-0 right-0 flex justify-center"
            >
              <div className="flex items-center gap-2">
                <motion.div
                  animate={reduceMotion ? {} : { scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-1.5 h-1.5 rounded-full bg-[#65C9FF]"
                />
                <span className="text-[8px] font-semibold tracking-[0.3em] text-[#A7C8DD] uppercase">
                  L'avenir commence maintenant
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TRANSITION FINALE DE RÉVÉLATION */}
      <AnimatePresence>
        {isExiting && (
          <motion.div
            key="final-transition"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{
              duration: reduceMotion ? 0 : 0.65,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="absolute inset-0 z-[2001] pointer-events-none bg-white"
          >
            <div
              className="absolute inset-0"
              style={{
                background: 'radial-gradient(circle at 50% 45%, #E4F6FF 0%, #FFFFFF 65%)',
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
