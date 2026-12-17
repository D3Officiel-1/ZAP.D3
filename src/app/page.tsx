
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
    // Timer de sécurité pour la redirection si l'animation 3D est terminée
    if (isFinished && !loading) {
      const timer = setTimeout(() => {
        router.replace(user ? '/home' : '/welcome');
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [isFinished, loading, user, router]);

  return (
    <main className="fixed inset-0 z-[2000] bg-white overflow-hidden flex items-center justify-center">
      <Suspense fallback={null}>
        <SplashCanvas onComplete={() => setIsFinished(true)} />
      </Suspense>

      {/* Overlay de fondu final */}
      <AnimatePresence>
        {isFinished && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute inset-0 bg-white pointer-events-none z-[2001]"
          />
        )}
      </AnimatePresence>
    </main>
  );
}
