
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { Logo } from '@/components/Logo';

type SplashStatus = 'blank' | 'drawing' | 'pause' | 'morph' | 'text' | 'exit';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [status, setStatus] = useState<SplashStatus>('blank');

  useEffect(() => {
    // Séquence d'animation ultra-fluide
    const sequence = async () => {
      await new Promise(r => setTimeout(r, 600)); // Écran blanc
      setStatus('drawing');
      
      await new Promise(r => setTimeout(r, 2200)); // Temps du dessin
      setStatus('pause');
      
      await new Promise(r => setTimeout(r, 800));  // Pause marquée
      setStatus('morph');
      
      await new Promise(r => setTimeout(r, 600));  // Transformation en D
      setStatus('text');
      
      // Une fois le texte affiché, on attend que Firebase soit prêt
      if (!loading) {
        await new Promise(r => setTimeout(r, 1200));
        setStatus('exit');
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 800);
      }
    };

    sequence();
  }, [loading, user, router]);

  // Animation pour les lettres "3 EPARGNE"
  const textVariants = {
    hidden: { opacity: 0, x: -20, filter: 'blur(10px)' },
    visible: (i: number) => ({
      opacity: 1,
      x: 0,
      filter: 'blur(0px)',
      transition: {
        delay: i * 0.05,
        duration: 0.8,
        ease: [0.22, 1, 0.36, 1]
      }
    })
  };

  return (
    <AnimatePresence>
      {status !== 'exit' && (
        <motion.main
          key="splash-main"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-white overflow-hidden"
        >
          <div className="relative flex items-center justify-center">
            
            {/* Logo en mode dessin / morphing */}
            <AnimatePresence>
              {(status === 'drawing' || status === 'pause') && (
                <motion.div
                  key="logo-container"
                  exit={{ scale: 0.8, opacity: 0, filter: 'blur(20px)' }}
                  transition={{ duration: 0.6 }}
                >
                  <Logo size={120} status={status} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Texte final avec le D qui "émerge" du logo */}
            {(status === 'morph' || status === 'text') && (
              <motion.div 
                className="flex items-center"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {/* Le D Souverain */}
                <motion.span
                  initial={{ scale: 0.5, opacity: 0, filter: 'blur(10px)' }}
                  animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
                  transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                  className="text-7xl font-[1000] tracking-tighter text-neutral-900"
                >
                  D<span className="text-primary">3</span>
                </motion.span>

                {/* EPARGNE qui glisse sur le côté */}
                <AnimatePresence>
                  {status === 'text' && (
                    <motion.div className="flex ml-4">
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
                        transition={{ delay: 1 }}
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

          {/* Slogan discret à la fin */}
          <AnimatePresence>
            {status === 'text' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 0.3, y: 0 }}
                transition={{ delay: 1.2, duration: 1 }}
                className="absolute bottom-12 text-center"
              >
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-neutral-900">
                  Sovereign Wealth Core
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
