'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();

  const [animationComplete, setAnimationComplete] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    // Délai minimal pour laisser l'animation d'entrée s'exprimer (sensation iOS)
    const timer = window.setTimeout(
      () => setAnimationComplete(true),
      reduceMotion ? 100 : 1800
    );

    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    // On ne redirige que si l'animation minimale est finie ET que Firebase a fini de charger
    if (!animationComplete || loading) return;

    setExiting(true);

    const timer = window.setTimeout(() => {
      // replace pour éviter de revenir sur le splash avec le bouton retour
      router.replace(user ? '/home' : '/welcome');
    }, reduceMotion ? 0 : 400);

    return () => window.clearTimeout(timer);
  }, [animationComplete, loading, user, router, reduceMotion]);

  const springConfig = {
    type: 'spring',
    damping: 25,
    stiffness: 120,
  };

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ 
            opacity: 0, 
            scale: reduceMotion ? 1 : 1.02,
            filter: reduceMotion ? 'none' : 'blur(10px)'
          }}
          transition={{ duration: reduceMotion ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-white select-none touch-none"
        >
          <div className="relative flex flex-col items-center">
            
            {/* Halo diffus presque imperceptible */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 0.03, scale: 1 }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute inset-0 bg-primary blur-[100px] rounded-full -z-10"
            />

            {/* Logo - Animation Spring Naturelle */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={reduceMotion ? { duration: 0 } : { ...springConfig, delay: 0.1 }}
              className="mb-10"
            >
              <Logo size={92} />
            </motion.div>

            {/* Branding - Apparition élégante */}
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
              className="text-center space-y-3"
            >
              <h1 className="text-neutral-900 text-3xl font-[1000] tracking-tighter">
                ELITE CORE<span className="text-primary">.</span>
              </h1>
              
              <div className="flex flex-col items-center gap-6">
                <p className="text-[9px] font-black uppercase tracking-[0.4em] text-neutral-400">
                  Système de Protection Financière
                </p>
                
                {/* Indicateur de chargement minimaliste synchronisé */}
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-1.5 h-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={reduceMotion ? {} : {
                          opacity: [0.2, 1, 0.2],
                          scale: [0.9, 1.1, 0.9]
                        }}
                        transition={{
                          duration: 1.2,
                          repeat: Infinity,
                          delay: i * 0.15,
                          ease: "easeInOut"
                        }}
                        className="w-1 h-1 rounded-full bg-primary"
                      />
                    ))}
                  </div>
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    transition={{ delay: 1 }}
                    className="text-[8px] font-bold uppercase tracking-[0.2em] text-neutral-400"
                  >
                    {loading ? "Vérification des accès" : "Accès autorisé"}
                  </motion.span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Footer de sécurité discret */}
          <motion.footer 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.15 }}
            transition={{ delay: 1.2 }}
            className="absolute bottom-12"
          >
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-900">
              Sovereign Environment
            </span>
          </motion.footer>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
