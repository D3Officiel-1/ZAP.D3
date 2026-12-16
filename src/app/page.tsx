'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();

  useEffect(() => {
    // On attend la fin de l'animation (3s) + un petit délai de sécurité
    const timer = setTimeout(() => {
      if (!loading) {
        if (user) {
          router.push('/home');
        } else {
          router.push('/welcome');
        }
      }
    }, 3500);
    
    return () => clearTimeout(timer);
  }, [router, user, loading]);

  return (
    <div className="fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center overflow-hidden select-none touch-none">
      {/* Dynamic Background Glows */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          opacity: [0.1, 0.2, 0.1],
          x: [-20, 20, -20],
          y: [-20, 20, -20]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
        className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] pointer-events-none" 
      />
      <motion.div 
        animate={{ 
          scale: [1.2, 1, 1.2],
          opacity: [0.1, 0.15, 0.1],
          x: [20, -20, 20],
          y: [20, -20, 20]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" 
      />

      {/* Main Container */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Logo Animation with Scanner Effect */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5, rotateY: 180 }}
          animate={{ opacity: 1, scale: 1, rotateY: 0 }}
          transition={{ 
            duration: 1.5, 
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative mb-12"
        >
          <Logo size={140} className="relative z-10" />
          
          {/* Scanning Line */}
          <motion.div 
            initial={{ top: '0%' }}
            animate={{ top: '100%' }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-[2px] bg-primary shadow-[0_0_15px_rgba(255,149,0,0.8)] z-20 pointer-events-none"
          />
          
          {/* Glow Pulse */}
          <motion.div 
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 bg-primary/10 blur-3xl rounded-full z-0"
          />
        </motion.div>
        
        {/* Branding & Status */}
        <div className="space-y-6 text-center">
          <div className="space-y-2">
            <motion.h1 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="text-neutral-900 text-5xl font-[1000] tracking-tighter"
            >
              ELITE CORE<span className="text-primary">.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 1.2 }}
              className="text-[10px] font-black uppercase tracking-[0.6em] text-neutral-400"
            >
              System Sovereign Wealth
            </motion.p>
          </div>

          {/* Encryption Status Lines */}
          <div className="h-12 flex flex-col items-center justify-center overflow-hidden">
             <AnimatePresence mode="wait">
               <motion.div
                 key="status"
                 initial={{ opacity: 0, y: 10 }}
                 animate={{ opacity: 1, y: 0 }}
                 exit={{ opacity: 0, y: -10 }}
                 className="flex flex-col items-center gap-1"
               >
                 <motion.span 
                   animate={{ opacity: [1, 0.5, 1] }}
                   transition={{ duration: 0.5, repeat: Infinity }}
                   className="text-[8px] font-mono text-primary uppercase tracking-[0.2em]"
                 >
                   [ Initializing Neural Bridge ]
                 </motion.span>
                 <span className="text-[7px] font-mono text-neutral-400 uppercase">
                   AES-256 Quantum Encryption Active
                 </span>
               </motion.div>
             </AnimatePresence>
          </div>
        </div>

        {/* Loading Progress Bar */}
        <div className="mt-8 w-48 h-[2px] bg-neutral-100 rounded-full overflow-hidden relative border border-neutral-50">
          <motion.div 
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ 
              duration: 3, 
              ease: [0.65, 0, 0.35, 1] 
            }}
            className="absolute inset-y-0 left-0 bg-primary shadow-[0_0_10px_rgba(255,149,0,0.3)]"
          />
        </div>
      </div>

      {/* Security Tag */}
      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.3 }}
        transition={{ delay: 2 }}
        className="absolute bottom-12 flex items-center gap-2"
      >
        <div className="h-1 w-1 rounded-full bg-emerald-500 animate-pulse" />
        <span className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-900">
          Secure Core Environment v4.2.0
        </span>
      </motion.footer>

      {/* Noise Overlay */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />
    </div>
  );
}
