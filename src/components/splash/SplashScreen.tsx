
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';
import { cn } from '@/lib/utils';
import { SplashCanvas } from './SplashCanvas';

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

    // Timeline orchestrée pour la 3D et l'UI
    const timeline = [
      { time: 500, next: 'reveal' as Stage },     // Assemblage des particules
      { time: 1300, next: 'identity' as Stage },  // Révélation typographique
      { time: 1900, next: 'signature' as Stage }, // Signature finale
      { time: 2500, next: 'ready' as Stage }      // Fin de la séquence visuelle
    ];

    const timers = timeline.map(step => 
      setTimeout(() => setStage(step.next), step.time)
    );

    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  useEffect(() => {
    // Sortie vers l'application une fois la séquence et Firebase prêts
    if (stage === 'ready' && !loading) {
      const exitTimer = setTimeout(() => {
        setStage('exit');
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 800);
      }, 300);
      return () => clearTimeout(exitTimer);
    }
  }, [stage, loading, user, router]);

  return (
    <AnimatePresence>
      {stage !== 'exit' && (
        <motion.main
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-white dark:bg-neutral-950 select-none touch-none"
        >
          {/* Moteur 3D Temps Réel */}
          <SplashCanvas stage={stage} />

          <div className="relative z-10 flex flex-col items-center">
            {/* Logo avec physique Spring */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 30 }}
              animate={stage !== 'origin' ? { opacity: 1, scale: 1, y: 0 } : {}}
              transition={{
                type: 'spring',
                damping: 18,
                stiffness: 90,
                mass: 1,
              }}
              className="mb-14"
            >
              <div className="relative">
                <Logo size={100} />
                <motion.div 
                  animate={{ opacity: [0.1, 0.3, 0.1], scale: [1, 1.2, 1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute -inset-8 bg-primary/20 blur-3xl rounded-full -z-10"
                />
              </div>
            </motion.div>

            {/* Identité Typographique Animée */}
            <div className="h-36 flex flex-col items-center text-center">
              <div className="flex items-center mb-6">
                {letters.map((letter, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                    animate={
                      ['identity', 'signature', 'ready'].includes(stage)
                        ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                        : {}
                    }
                    transition={{
                      duration: 0.8,
                      delay: i * 0.07,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "text-4xl font-[1000] tracking-tighter text-neutral-900 dark:text-white",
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

              {/* Signature finale */}
              <AnimatePresence>
                {['signature', 'ready'].includes(stage) && (
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.2, delay: 0.3 }}
                    className="flex flex-col items-center gap-10"
                  >
                    <p className="text-[12px] font-black uppercase tracking-[0.6em] text-neutral-400">
                      Sovereign Wealth
                    </p>
                    
                    {loading && (
                      <div className="flex items-center gap-3 opacity-50">
                        {[0, 1, 2].map(i => (
                          <motion.div
                            key={i}
                            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.3 }}
                            className="w-1.5 h-1.5 rounded-full bg-primary"
                          />
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <motion.footer
            initial={{ opacity: 0 }}
            animate={stage === 'ready' ? { opacity: 0.4 } : {}}
            className="absolute bottom-[max(2.5rem,env(safe-area-inset-bottom))] text-[9px] font-black uppercase tracking-[0.8em] text-neutral-900 dark:text-white"
          >
            D3 ELITE · EST. 2024
          </motion.footer>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
