'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { useUser } from '@/firebase/auth/use-user';
import { Logo } from '@/components/Logo';
import { IOS_FONT } from '@/components/ios-ui';

/* =========================================================
   ÉCRAN D'ENTRÉE — iOS 27
   Logo, nom, une respiration, puis redirection.
   ========================================================= */

const MIN_DURATION = 2800; // durée minimale d'affichage (ms)
const EXIT_DURATION = 500; // fondu de sortie (ms)

export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();

  const [minElapsed, setMinElapsed] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  // Immersion totale : pas de défilement pendant l'écran d'entrée
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  // Durée minimale d'affichage
  useEffect(() => {
    const t = setTimeout(() => setMinElapsed(true), reduceMotion ? 500 : MIN_DURATION);
    return () => clearTimeout(t);
  }, [reduceMotion]);

  // On part dès que la durée minimale est écoulée ET que l'état de connexion est connu
  useEffect(() => {
    if (!minElapsed || loading) return;
    setIsExiting(true);
    const t = setTimeout(() => router.replace(user ? '/home' : '/welcome'), reduceMotion ? 0 : EXIT_DURATION);
    return () => clearTimeout(t);
  }, [minElapsed, loading, user, router, reduceMotion]);

  return (
    <main
      className="fixed inset-0 z-[2000] flex select-none items-center justify-center overflow-hidden bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <motion.div
        animate={isExiting ? { opacity: 0, scale: 1.03 } : { opacity: 1, scale: 1 }}
        transition={{ duration: EXIT_DURATION / 1000, ease: [0.4, 0, 1, 1] }}
        className="flex flex-col items-center"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Logo size={128} status="drawing" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduceMotion ? 0 : 1.2, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-10 text-center"
        >
          <h1 className="text-[30px] font-bold tracking-[-0.03em]">
            D3 Épargne<span className="text-primary">.</span>
          </h1>
          <p className="mt-1.5 text-[15px] text-muted-foreground">Épargne intelligente</p>
        </motion.div>
      </motion.div>

      {/* Indicateur discret */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: isExiting ? 0 : 1 }}
        transition={{ delay: isExiting ? 0 : 2, duration: 0.6 }}
        className="absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom,0px)+40px)] flex justify-center"
        aria-hidden
      >
        <div className="h-1 w-12 overflow-hidden rounded-full bg-[var(--fill)]">
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full rounded-full bg-primary/50"
          />
        </div>
      </motion.div>
    </main>
  );
}