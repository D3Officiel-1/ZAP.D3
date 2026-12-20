'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ScanFace, Lock, ShieldCheck } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { authenticateBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore } from '@/firebase/provider';
import { cn } from '@/lib/utils';

type AuthOverlayProps = {
  children: React.ReactNode;
};

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const TEXT_SECONDARY = '#6C6C70';
const GREEN = '#34C759';

export function AuthOverlay({ children }: AuthOverlayProps) {
  const { user, loading } = useUser();
  const firestore = useFirestore();
  const pathname = usePathname();
  const router = useRouter();

  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const requestInProgress = useRef(false);
  const authenticatedRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  const isPublicPage = pathname === '/' || pathname === '/welcome' || pathname?.startsWith('/auth');

  const readSecuritySettings = useCallback(() => {
    if (typeof window === 'undefined') return { biometricsEnabled: false, autoLockEnabled: false, hasCredential: false };
    return {
      biometricsEnabled: window.localStorage.getItem('app-biometrics') === 'true',
      autoLockEnabled: window.localStorage.getItem('app-autolock') !== 'false',
      hasCredential: hasRegisteredBiometrics(),
    };
  }, []);

  const logConnection = useCallback(async () => {
    if (!user || !firestore) return;
    const logRef = doc(firestore, 'users', user.uid, 'logs', Date.now().toString());
    await setDoc(logRef, {
      type: 'login',
      timestamp: serverTimestamp(),
      platform: navigator.platform,
      userAgent: navigator.userAgent
    });
  }, [user, firestore]);

  const handleAuthenticate = useCallback(async (manual = true) => {
    if (requestInProgress.current) return;
    requestInProgress.current = true;
    setIsAuthenticating(true);
    setError(null);

    try {
      const success = await authenticateBiometrics();
      if (success) {
        authenticatedRef.current = true;
        setIsAuthenticated(true);
        setTimeout(() => {
          setIsLocked(false);
          logConnection();
        }, 800);
      } else if (manual) {
        setError('Accès refusé');
      }
    } catch {
      if (manual) setError('Erreur système. Réessayez.');
    } finally {
      requestInProgress.current = false;
      setIsAuthenticating(false);
    }
  }, [logConnection]);

  // Gestion du verrouillage initial
  useEffect(() => {
    if (loading || isPublicPage) {
      setIsLocked(false);
      return;
    }

    const settings = readSecuritySettings();
    if (settings.biometricsEnabled && settings.hasCredential && !authenticatedRef.current) {
      setIsLocked(true);
      // Tentative automatique après un court délai pour laisser l'UI s'afficher
      const timer = setTimeout(() => handleAuthenticate(false), 600);
      return () => clearTimeout(timer);
    }
  }, [loading, isPublicPage, handleAuthenticate, readSecuritySettings]);

  // Gestion du verrouillage automatique (Visibility API)
  useEffect(() => {
    if (isPublicPage) return;

    const handleVisibilityChange = () => {
      const settings = readSecuritySettings();
      if (!(settings.biometricsEnabled && settings.hasCredential)) return;

      if (document.visibilityState === 'hidden' && settings.autoLockEnabled) {
        authenticatedRef.current = false;
        setIsAuthenticated(false);
        setIsLocked(true);
      } else if (document.visibilityState === 'visible' && !authenticatedRef.current) {
        handleAuthenticate(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [isPublicPage, readSecuritySettings, handleAuthenticate]);

  if (loading) return null;

  return (
    <>
      {(!isLocked || isAuthenticated) && children}

      <AnimatePresence>
        {isLocked && (
          <motion.main
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, filter: 'blur(20px)', scale: 1.05 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[9999] flex flex-col items-center bg-[#F2F2F7] px-8 text-[#1C1C1E] overflow-hidden"
            style={{ fontFamily: SF_FONT }}
          >
            {/* Background Effects */}
            <div className="absolute inset-0 pointer-events-none">
               <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-primary/10 rounded-full blur-[100px]" />
               <div className="absolute bottom-[-5%] right-[-5%] w-[300px] h-[300px] bg-accent/10 rounded-full blur-[80px]" />
            </div>

            <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center max-w-sm w-full">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={cn(
                  "relative w-32 h-32 rounded-[40px] flex items-center justify-center transition-all duration-500",
                  isAuthenticated ? "bg-emerald-50 text-emerald-500" : "bg-white shadow-apple-lg text-primary"
                )}
              >
                {isAuthenticated ? (
                  <ShieldCheck size={64} strokeWidth={1.5} />
                ) : (
                  <ScanFace size={64} strokeWidth={1.2} className={cn(isAuthenticating && "animate-pulse")} />
                )}
                
                {isAuthenticating && (
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-[-8px] rounded-[48px] border-2 border-primary/20 border-t-primary"
                  />
                )}
              </motion.div>

              <div className="mt-12 space-y-2">
                <h1 className="text-3xl font-black tracking-tight">Coffres Verrouillés</h1>
                <p className="text-[17px] text-neutral-400 font-medium leading-snug">
                  {isAuthenticated ? 'Identité confirmée' : error || 'Authentifiez-vous pour accéder à vos finances.'}
                </p>
              </div>
            </div>

            <div className="relative z-10 w-full max-w-sm pb-[calc(env(safe-area-inset-bottom)+40px)]">
              <button
                onClick={() => handleAuthenticate(true)}
                disabled={isAuthenticating || isAuthenticated}
                className={cn(
                  "w-full h-16 rounded-[24px] flex items-center justify-center gap-3 text-[17px] font-bold transition-all active:scale-[0.98]",
                  isAuthenticated ? "bg-emerald-500 text-white" : "bg-primary text-white shadow-xl shadow-primary/20"
                )}
              >
                {isAuthenticated ? 'Ouverture...' : isAuthenticating ? 'Vérification...' : (
                  <><ScanFace size={22} /> Déverrouiller</>
                )}
              </button>
              
              <div className="mt-6 flex items-center justify-center gap-2 opacity-30">
                <Lock size={12} />
                <span className="text-[10px] font-black uppercase tracking-[0.2em]">Protection Elite Financial</span>
              </div>
            </div>
          </motion.main>
        )}
      </AnimatePresence>
    </>
  );
}
