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
      { time: 800, next: 'reveal' as Stage },
      { time: 2000, next: 'identity' as Stage },
      { time: 3200, next: 'signature' as Stage },
      { time: 4500, next: 'ready' as Stage }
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
        setTimeout(() => {
          setIsRedirecting(true);
          router.replace(user ? '/home' : '/welcome');
        }, 1500);
      }, 800);
      return () => clearTimeout(exitTimer);
    }
  }, [stage, loading, user, router]);

  return (
    <AnimatePresence>
      {!isRedirecting && (
        <motion.main
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden bg-[#070809] select-none touch-none"
        >
          {/* Moteur 3D Ultra-Stylisé */}
          <SplashCanvas stage={stage} />

          {/* Interface Typographique Cinématique */}
          <div className="relative z-10 flex flex-col items-center mt-40">
            <div className="h-48 flex flex-col items-center text-center">
              <div className="flex items-center mb-8">
                {letters.map((letter, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 40, filter: 'blur(20px)', scale: 0.8 }}
                    animate={
                      ['identity', 'signature', 'ready', 'exit'].includes(stage)
                        ? { opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }
                        : {}
                    }
                    transition={{
                      duration: 1.4,
                      delay: i * 0.08,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                    className={cn(
                      "text-5xl font-[1000] tracking-[-0.08em] text-white drop-shadow-[0_0_30px_rgba(255,149,0,0.3)]",
                      letter === " " ? "mr-6" : ""
                    )}
                  >
                    {letter}
                    {i === letters.length - 1 && (
                      <motion.span 
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 1.8, type: 'spring', stiffness: 200 }}
                        className="text-primary inline-block ml-1"
                      >.</motion.span>
                    )}
                  </motion.span>
                ))}
              </div>

              <AnimatePresence>
                {['signature', 'ready', 'exit'].includes(stage) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, filter: 'blur(10px)' }}
                    animate={{ opacity: 0.6, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 1.5, delay: 0.5 }}
                    className="flex flex-col items-center gap-12"
                  >
                    <p className="text-[12px] font-black uppercase tracking-[0.8em] text-primary/80">
                      Sovereign Wealth Protocol
                    </p>
                    
                    {loading && (
                      <div className="flex items-center gap-4 opacity-40">
                        {[0, 1, 2].map(i => (
                          <motion.div
                            key={i}
                            animate={{ 
                              scale: [1, 2, 1], 
                              opacity: [0.2, 0.8, 0.2],
                              backgroundColor: ["#FF9500", "#FFFFFF", "#FF9500"]
                            }}
                            transition={{ duration: 2, repeat: Infinity, delay: i * 0.4 }}
                            className="w-1 h-1 rounded-full"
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
            animate={stage === 'ready' ? { opacity: 0.15 } : {}}
            className="absolute bottom-12 text-[9px] font-black uppercase tracking-[1em] text-white"
          >
            D3 QUANTUM CORE · VAULT SECURED
          </motion.footer>

          {/* Effet de grain de film pour le style "Ultra Stylé" */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay" />
        </motion.main>
      )}
    </AnimatePresence>
  );
}
