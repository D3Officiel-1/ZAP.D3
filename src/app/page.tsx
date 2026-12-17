'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { Logo } from '@/components/Logo';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * EntryPage - Version pure.
 * Utilise uniquement l'animation de tracé du logo D3 pour une identité forte et une rapidité absolue.
 */
export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Verrouillage du scroll
    document.body.style.overflow = 'hidden';
    
    // Navigation après la fin de l'animation de dessin (env. 2.4s) + délai de lecture
    const timer = setTimeout(() => {
      if (!loading) {
        setIsExiting(true);
        // Court délai pour laisser le fondu de sortie s'exécuter
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 600);
      }
    }, 2800);

    return () => {
      document.body.style.overflow = 'unset';
      clearTimeout(timer);
    };
  }, [user, loading, router]);

  return (
    <main className="fixed inset-0 z-[2000] flex items-center justify-center bg-white overflow-hidden">
      <AnimatePresence>
        {!isExiting && (
          <motion.div
            key="logo-splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 0.98, filter: 'blur(10px)' }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <Logo size={130} status="drawing" className="mb-10" />
            
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.8, ease: "easeOut" }}
              className="text-center"
            >
              <h1 className="text-3xl font-[1000] tracking-tighter text-neutral-900">
                D3 ÉPARGNE<span className="text-primary">.</span>
              </h1>
              <p className="mt-2 text-[10px] font-black uppercase text-neutral-300 tracking-[0.4em]">
                VOTRE ÉPARGNE, EN MOUVEMENT
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
