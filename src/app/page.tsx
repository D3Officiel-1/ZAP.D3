'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { SplashCanvas } from '@/components/splash/SplashCanvas';
import { motion, AnimatePresence } from 'framer-motion';

export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    // Désactiver le scroll pour l'intro
    document.body.style.overflow = 'hidden';
    
    if (isFinished && !loading) {
      const timer = setTimeout(() => {
        router.replace(user ? '/home' : '/welcome');
      }, 300);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isFinished, loading, user, router]);

  return (
    <main className="fixed inset-0 z-[2000] bg-white overflow-hidden touch-none select-none">
      <SplashCanvas onComplete={() => setIsFinished(true)} />

      <AnimatePresence>
        {isFinished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 bg-white pointer-events-none z-[2001]"
          />
        )}
      </AnimatePresence>
    </main>
  );
}
