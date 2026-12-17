'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { SplashCanvas } from '@/components/splash/SplashCanvas';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Page d'entrée de l'application gérant le nouveau Splash Screen AAA.
 * Séquence complète des Scènes 1 à 4.
 */
export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    // Verrouillage du scroll pendant l'intro
    document.body.style.overflow = 'hidden';
    
    if (isFinished && !loading) {
      // Transition finale vers l'app
      const timer = setTimeout(() => {
        router.replace(user ? '/home' : '/welcome');
      }, 800);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isFinished, loading, user, router]);

  return (
    <main className="fixed inset-0 z-[2000] bg-black overflow-hidden touch-none select-none">
      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <SplashCanvas onComplete={() => setIsFinished(true)} />
          </motion.div>
        ) : (
          <motion.div
            key="transition-out"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-[#050B18] z-[2001] pointer-events-none"
          />
        )}
      </AnimatePresence>
    </main>
  );
}
