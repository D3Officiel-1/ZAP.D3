
'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';
import { cn } from '@/lib/utils';

type Stage = 'emergence' | 'formation' | 'reveal' | 'ready' | 'exit';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>('emergence');

  // Titre pour l'animation lettre par lettre
  const title = "ELITE CORE";
  const letters = useMemo(() => title.split(""), []);

  useEffect(() => {
    if (reduceMotion) {
      setStage('ready');
      return;
    }

    // Orchestration de la timeline cinématique
    const emergenceTimer = setTimeout(() => setStage('formation'), 600);
    const revealTimer = setTimeout(() => setStage('reveal'), 1400);
    const readyTimer = setTimeout(() => setStage('ready'), 2200);

    return () => {
      clearTimeout(emergenceTimer);
      clearTimeout(revealTimer);
      clearTimeout(readyTimer);
    };
  }, [reduceMotion]);

  useEffect(() => {
    // On attend la fin de la séquence visuelle ET le chargement Firebase
    if (stage === 'ready' && !loading) {
      const exitSequence = setTimeout(() => {
        setStage('exit');
        // Redirection après l'animation d'expansion finale
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 600);
      }, 400);

      return () => clearTimeout(exitSequence);
    }
  }, [stage, loading, user, router]);

  const springTransition = {
    type: 'spring',
    damping: 25,
    stiffness: 120,
    mass: 1,
  };

  return (
    <AnimatePresence>
      {stage !== 'exit' && (
        <motion.main
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-white select-none touch-none"
        >
          {/* FOND : Halos organiques et Onde de sortie */}
          <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.05, 0.08, 0.05],
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,hsl(var(--primary)/0.15)_0%,transparent_70%)]"
            />
            
            {/* Onde de contraction (Emergence) */}
            {stage === 'emergence' && (
              <motion.div
                initial={{ scale: 2, opacity: 0 }}
                animate={{ scale: 0.8, opacity: 0.2 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="w-[300px] h-[300px] rounded-full border border-primary/30" />
              </motion.div>
            )}
          </div>

          <div className="relative z-10 flex flex-col items-center">
            
            {/* LOGO : Formation avec profondeur et rotation subtile */}
            <motion.div
              initial={{ opacity: 0, scale: 0.4, rotateY: -30, z: -100 }}
              animate={
                stage !== 'emergence' 
                  ? { opacity: 1, scale: 1, rotateY: 0, z: 0 } 
                  : {}
              }
              transition={springTransition}
              className="mb-10 perspective-[1000px]"
            >
              <div className="relative">
                <Logo size={96} />
                
                {/* Halo de profondeur */}
                <motion.div 
                  animate={{ opacity: [0.2, 0.5, 0.2] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute -inset-4 bg-primary/10 blur-2xl rounded-full -z-10"
                />
              </div>
            </motion.div>

            {/* TYPOGRAPHIE : Révélation lettre par lettre */}
            <div className="h-28 flex flex-col items-center text-center">
              <div className="flex items-center mb-4">
                {letters.map((letter, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
                    animate={
                      stage === 'reveal' || stage === 'ready'
                        ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                        : {}
                    }
                    transition={{
                      duration: 0.5,
                      delay: i * 0.05,
                      ease: [0.215, 0.61, 0.355, 1],
                    }}
                    className={cn(
                      "text-4xl font-[1000] tracking-tighter text-neutral-900",
                      letter === " " ? "mr-3" : ""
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

              {/* SIGNATURE : Mouvement horizontal et fade */}
              <AnimatePresence>
                {(stage === 'reveal' || stage === 'ready') && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.8 }}
                    className="flex flex-col items-center gap-6"
                  >
                    <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-400">
                      Sovereign Environment
                    </p>

                    {/* Indicateur de chargement discret en cas d'attente Firebase */}
                    {loading && stage === 'ready' && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.4 }}
                        className="flex items-center gap-2"
                      >
                        {[0, 1, 2].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ scale: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }}
                            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                            className="w-1 h-1 rounded-full bg-primary"
                          />
                        ))}
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* FOOTER : Version système */}
          <motion.footer
            initial={{ opacity: 0 }}
            animate={stage === 'ready' ? { opacity: 0.2 } : {}}
            className="absolute bottom-[max(3rem,env(safe-area-inset-bottom))] flex flex-col items-center gap-2"
          >
            <span className="text-[8px] font-black uppercase tracking-[0.6em] text-neutral-900">
              Elite Financial Core · v4.2.0
            </span>
          </motion.footer>

          {/* ONDE DE TRANSITION FINALE */}
          <AnimatePresence>
            {stage === 'exit' && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 15, opacity: 1 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 z-[300] bg-white rounded-full flex items-center justify-center pointer-events-none"
              />
            )}
          </AnimatePresence>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
