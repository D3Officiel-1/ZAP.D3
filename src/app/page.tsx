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

  const [stage, setStage] = useState<'emergence' | 'formation' | 'reveal' | 'ready' | 'exit'>('emergence');

  useEffect(() => {
    if (reduceMotion) {
      setStage('ready');
      return;
    }

    // Séquence temporelle cinématique
    const t1 = setTimeout(() => setStage('formation'), 400);
    const t2 = setTimeout(() => setStage('reveal'), 1100);
    const t3 = setTimeout(() => setStage('ready'), 1700);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [reduceMotion]);

  useEffect(() => {
    // On attend que la séquence visuelle soit prête ET que Firebase ait fini de charger
    if (stage === 'ready' && !loading) {
      const exitTimer = setTimeout(() => {
        setStage('exit');
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 600); // Durée de l'onde de transition
      }, 300); // Pause dramatique finale

      return () => clearTimeout(exitTimer);
    }
  }, [stage, loading, user, router]);

  const springTransition = {
    type: 'spring' as const,
    damping: 20,
    stiffness: 100,
    mass: 1,
  };

  return (
    <AnimatePresence>
      {stage !== 'exit' && (
        <motion.main
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(20px)', scale: 1.05 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-white select-none touch-none"
        >
          {/* 01 - ÉMERGENCE & ONDE DE TRANSITION */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={
              stage === 'emergence' 
                ? { scale: 1, opacity: 0.2 } 
                : stage === 'exit' 
                ? { scale: 15, opacity: 0 } 
                : { scale: 1.2, opacity: 0.05 }
            }
            transition={{ duration: 1.5, ease: "easeOut" }}
            className="absolute inset-0 -z-10 flex items-center justify-center"
          >
            <div 
              className="w-[400px] h-[400px] rounded-full"
              style={{
                background: 'radial-gradient(circle, hsl(var(--primary)) 0%, transparent 70%)',
              }}
            />
          </motion.div>

          <div className="relative flex flex-col items-center">
            
            {/* 02 - FORMATION DU LOGO */}
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 20, filter: 'blur(10px)' }}
              animate={
                stage !== 'emergence' 
                  ? { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' } 
                  : {}
              }
              transition={springTransition}
              className="mb-10 relative"
            >
              <Logo size={96} />
              
              {/* Reflet orbital discret */}
              {stage === 'formation' && (
                <motion.div
                  initial={{ rotate: 0, opacity: 0 }}
                  animate={{ rotate: 360, opacity: [0, 1, 0] }}
                  transition={{ duration: 1, ease: "linear" }}
                  className="absolute -inset-4 border-t-2 border-primary rounded-full pointer-events-none"
                />
              )}
            </motion.div>

            {/* 03 - SIGNATURE ELITE CORE */}
            <div className="text-center overflow-hidden h-24">
              <AnimatePresence>
                {(stage === 'reveal' || stage === 'ready') && (
                  <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-4"
                  >
                    <h1 className="text-neutral-900 text-4xl font-[1000] tracking-tighter">
                      ELITE CORE<span className="text-primary">.</span>
                    </h1>
                    
                    <div className="flex flex-col items-center gap-6">
                      <motion.p 
                        initial={{ opacity: 0, letterSpacing: '0.2em' }}
                        animate={{ opacity: 1, letterSpacing: '0.4em' }}
                        transition={{ duration: 1.2, delay: 0.2 }}
                        className="text-[10px] font-black uppercase text-neutral-400"
                      >
                        Sovereign Environment
                      </motion.p>
                      
                      {/* Indicateur de chargement si Firebase est lent */}
                      {loading && stage === 'ready' && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.4 }}
                          className="flex items-center gap-2 h-1"
                        >
                          {[0, 1, 2].map((i) => (
                            <motion.span
                              key={i}
                              animate={{ opacity: [0.2, 1, 0.2] }}
                              transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                              className="w-1 h-1 rounded-full bg-primary"
                            />
                          ))}
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Footer - Identité de sortie */}
          <motion.footer 
            initial={{ opacity: 0 }}
            animate={stage === 'ready' ? { opacity: 0.2 } : {}}
            className="absolute bottom-[max(3rem,env(safe-area-inset-bottom))]"
          >
            <span className="text-[8px] font-black uppercase tracking-[0.5em] text-neutral-900">
              Personal Finance · Core v4.2
            </span>
          </motion.footer>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
