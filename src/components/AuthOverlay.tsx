'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Fingerprint, ShieldCheck, Scan, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authenticateBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';

export function AuthOverlay({ children }: { children: React.ReactNode }) {
  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState(false);

  const checkAuthStatus = useCallback(() => {
    if (typeof window === 'undefined') return;
    
    const bioEnabled = localStorage.getItem('app-biometrics') === 'true';
    const hasToken = hasRegisteredBiometrics();

    // On ne verrouille que si l'option est active ET qu'un jeton réel existe
    if (bioEnabled && hasToken && !isAuthenticated) {
      setIsLocked(true);
      handleAuthenticate();
    } else {
      setIsLocked(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    checkAuthStatus();

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const bioEnabled = localStorage.getItem('app-biometrics') === 'true';
        const autoLockEnabled = localStorage.getItem('app-autolock') !== 'false';
        const hasToken = hasRegisteredBiometrics();
        
        if (bioEnabled && autoLockEnabled && hasToken) {
          setIsLocked(true);
          setIsAuthenticated(false);
          setError(false);
        }
      }
    };

    const handleFocus = () => {
      const bioEnabled = localStorage.getItem('app-biometrics') === 'true';
      const hasToken = hasRegisteredBiometrics();
      if (bioEnabled && hasToken && !isAuthenticated) {
        setIsLocked(true);
      }
    };

    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);
    
    return () => {
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [isAuthenticated, checkAuthStatus]);

  const handleAuthenticate = async () => {
    if (isAuthenticating) return;
    
    setIsAuthenticating(true);
    setError(false);
    
    try {
      const success = await authenticateBiometrics();
      if (success) {
        setIsAuthenticated(true);
        setIsLocked(false);
      } else {
        setError(true);
      }
    } catch (err) {
      setError(true);
    } finally {
      setIsAuthenticating(false);
    }
  };

  if (!isLocked) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-between py-24 px-8 text-center select-none">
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
            Authentification Matérielle Requise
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
              <p className="text-[9px] font-black uppercase tracking-[0.4em] text-orange-500">Vérification système...</p>
            </motion.div>
          ) : (
            <motion.div 
              key="button"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-4"
            >
              {error && (
                <div className="mb-6 p-4 rounded-2xl bg-rose-50 text-rose-600 flex items-center gap-3 animate-bounce">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <p className="text-[10px] font-black uppercase text-left">Échec de l'authentification. Réessayez.</p>
                </div>
              )}
              <Button 
                onClick={handleAuthenticate}
                className="w-full h-16 rounded-[24px] orange-gradient shadow-2xl shadow-orange-500/20 text-sm font-black uppercase tracking-[0.2em]"
              >
                <Fingerprint className="mr-3 h-6 w-6" /> Déverrouiller
              </Button>
              <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">
                Utilisez FaceID, TouchID ou votre code d'accès
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-center justify-center gap-2 text-neutral-200">
          <ShieldCheck className="h-4 w-4" />
          <span className="text-[9px] font-black uppercase tracking-[0.2em]">Sécurité WebAuthn active</span>
        </div>
      </div>
    </div>
  );
}
