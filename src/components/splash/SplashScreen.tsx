'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { cn } from '@/lib/utils';
import { SplashCanvas } from './SplashCanvas';

type Stage = 'origin' | 'reveal' | 'identity' | 'signature' | 'ready' | 'exit';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const reduceMotion = useReducedMotion();
  const [stage, setStage] = useState<Stage>('origin');
  const [isRedirecting, setIsRedirecting] = useState(false);

  const title = "ELITE CORE";
  const letters = useMemo(() => title.split(""), []);

  useEffect(() => {
    if (reduceMotion) {
      setStage('ready');
      return;
    }

    const timeline = [
      { time: 500, next: 'reveal' as Stage },
      { time: 1400, next: 'identity' as Stage },
      { time: 2200, next: 'signature' as Stage },
      { time: 3000, next: 'ready' as Stage }
    ];

    const timers = timeline.map(step => 
      setTimeout(() => setStage(step.next), step.time)
    );

    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  useEffect(() => {
    if (stage === 'ready' && !loading) {
      const exitTimer = setTimeout(() => {
        setStage('exit');
        // On attend que l'animation 3D de sortie se termine avant de démonter et rediriger
        setTimeout(() => {
          setIsRedirecting(true);
          router.replace(user ? '/home' : '/welcome');
        }, 1200);
      }, 500);
      return () => clearTimeout(exitTimer);
    }
  }, [stage, loading, user, router]);

  return (
    <AnimatePresence>
      {!isRedirecting && (
        <motion.main
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-white select-none touch-none"
        >
          <SplashCanvas stage={stage} />

          <div className="relative z-10 flex flex-col items-center mt-32">
            <div className="h-40 flex flex-col items-center text-center">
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
                      delay: i * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "text-4xl font-[1000] tracking-tighter text-neutral-900",
                      letter === " " ? "mr-4" : ""
                    )}
                  >
                    {letter}
                    {i === letters.length - 1 && (
                      <motion.span 
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1, type: 'spring' }}
                        className="text-primary inline-block ml-0.5"
                      >.</motion.span>
                    )}
                  </motion.span>
                ))}
              </div>

              <AnimatePresence>
                {['signature', 'ready'].includes(stage) && (
                  <motion.div
                    initial={{ opacity: 0, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, filter: 'blur(0px)' }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, delay: 0.3 }}
                    className="flex flex-col items-center gap-10"
                  >
                    <p className="text-[11px] font-black uppercase tracking-[0.6em] text-neutral-400">
                      Sovereign Wealth Management
                    </p>
                    
                    {loading && (
                      <div className="flex items-center gap-3 opacity-30">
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
            animate={stage === 'ready' ? { opacity: 0.25 } : {}}
            className="absolute bottom-10 text-[8px] font-black uppercase tracking-[0.8em] text-neutral-900"
          >
            D3 ELITE · EST. 2024
          </motion.footer>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
