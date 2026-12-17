'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { SplashCanvas } from '@/components/splash/SplashCanvas';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * Point d'entrée avec Splash Screen SKY VAULT.
 * Direction Artistique : Blanc Polaire, Cristal Liquide et Lumière Douce.
 */
export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    // Verrouillage du défilement pendant l'animation
    document.body.style.overflow = 'hidden';
    
    if (isFinished && !loading) {
      // Transition vers l'application
      const timer = setTimeout(() => {
        router.replace(user ? '/home' : '/welcome');
      }, 300);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isFinished, loading, user, router]);

  return (
    <main className="fixed inset-0 z-[2000] bg-[#F7FCFF] overflow-hidden touch-none select-none">
      <AnimatePresence mode="wait">
        {!isFinished ? (
          <motion.div
            key="splash"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            {/* Rendu 3D WebGL */}
            <SplashCanvas onComplete={() => setIsFinished(true)} />

            {/* Overlay Branding HTML (Haute Définition Typographique) */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <div className="mt-[240px] text-center space-y-3">
                {/* Nom de la Marque */}
                <motion.h1
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 3.5, duration: 1.2, ease: "easeOut" }}
                  className="text-4xl font-[1000] tracking-[-0.06em] text-[#168FFF] font-display"
                >
                  D3 ÉPARGNE<span className="text-[#65C9FF]">.</span>
                </motion.h1>

                {/* Slogan */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 3.8, duration: 1.2, ease: "easeOut" }}
                  className="text-[10px] font-black uppercase tracking-[0.4em] text-[#A5DFFF]"
                >
                  VOTRE ÉPARGNE, EN MOUVEMENT
                </motion.p>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="transition-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 bg-white z-[2001] pointer-events-none"
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
