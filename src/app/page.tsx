
'use client';

import React, { Suspense, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase/auth/use-user';
import { SplashCanvas } from '@/components/splash/SplashCanvas';
import { motion, AnimatePresence } from 'framer-motion';

export default function EntryPage() {
  const router = useRouter();
  const { user, loading } = useUser();
  const [isFinished, setIsFinished] = useState(false);

  useEffect(() => {
    // Désactiver le scroll sur la page de splash
    document.body.style.overflow = 'hidden';
    
    if (isFinished && !loading) {
      const timer = setTimeout(() => {
        router.replace(user ? '/home' : '/welcome');
      }, 400);
      return () => {
        clearTimeout(timer);
        document.body.style.overflow = 'auto';
      };
    }
  }, [isFinished, loading, user, router]);

  return (
    <main className="fixed inset-0 z-[2000] bg-white overflow-hidden touch-none">
      <Suspense fallback={<div className="w-full h-full bg-white" />}>
        <SplashCanvas onComplete={() => setIsFinished(true)} />
      </Suspense>

      <AnimatePresence>
        {isFinished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="absolute inset-0 bg-white pointer-events-none z-[2001]"
          />
        )}
      </AnimatePresence>
    </main>
  );
}
