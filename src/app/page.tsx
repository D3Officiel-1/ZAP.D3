'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    // Petit délai pour laisser le splash s'afficher avant la redirection vers home
    // AuthOverlay gérera ensuite si l'utilisateur doit aller sur /auth
    const timer = setTimeout(() => {
      router.push('/home');
    }, 2500);

    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="fixed inset-0 z-[200] bg-[#070809] flex flex-col items-center justify-center overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[400px] h-[400px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ 
          duration: 1.2, 
          ease: [0.22, 1, 0.36, 1],
          delay: 0.2
        }}
        className="relative z-10 flex flex-col items-center"
      >
        <Logo size={120} className="mb-8" />
        
        <div className="space-y-3 text-center">
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-white text-4xl font-[1000] tracking-tighter"
          >
            ELITE CORE<span className="text-primary">.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 1.1 }}
            className="text-[10px] font-black uppercase tracking-[0.5em] text-white"
          >
            Système Financier Souverain
          </motion.p>
        </div>

        {/* Loading bar simulation */}
        <div className="mt-16 w-32 h-0.5 bg-white/5 rounded-full overflow-hidden relative">
          <motion.div 
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ 
              duration: 2, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }}
            className="absolute inset-0 bg-primary w-1/2"
          />
        </div>
      </motion.div>

      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.2 }}
        transition={{ delay: 1.5 }}
        className="absolute bottom-12 text-[8px] font-black uppercase tracking-[0.3em] text-white"
      >
        v4.2.0 encrypted session
      </motion.footer>
    </div>
  );
}
