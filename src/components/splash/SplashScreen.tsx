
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

    // Orchestrated timeline for 3D and UI
    const timeline = [
      { time: 600, next: 'reveal' as Stage },
      { time: 1400, next: 'identity' as Stage },
      { time: 2100, next: 'signature' as Stage },
      { time: 2800, next: 'ready' as Stage }
    ];

    const timers = timeline.map(step => 
      setTimeout(() => setStage(step.next), step.time)
    );

    return () => timers.forEach(clearTimeout);
  }, [reduceMotion]);

  useEffect(() => {
    // Transition to app when visual sequence and Firebase are ready
    if (stage === 'ready' && !loading) {
      const exitTimer = setTimeout(() => {
        setStage('exit');
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 900);
      }, 400);
      return () => clearTimeout(exitTimer);
    }
  }, [stage, loading, user, router]);

  return (
    <AnimatePresence>
      {stage !== 'exit' && (
        <motion.main
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-white select-none touch-none"
        >
          {/* Real-time 3D Engine */}
          <SplashCanvas stage={stage} />

          <div className="relative z-10 flex flex-col items-center">
            {/* Logo with Spring physics */}
            <motion.div
              initial={{ opacity: 0, scale: 0.4, y: 40, rotateY: 90 }}
              animate={stage !== 'origin' ? { opacity: 1, scale: 1, y: 0, rotateY: 0 } : {}}
              transition={{
                type: 'spring',
                damping: 20,
                stiffness: 80,
                mass: 1.2,
                delay: 0.2
              }}
              className="mb-16"
            >
              <div className="relative">
                <Logo size={110} />
                <motion.div 
                  animate={{ opacity: [0.1, 0.4, 0.1], scale: [1, 1.3, 1] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="absolute -inset-10 bg-primary/25 blur-3xl rounded-full -z-10"
                />
              </div>
            </motion.div>

            {/* Animated Typographic Identity */}
            <div className="h-40 flex flex-col items-center text-center">
              <div className="flex items-center mb-8">
                {letters.map((letter, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 30, filter: 'blur(12px)' }}
                    animate={
                      ['identity', 'signature', 'ready'].includes(stage)
                        ? { opacity: 1, y: 0, filter: 'blur(0px)' }
                        : {}
                    }
                    transition={{
                      duration: 0.9,
                      delay: i * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={cn(
                      "text-5xl font-[1000] tracking-tighter text-neutral-900",
                      letter === " " ? "mr-5" : ""
                    )}
                  >
                    {letter}
                    {i === letters.length - 1 && (
                      <motion.span 
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.2, type: 'spring' }}
                        className="text-primary inline-block ml-0.5"
                      >.</motion.span>
                    )}
                  </motion.span>
                ))}
              </div>

              {/* Signature message */}
              <AnimatePresence>
                {['signature', 'ready'].includes(stage) && (
                  <motion.div
                    initial={{ opacity: 0, x: -30, filter: 'blur(8px)' }}
                    animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 1.4, delay: 0.4, ease: "easeOut" }}
                    className="flex flex-col items-center gap-12"
                  >
                    <p className="text-[13px] font-black uppercase tracking-[0.7em] text-neutral-400">
                      Sovereign Wealth Management
                    </p>
                    
                    {loading && (
                      <div className="flex items-center gap-4 opacity-40">
                        {[0, 1, 2].map(i => (
                          <motion.div
                            key={i}
                            animate={{ 
                              scale: [1, 1.8, 1], 
                              opacity: [0.3, 1, 0.3],
                              backgroundColor: ["#e5e5e5", "hsl(var(--primary))", "#e5e5e5"]
                            }}
                            transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.4 }}
                            className="w-2 h-2 rounded-full"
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
            animate={stage === 'ready' ? { opacity: 0.35 } : {}}
            className="absolute bottom-[max(2.5rem,env(safe-area-inset-bottom))] text-[10px] font-black uppercase tracking-[0.9em] text-neutral-900"
          >
            D3 ELITE · SOVEREIGN TECH
          </motion.footer>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
