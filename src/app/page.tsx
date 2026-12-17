
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { Logo } from '@/components/Logo';

type SplashStatus = 'blank' | 'drawing' | 'pause' | 'morph' | 'text' | 'exit';

export default function Page() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [status, setStatus] = useState<SplashStatus>('blank');

  useEffect(() => {
    const sequence = async () => {
      // 1. Écran blanc pur absolu
      await new Promise(r => setTimeout(r, 800));
      setStatus('drawing');
      
      // 2. Temps du tracé expert
      await new Promise(r => setTimeout(r, 2200));
      setStatus('pause');
      
      // 3. Pause contemplative
      await new Promise(r => setTimeout(r, 1000));
      setStatus('morph');
      
      // 4. Métamorphose vers D3
      await new Promise(r => setTimeout(r, 1000));
      setStatus('text');
      
      // 5. Finalisation et redirection
      if (!loading) {
        await new Promise(r => setTimeout(r, 1800));
        setStatus('exit');
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 1000);
      }
    };

    sequence();
  }, [loading, user, router]);

  const charVariants = {
    hidden: { opacity: 0, y: 10, filter: 'blur(10px)' },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        delay: i * 0.08,
        duration: 0.8,
        ease: [0.215, 0.61, 0.355, 1]
      }
    })
  };

  return (
    <div className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-white overflow-hidden">
      <AnimatePresence mode="wait">
        {status !== 'exit' && (
          <motion.div
            key="master-wrapper"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.8 } }}
            className="flex flex-col items-center justify-center w-full h-full"
          >
            <div className="relative flex items-center justify-center">
              
              {/* PHASES 1 & 2 : LE TRACÉ SOUVERAIN */}
              <AnimatePresence>
                {(status === 'drawing' || status === 'pause') && (
                  <motion.div
                    key="sketch-phase"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ 
                      scale: 0.7, 
                      opacity: 0, 
                      filter: 'blur(30px)',
                      transition: { duration: 0.9, ease: [0.4, 0, 0.2, 1] }
                    }}
                  >
                    <Logo size={140} status={status === 'drawing' ? 'drawing' : 'visible'} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* PHASES 3 & 4 : LA MÉTAMORPHOSE ET L'IDENTITÉ */}
              {(status === 'morph' || status === 'text') && (
                <motion.div 
                  className="flex items-center justify-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {/* Le D3 central émergeant du néant */}
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0, filter: 'blur(20px)' }}
                    animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-baseline"
                  >
                    <span className="text-8xl font-[1000] tracking-tighter text-neutral-900 leading-none">
                      D<span className="text-primary">3</span>
                    </span>

                    {/* Déploiement du texte ÉPARGNE */}
                    <AnimatePresence>
                      {status === 'text' && (
                        <motion.div className="flex ml-6 overflow-hidden">
                          {["É", "P", "A", "R", "G", "N", "E"].map((char, i) => (
                            <motion.span
                              key={i}
                              custom={i}
                              variants={charVariants}
                              initial="hidden"
                              animate="visible"
                              className="text-5xl font-[1000] tracking-tighter text-neutral-900"
                            >
                              {char}
                            </motion.span>
                          ))}
                          <motion.span
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 1.2, duration: 0.5 }}
                            className="ml-1 text-primary text-5xl font-black"
                          >
                            .
                          </motion.span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
              )}
            </div>

            {/* Slogan de bas de page ultra-discret */}
            <AnimatePresence>
              {status === 'text' && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 0.3, y: 0 }}
                  transition={{ delay: 1.5, duration: 1.2 }}
                  className="absolute bottom-12 text-center"
                >
                  <p className="text-[10px] font-black uppercase tracking-[0.8em] text-neutral-900">
                    SOVEREIGN WEALTH
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
