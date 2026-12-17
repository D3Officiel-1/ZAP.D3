
'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { Logo } from '@/components/Logo';

export default function SplashScreen() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [status, setStatus] = useState<'blank' | 'drawing' | 'completing' | 'exit'>('blank');

  useEffect(() => {
    // Séquence d'animation
    const t1 = setTimeout(() => setStatus('drawing'), 500); // 100% blanc au début
    const t2 = setTimeout(() => setStatus('completing'), 4000); // Temps pour dessiner
    
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    if (status === 'completing' && !loading) {
      const t3 = setTimeout(() => {
        setStatus('exit');
        setTimeout(() => {
          router.replace(user ? '/home' : '/welcome');
        }, 800);
      }, 500);
      return () => clearTimeout(t3);
    }
  }, [status, loading, user, router]);

  return (
    <AnimatePresence>
      {status !== 'exit' && (
        <motion.main
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[500] flex flex-col items-center justify-center bg-white overflow-hidden"
        >
          <div className="relative flex flex-col items-center">
            {status !== 'blank' && (
              <Logo size={120} animated={true} />
            )}
            
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={status === 'completing' ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="mt-8 text-center"
            >
              <h1 className="text-2xl font-[1000] tracking-tighter text-neutral-900">
                D3 ÉPARGNE<span className="text-primary">.</span>
              </h1>
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-300 mt-2">
                Sovereign Wealth Core
              </p>
            </motion.div>
          </div>
        </motion.main>
      )}
    </AnimatePresence>
  );
}
