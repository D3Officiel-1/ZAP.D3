'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { Logo } from '@/components/Logo';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * EntryPage - Version Signature "Elite Financial".
 * Une entrée en matière minimaliste, prestigieuse et fluide.
 */
export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Verrouillage du défilement pour une immersion totale
    document.body.style.overflow = 'hidden';
    
    // Chronologie de l'expérience : 
    // 1. Dessin du logo (0s -> 2s)
    // 2. Apparition du texte (1.2s -> 2.2s)
    // 3. Pause contemplative (2.2s -> 3.2s)
    // 4. Lancement de la sortie (3.2s)
    
    const timer = setTimeout(() => {
      if (!loading) {
        setIsExiting(true);
        
        // Navigation vers la destination appropriée
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 800);
      }
    }, 3200);

    return () => {
      document.body.style.overflow = 'unset';
      clearTimeout(timer);
    };
  }, [user, loading, router]);

  return (
    <main className="fixed inset-0 z-[2000] flex items-center justify-center bg-white overflow-hidden select-none">
      <div className="relative flex flex-col items-center">
        {/* Le Logo "Elite" - Ancre visuelle centrale */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ 
            duration: 1.2, 
            ease: [0.22, 1, 0.36, 1] 
          }}
        >
          <Logo size={140} status="drawing" />
        </motion.div>
        
        {/* Marquage Branding - Apparaît en fondu sous le logo */}
        <div className="absolute top-full mt-12 w-max">
          <AnimatePresence>
            {!isExiting && (
              <motion.div
                key="branding-elite"
                initial={{ opacity: 0, y: 12, filter: 'blur(10px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ 
                  opacity: 0, 
                  y: -10, 
                  filter: 'blur(12px)',
                  transition: { duration: 0.6, ease: "easeIn" } 
                }}
                transition={{ 
                  delay: 1.4, 
                  duration: 0.9, 
                  ease: [0.23, 1, 0.32, 1] 
                }}
                className="text-center"
              >
                <h1 className="text-[28px] font-[1000] tracking-[-0.04em] text-neutral-900 uppercase">
                  D3 ÉPARGNE<span className="text-primary">.</span>
                </h1>
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-300 mt-2">
                  Elite Financial
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Indicateur de chargement ultra-discret en bas */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        transition={{ delay: 2.5, duration: 1 }}
        className="absolute bottom-12 inset-x-0 flex justify-center"
      >
        <div className="h-1 w-12 rounded-full bg-neutral-100 overflow-hidden">
          <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full bg-primary/30"
          />
        </div>
      </motion.div>
    </main>
  );
}
