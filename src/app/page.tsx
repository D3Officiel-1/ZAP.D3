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
      // 1. Écran blanc pur initial
      await new Promise(r => setTimeout(r, 600));
      setStatus('drawing');
      
      // 2. Durée du dessin ligne par ligne
      await new Promise(r => setTimeout(r, 2200));
      setStatus('pause');
      
      // 3. Pause marquée
      await new Promise(r => setTimeout(r, 800));
      setStatus('morph');
      
      // 4. Métamorphose vers D3
      await new Promise(r => setTimeout(r, 800));
      setStatus('text');
      
      // 5. Redirection une fois Firebase prêt
      if (!loading) {
        await new Promise(r => setTimeout(r, 1500));
        setStatus('exit');
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 800);
      }
    };

    sequence();
  }, [loading, user, router]);

  const textVariants = {
    hidden: { opacity: 0, x: -15, filter: 'blur(8px)' },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      filter: 'blur(0px)',
      transition: {
        delay: i * 0.08,
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1]
      }
    })
  };

  return (
    <div className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-white overflow-hidden">
      <AnimatePresence mode="wait">
        {status !== 'exit' && (
          <motion.div
            key="content-wrapper"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center"
          >
            <div className="relative flex items-center justify-center">
              
              {/* PHASE 1 & 2: DESSIN DU LOGO */}
              <AnimatePresence>
                {(status === 'drawing' || status === 'pause') && (
                  <motion.div
                    key="drawing-logo"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ 
                      scale: 0.8, 
                      opacity: 0, 
                      filter: 'blur(20px)',
                      transition: { duration: 0.6, ease: "easeInOut" }
                    }}
                  >
                    <Logo size={120} status={status === 'drawing' ? 'drawing' : 'visible'} />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* PHASE 3 & 4: MÉTAMORPHOSE ET TEXTE */}
              {(status === 'morph' || status === 'text') && (
                <motion.div 
                  className="flex items-center"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {/* Le D Souverain émergeant de la métamorphose */}
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0, filter: 'blur(15px)' }}
                    animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                    transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                    className="text-7xl font-[1000] tracking-tighter text-neutral-900"
                  >
                    D<span className="text-primary">3</span>
                  </motion.span>

                  {/* Apparition du texte ÉPARGNE */}
                  <AnimatePresence>
                    {status === 'text' && (
                      <motion.div className="flex ml-5">
                        {["É", "P", "A", "R", "G", "N", "E"].map((char, i) => (
                          <motion.span
                            key={i}
                            custom={i}
                            variants={textVariants}
                            initial="hidden"
                            animate="visible"
                            className="text-4xl font-[1000] tracking-tighter text-neutral-900"
                          >
                            {char}
                          </motion.span>
                        ))}
                        <motion.span
                          initial={{ opacity: 0, scale: 0 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ delay: 1.2 }}
                          className="ml-1 text-primary text-4xl font-black"
                        >
                          .
                        </motion.span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>

            {/* Slogan final discret */}
            <AnimatePresence>
              {status === 'text' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 0.25, y: 0 }}
                  transition={{ delay: 1.4, duration: 1 }}
                  className="absolute bottom-16 text-center"
                >
                  <p className="text-[9px] font-black uppercase tracking-[0.6em] text-neutral-900">
                    Sovereign Wealth Core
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
