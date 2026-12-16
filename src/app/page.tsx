'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';
import { ShieldCheck } from 'lucide-react';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [animationComplete, setAnimationComplete] = useState(false);

  useEffect(() => {
    // Durée minimale de l'animation pour l'impact visuel (2.8s)
    const timer = setTimeout(() => {
      setAnimationComplete(true);
    }, 2800);
    
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Redirection uniquement si l'animation ET le chargement Firebase sont finis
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
      {/* Organic Background Glows */}
      <motion.div 
        animate={{ 
          scale: [1, 1.15, 1],
          opacity: [0.08, 0.12, 0.08],
          x: [-10, 10, -10],
          y: [-10, 10, -10]
        }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-[-15%] left-[-5%] w-[600px] h-[600px] bg-primary/20 rounded-full blur-[100px] pointer-events-none" 
      />
      <motion.div 
        animate={{ 
          scale: [1.1, 1, 1.1],
          opacity: [0.05, 0.08, 0.05],
          x: [10, -10, 10],
          y: [10, -10, 10]
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[90px] pointer-events-none" 
      />

      {/* Discrete Particles Effect (CSS simulation) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* Main Container */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 1.05, filter: 'blur(10px)' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 flex flex-col items-center"
      >
        {/* Logo Animation with Depth & Orbital Glow */}
        <div className="relative mb-14">
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ 
              duration: 1.2, 
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10"
          >
            <Logo size={120} />
            
            {/* Orbital Light Effect */}
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
              className="absolute -inset-4 rounded-full border border-primary/10 pointer-events-none"
            >
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-primary rounded-full shadow-[0_0_10px_rgba(255,149,0,0.8)]" />
            </motion.div>
          </motion.div>
          
          {/* Finer Scanning Line (Restricted to logo area) */}
          <motion.div 
            initial={{ top: '10%', opacity: 0 }}
            animate={{ top: '90%', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="absolute left-2 right-2 h-[1px] bg-gradient-to-r from-transparent via-primary to-transparent shadow-[0_0_8px_rgba(255,149,0,0.5)] z-20 pointer-events-none"
          />
          
          {/* Breathing Aura */}
          <motion.div 
            animate={{ scale: [1, 1.05, 1], opacity: [0.2, 0.3, 0.2] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="absolute inset-0 bg-primary/5 blur-2xl rounded-full z-0"
          />
        </div>
        
        {/* Branding & Status */}
        <div className="space-y-6 text-center">
          <div className="space-y-1">
            <motion.h1 
              initial={{ opacity: 0, letterSpacing: '0.2em' }}
              animate={{ opacity: 1, letterSpacing: '-0.05em' }}
              transition={{ delay: 0.4, duration: 1, ease: "easeOut" }}
              className="text-neutral-900 text-4xl font-[1000] tracking-tighter"
            >
              ELITE CORE<span className="text-primary">.</span>
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 0.4, y: 0 }}
              transition={{ delay: 0.8 }}
              className="text-[9px] font-black uppercase tracking-[0.5em] text-neutral-500"
            >
              System Sovereign Wealth
            </motion.p>
          </div>

          {/* Status Indicators */}
          <div className="h-10 flex flex-col items-center justify-center">
             <AnimatePresence mode="wait">
               <motion.div
                 initial={{ opacity: 0 }}
                 animate={{ opacity: 1 }}
                 className="flex flex-col items-center gap-1.5"
               >
                 <motion.div 
                   animate={{ opacity: [0.4, 1, 0.4] }}
                   transition={{ duration: 2, repeat: Infinity }}
                   className="flex items-center gap-2"
                 >
                    <div className="h-1 w-1 rounded-full bg-primary" />
                    <span className="text-[7px] font-mono text-neutral-400 uppercase tracking-[0.2em]">
                      {loading ? "Establishing Secure Bridge..." : "Secure Core Environment Active"}
                    </span>
                 </motion.div>
               </motion.div>
             </AnimatePresence>
          </div>
        </div>

        {/* Dynamic Progress Bar */}
        <div className="mt-8 w-40 h-[1.5px] bg-neutral-100 rounded-full overflow-hidden relative">
          <motion.div 
            initial={{ width: '0%' }}
            animate={{ width: loading ? '70%' : '100%' }}
            transition={{ 
              duration: 2.5, 
              ease: [0.65, 0, 0.35, 1] 
            }}
            className="absolute inset-y-0 left-0 bg-primary shadow-[0_0_8px_rgba(255,149,0,0.4)]"
          />
        </div>
      </motion.div>

      {/* Footer Security Tag */}
      <motion.footer 
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.25 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-10 flex items-center gap-2.5 px-4 py-2 rounded-full border border-neutral-100 bg-neutral-50/50"
      >
        <ShieldCheck size={10} className="text-emerald-500" />
        <span className="text-[7px] font-black uppercase tracking-[0.3em] text-neutral-900">
          Biometric Protection Enabled
        </span>
      </motion.footer>
    </div>
  );
}
