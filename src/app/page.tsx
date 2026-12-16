'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [animationComplete, setAnimationComplete] = useState(false);

  useEffect(() => {
    // Durée de l'animation d'entrée pour la sensation Apple (2.2s)
    const timer = setTimeout(() => {
      setAnimationComplete(true);
    }, 2200);
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Redirection fluide une fois que Firebase et l'animation sont prêts
    if (animationComplete && !loading) {
      if (user) {
        router.push('/home');
      } else {
        router.push('/welcome');
      }
    }
  }, [animationComplete, loading, user, router]);

  return (
    <div className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center overflow-hidden select-none touch-none">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.02, filter: 'blur(8px)' }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center"
      >
        {/* Logo - Animation Spring Naturelle */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ 
            duration: 1, 
            ease: [0.16, 1, 0.3, 1],
            delay: 0.2
          }}
          className="relative mb-10"
        >
          <Logo size={90} />
          
          {/* Halo presque imperceptible */}
          <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full -z-10" />
        </motion.div>
        
        {/* Branding Minimaliste */}
        <div className="text-center space-y-2">
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="text-neutral-900 text-3xl font-[1000] tracking-tighter"
          >
            ELITE CORE<span className="text-primary">.</span>
          </motion.h1>
          
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 0.8, duration: 0.8 }}
            className="flex flex-col items-center gap-4"
          >
            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-neutral-500">
              {loading ? "Initialisation..." : "Préparation de votre espace"}
            </p>
            
            {/* Indicateur de chargement minimaliste */}
            <div className="w-6 h-6 relative">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-2 border-neutral-100 border-t-primary rounded-full"
              />
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Footer Sécurité Discret */}
      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.15 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-12"
      >
        <span className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-900">
          Secure Core Environment
        </span>
      </motion.footer>
    </div>
  );
}
