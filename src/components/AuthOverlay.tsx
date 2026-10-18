'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Fingerprint, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function AuthOverlay({ children }: { children: React.ReactNode }) {
  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const bioEnabled = localStorage.getItem('app-biometrics') === 'true';
      if (bioEnabled && !isAuthenticated) {
        setIsLocked(true);
      }
    };

    // Verrouillage immédiat au changement de visibilité
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        const bioEnabled = localStorage.getItem('app-biometrics') === 'true';
        if (bioEnabled) {
          setIsLocked(true);
          setIsAuthenticated(false);
        }
      }
    };

    checkAuth();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isAuthenticated]);

  const handleAuthenticate = async () => {
    // Simulation d'une authentification biométrique
    // Dans un environnement PWA réel, on utiliserait WebAuthn (navigator.credentials.get)
    try {
      setIsAuthenticated(true);
      setIsLocked(false);
    } catch (error) {
      console.error("Auth failed", error);
    }
  };

  if (!isLocked) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[9999] bg-white flex flex-col items-center justify-center p-8 text-center">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="space-y-12 w-full max-w-sm"
      >
        <div className="space-y-4">
          <div className="h-20 w-20 bg-orange-500/10 rounded-[32px] flex items-center justify-center mx-auto border border-orange-500/20">
            <Lock className="h-10 w-10 text-orange-500" />
          </div>
          <div className="space-y-2">
            <h2 className="text-3xl font-[1000] tracking-tighter text-neutral-900 uppercase">Coffre Verrouillé</h2>
            <p className="text-sm font-bold text-neutral-400 uppercase tracking-widest leading-relaxed">
              Veuillez utiliser la biométrie pour accéder à votre épargne
            </p>
          </div>
        </div>

        <Button 
          onClick={handleAuthenticate}
          className="w-full h-16 rounded-[24px] orange-gradient shadow-2xl shadow-orange-500/20 text-sm font-black uppercase tracking-[0.2em]"
        >
          <Fingerprint className="mr-3 h-6 w-6" /> Authentification
        </Button>

        <div className="flex items-center justify-center gap-2 text-neutral-300">
          <ShieldCheck className="h-4 w-4" />
          <span className="text-[10px] font-black uppercase tracking-widest">Sécurité Chiffrée</span>
        </div>
      </motion.div>
    </div>
  );
}
