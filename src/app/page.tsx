
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';
import { cn } from '@/lib/utils';
import { SplashCanvas } from '@/components/splash/SplashCanvas';

type Stage = 'origin' | 'reveal' | 'identity' | 'signature' | 'ready' | 'exit';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>('origin');

  const title = "ELITE CORE";
  const letters = useMemo(() => title.split(""), []);

  useEffect(() => {
    if (reduceMotion) {
      setStage('ready');
      return;
    }

    // Timeline cinématique orchestrée
    const timers = [
      setTimeout(() => setStage('reveal'), 500),    // Formation de la sphère
      setTimeout(() => setStage('identity'), 1200),  // Révélation du titre
      setTimeout(() => setStage('signature'), 1800), // Signature finale
      setTimeout(() => setStage('ready'), 2500)      // Prêt pour la transition
    ];

    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  useEffect(() => {
    // Transition de sortie une fois que tout est prêt (Animation + Firebase)
    if (stage === 'ready' && !loading) {
      const exitSequence = setTimeout(() => {
        setStage('exit');
        // Redirection après l'onde de choc 3D
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 800);
      }, 300);

      return () => clearTimeout(exitSequence);
    }
  }, [stage, loading, user, router]);

  return (
    <AnimatePresence>
      {stage !== 'exit' && (
        <motion.main
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-white dark:bg-neutral-950 select-none touch-none"
        >
          {/* Moteur 3D WebGL */}
          <SplashCanvas stage={stage} />

          <div className="relative z-10 flex flex-col items-center">
            {/* Logo avec profondeur Spring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              animate={
                stage !== 'origin' 
                  ? { opacity: 1, scale: 1, y: 0 } 
                  : {}
              }
              transition={{
                type: 'spring',
                damping: 20,
                stiffness: 100,
                mass: 1,
              }}
              className="mb-12"
            >
              <div className="relative">
                <Logo size={100} />
                <motion.div 
                  animate={{ opacity: [0.3, 0.6, 0.3], scale: [1, 1.1, 1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -inset-6 bg-primary/20 blur-3xl rounded-full -z-10"
                />
              </div>
            </motion.div>

            {/* Identité Typographique */}
            <div className="h-32 flex flex-col items-center text-center text-neutral-900 dark:text-white">
              <div className="flex items-center mb-5">
                {letters.map((letter, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 15, filter: 'blur(8px)' }}
                    animate={
                      stage === 'identity' || stage === 'signature' || stage === 'ready'
                        ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                        : {}
                    }
                    transition={{
                      duration: 0.6,
                      delay: i * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "text-4xl font-[1000] tracking-tighter",
                      letter === " " ? "mr-4" : ""
                    )}
                  >
                    {letter}
                    {i === letters.length - 1 && (
                      <motion.span 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-primary"
                      >.</motion.span>
                    )}
                  </motion.span>
                ))}
              </div>

              {/* Signature avec mouvement fluide */}
              <AnimatePresence>
                {(stage === 'signature' || stage === 'ready') && (
                  <motion.div
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1, delay: 0.5 }}
                    className="flex flex-col items-center gap-8"
                  >
                    <p className="text-[11px] font-black uppercase tracking-[0.5em] text-neutral-400">
                      Sovereign Finance
                    </p>

                    {/* État Firebase discret */}
                    {loading && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        className="flex items-center gap-3"
                      >
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ scale: [1, 1.6, 1], opacity: [0.4, 1, 0.4] }}
                            transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.25 }}
                            className="w-1.5 h-1.5 rounded-full bg-primary"
                          />
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Version Système */}
          <motion.footer
            initial={{ opacity: 0 }}
            animate={stage === 'ready' ? { opacity: 0.3 } : {}}
            className="absolute bottom-[max(3rem,env(safe-area-inset-bottom))] text-[9px] font-black uppercase tracking-[0.6em] text-neutral-900 dark:text-white"
          >
            Elite Financial Core · v4.2.0
          </motion.footer>

          {/* Onde de transition finale */}
          <AnimatePresence>
            {stage === 'exit' && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 18, opacity: 1 }}
                transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 z-[300] bg-white dark:bg-neutral-950 rounded-full flex items-center justify-center pointer-events-none"
              />
            )}
          </AnimatePresence>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
