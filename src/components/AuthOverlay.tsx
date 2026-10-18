'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Fingerprint, ShieldCheck, Scan } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AuthOverlay({ children }: { children: React.ReactNode }) {
  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const bioEnabled = localStorage.getItem('app-biometrics') === 'true';
    
    // Initial check
    if (bioEnabled && !isAuthenticated) {
      setIsLocked(true);
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const bioEnabled = localStorage.getItem('app-biometrics') === 'true';
        const autoLockEnabled = localStorage.getItem('app-autolock') !== 'false';
        
        if (bioEnabled && autoLockEnabled) {
          setIsLocked(true);
          setIsAuthenticated(false);
        }
      }
    };

    const handleFocus = () => {
      const bioEnabled = localStorage.getItem('app-biometrics') === 'true';
      if (bioEnabled && !isAuthenticated) {
        setIsLocked(true);
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated]);

  const handleAuthenticate = async () => {
    setIsAuthenticating(true);
    
    // Simulation du délai de scan FaceID Apple
    setTimeout(() => {
      setIsAuthenticating(false);
      setIsAuthenticated(true);
      setIsLocked(false);
    }, 1200);
  };

  if (!isLocked) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-between py-24 px-8 text-center">
      <div className="space-y-4 pt-10">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="h-24 w-24 bg-orange-500/10 rounded-[40px] flex items-center justify-center mx-auto border border-orange-500/20"
        >
          <Lock className="h-10 w-10 text-orange-500" />
        </motion.div>
        <div className="space-y-2">
          <h2 className="text-3xl font-[1000] tracking-tighter text-neutral-900 uppercase">Coffre Scellé</h2>
          <p className="text-[10px] font-black text-neutral-400 uppercase tracking-[0.3em] leading-relaxed">
            Authentification requise
          </p>
        </div>
      </div>

      <div className="w-full max-w-sm space-y-12">
        <AnimatePresence mode="wait">
          {isAuthenticating ? (
            <motion.div 
              key="scanning"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-6"
            >
              <div className="relative h-20 w-20">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 border-4 border-orange-500/10 border-t-orange-500 rounded-full"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Scan className="h-8 w-8 text-orange-500 animate-pulse" />
                </div>
              </div>
              <p className="text-[9px] font-black uppercase tracking-[0.4em] text-orange-500">Scan Face ID...</p>
            </motion.div>
          ) : (
            <motion.div 
              key="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              <Button 
                onClick={handleAuthenticate}
                className="w-full h-16 rounded-[24px] orange-gradient shadow-2xl shadow-orange-500/20 text-sm font-black uppercase tracking-[0.2em]"
              >
                <Fingerprint className="mr-3 h-6 w-6" /> Déverrouiller
              </Button>
              <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">
                Appuyez pour accéder à votre patrimoine
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-center gap-2 text-neutral-200">
          <ShieldCheck className="h-4 w-4" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em]">Sécurité Bancaire</span>
        </div>
      </div>
    </div>
  );
}
