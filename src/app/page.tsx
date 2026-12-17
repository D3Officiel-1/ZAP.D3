'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { Logo } from '@/components/Logo';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * EntryPage - Version Signature.
 * Seul le logo reste stable pendant que le branding textuel s'efface pour la transition.
 */
export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    // Verrouillage du scroll
    document.body.style.overflow = 'hidden';
    
    // Séquence : Dessin (2.4s) + Lecture (0.6s) = 3s avant de lancer la sortie
    const timer = setTimeout(() => {
      if (!loading) {
        setIsExiting(true); // Déclenche la disparition du texte
        
        // Navigation après que le texte soit parti
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 800);
      }
    }, 3000);

    return () => {
      document.body.style.overflow = 'unset';
      clearTimeout(timer);
    };
  }, [user, loading, router]);

  return (
    <main className="fixed inset-0 z-[2000] flex items-center justify-center bg-white overflow-hidden">
      <div className="flex flex-col items-center">
        {/* Le Logo reste fixe et stable pendant toute la durée de la page */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Logo size={130} status="drawing" className="mb-10" />
        </motion.div>
        
        <AnimatePresence>
          {!isExiting && (
            <motion.div
              key="branding-text"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ 
                opacity: 0, 
                y: 10, 
                filter: 'blur(8px)',
                transition: { duration: 0.5, ease: "easeIn" } 
              }}
              transition={{ delay: 1.2, duration: 0.8, ease: "easeOut" }}
              className="text-center"
            >
              <h1 className="text-3xl font-[1000] tracking-tighter text-neutral-900">
                D3 ÉPARGNE<span className="text-primary">.</span>
              </h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
