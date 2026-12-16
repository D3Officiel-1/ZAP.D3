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
    // Délai minimal pour laisser l'animation d'entrée s'exprimer
    const timer = window.setTimeout(
      () => setAnimationComplete(true),
      reduceMotion ? 100 : 1600
    );

    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  useEffect(() => {
    // Redirection après l'animation et le chargement Firebase
    if (!animationComplete || loading) return;

    setExiting(true);

    const timer = window.setTimeout(() => {
      router.replace(user ? '/home' : '/welcome');
    }, reduceMotion ? 0 : 400);

    return () => window.clearTimeout(timer);
  }, [animationComplete, loading, user, router, reduceMotion]);

  const springTransition = {
    type: 'spring' as const,
    damping: 25,
    stiffness: 120,
    mass: 0.8,
  };

  return (
    <AnimatePresence>
      {!exiting && (
        <motion.main
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ 
            opacity: 0, 
            scale: reduceMotion ? 1 : 1.015,
            filter: reduceMotion ? 'none' : 'blur(10px)'
          }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-white dark:bg-neutral-950 select-none touch-none"
        >
          <div className="relative flex flex-col items-center">
            
            {/* Halo radial organique */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 0.05, scale: 1 }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute inset-0 -z-10 w-[400px] h-[400px] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              style={{
                background: 'radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)',
              }}
            />

            {/* Logo - Animation Spring Minimaliste */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={reduceMotion ? { duration: 0 } : { ...springTransition, delay: 0.1 }}
              className="mb-8"
            >
              <Logo size={88} />
            </motion.div>

            {/* Branding */}
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.4 }}
              className="text-center space-y-3"
            >
              <h1 className="text-neutral-900 dark:text-white text-3xl font-[1000] tracking-tighter">
                ELITE CORE<span className="text-primary">.</span>
              </h1>
              
              <div className="flex flex-col items-center gap-6">
                <p className="text-[9px] font-black uppercase tracking-[0.4em] text-neutral-400">
                  Système de Protection Financière
                </p>
                
                {/* Indicateur de chargement subtil */}
                <div className="flex flex-col items-center gap-3">
                  <div className="flex items-center gap-2 h-1">
                    {[0, 1, 2].map((i) => (
                      <motion.span
                        key={i}
                        animate={reduceMotion ? {} : {
                          opacity: [0.2, 1, 0.2],
                          scale: [0.9, 1.1, 0.9]
                        }}
                        transition={{
                          duration: 1.4,
                          repeat: Infinity,
                          delay: i * 0.2,
                          ease: "easeInOut"
                        }}
                        className="w-1.5 h-1.5 rounded-full bg-primary"
                      />
                    ))}
                  </div>
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.4 }}
                    transition={{ delay: 1 }}
                    className="text-[8px] font-bold uppercase tracking-[0.2em] text-neutral-400"
                  >
                    {loading ? "Authentification" : "Accès autorisé"}
                  </motion.span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Footer respectant la Safe Area */}
          <motion.footer 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.2 }}
            transition={{ delay: 1.2 }}
            className="absolute bottom-[max(3rem,env(safe-area-inset-bottom))]"
          >
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-900 dark:text-white">
              Sovereign Environment
            </span>
          </motion.footer>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
