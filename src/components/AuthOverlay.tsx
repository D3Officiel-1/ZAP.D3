'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  LockKeyhole,
  Fingerprint,
  ScanFace,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { doc, onSnapshot } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import {
  authenticateBiometrics,
  hasRegisteredBiometrics,
} from '@/lib/webauthn';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore } from '@/firebase/provider';
import { cn } from '@/lib/utils';

type AuthOverlayProps = {
  children: React.ReactNode;
};

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';

export function AuthOverlay({ children }: AuthOverlayProps) {
  const { user, loading } = useUser();
  const firestore = useFirestore();
  const pathname = usePathname();
  const router = useRouter();
  
  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const [profileLoading, setProfileLoading] = useState(true);

  const requestInProgress = useRef(false);
  const authenticatedRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();

  // Pages publiques de base
  const isPublicPage = pathname === '/' || pathname === '/welcome';
  // Pages d'authentification qui gèrent leur propre succès
  const isAuthPage = pathname === '/auth/login' || pathname === '/auth/register';

  const transition = shouldReduceMotion
    ? { duration: 0 }
    : { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const };

  const readSecuritySettings = useCallback(() => {
    if (typeof window === 'undefined') return {
      biometricsEnabled: false,
      autoLockEnabled: false,
      hasCredential: false,
    };
    
    try {
      return {
        biometricsEnabled:
          window.localStorage.getItem('app-biometrics') === 'true',
        autoLockEnabled:
          window.localStorage.getItem('app-autolock') !== 'false',
        hasCredential: hasRegisteredBiometrics(),
      };
    } catch {
      return {
        biometricsEnabled: false,
        autoLockEnabled: false,
        hasCredential: false,
      };
    }
  }, []);

  const handleAuthenticate = useCallback(async () => {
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
        }, 800);
      } else {
        setError('Authentification refusée');
      }
    } catch {
      setError('Erreur biométrique');
    } finally {
      requestInProgress.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  // Effet de redirection et chargement
  useEffect(() => {
    if (loading) return;

    if (!user && !isPublicPage && !isAuthPage) {
      router.replace('/welcome');
      return;
    }

    if (user && isPublicPage && pathname !== '/') {
      router.replace('/home');
      return;
    }

    if (user && !isPublicPage && !isAuthPage) {
      const userRef = doc(firestore, 'users', user.uid);
      const unsub = onSnapshot(userRef, (snap) => {
        setProfileLoading(false);
      });
      return () => unsub();
    } else {
      setProfileLoading(false);
    }
  }, [user, loading, isPublicPage, isAuthPage, router, firestore, pathname]);

  // Gestion du verrouillage biométrique
  useEffect(() => {
    if (isPublicPage || isAuthPage) {
      setIsLocked(false);
      return;
    }

    const settings = readSecuritySettings();
    if (settings.biometricsEnabled && settings.hasCredential && !authenticatedRef.current) {
      setIsLocked(true);
      // Tentative automatique au chargement
      setTimeout(handleAuthenticate, 500);
    }
  }, [readSecuritySettings, isPublicPage, isAuthPage, handleAuthenticate]);

  // Cycle de vie du verrouillage (Background/Foreground)
  useEffect(() => {
    if (isPublicPage || isAuthPage) return;

    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'hidden') return;
      const settings = readSecuritySettings();
      if (settings.biometricsEnabled && settings.autoLockEnabled && settings.hasCredential) {
        authenticatedRef.current = false;
        setIsAuthenticated(false);
        setIsLocked(true);
        setError(null);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [readSecuritySettings, isPublicPage, isAuthPage]);

  if (loading || profileLoading) return null;

  if (isLocked) {
    return (
      <AnimatePresence mode="wait">
        <motion.main
          key="auth-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, filter: 'blur(20px)' }}
          transition={transition}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F2F2F7] px-6 text-[#1C1C1E]"
          style={{ fontFamily: SF_FONT }}
        >
          {/* FOND DYNAMIQUE */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div 
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 45, 0],
                opacity: [0.1, 0.2, 0.1]
              }}
              transition={{ duration: 20, repeat: Infinity }}
              className="absolute -top-[20%] -right-[20%] w-[600px] h-[600px] rounded-full bg-primary/20 blur-[120px]" 
            />
          </div>

          <div className="relative z-10 w-full max-w-xs flex flex-col items-center">
            
            {/* LOCK VISUAL */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 20 }}
              className="relative mb-12"
            >
              <div className="relative flex h-32 w-32 items-center justify-center rounded-[36px] bg-white shadow-[0_20px_40px_rgba(0,0,0,0.05),0_1px_1px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,1)] border-[0.5px] border-black/5">
                <AnimatePresence mode="wait">
                  {isAuthenticated ? (
                    <motion.div 
                      key="success" 
                      initial={{ scale: 0.5, opacity: 0 }} 
                      animate={{ scale: 1, opacity: 1 }}
                      className="text-[#34C759]"
                    >
                      <CheckCircle2 size={56} strokeWidth={1.5} />
                    </motion.div>
                  ) : (
                    <motion.div 
                      key="lock" 
                      initial={{ scale: 0.8, opacity: 0 }} 
                      animate={{ scale: 1, opacity: 1 }}
                      className={cn("transition-colors duration-300", error ? "text-[#FF3B30]" : "text-primary")}
                    >
                      <LockKeyhole size={48} strokeWidth={1.2} />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* SCANNING RING */}
                {isAuthenticating && (
                  <svg className="absolute inset-0 h-full w-full -rotate-90">
                    <motion.circle
                      cx="64" cy="64" r="58"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="text-primary/20"
                    />
                    <motion.circle
                      cx="64" cy="64" r="58"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      className="text-primary"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                    />
                  </svg>
                )}
              </div>
            </motion.div>

            {/* TEXTS */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="text-center space-y-2 mb-12"
            >
              <h1 className="text-[32px] font-bold tracking-tight">Coffre scellé</h1>
              <p className="text-[13px] font-medium uppercase tracking-[0.2em] text-[#8E8E93]">
                {user?.displayName || 'Membre Elite'}
              </p>
            </motion.div>

            {/* ACTION AREA */}
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="w-full space-y-4"
            >
              <AnimatePresence mode="wait">
                {error ? (
                  <motion.div 
                    key="error"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    className="flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-[#FF3B30]/10 text-[#FF3B30] text-[14px] font-semibold"
                  >
                    <AlertCircle size={16} />
                    {error}
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <button
                onClick={handleAuthenticate}
                disabled={isAuthenticating || isAuthenticated}
                className={cn(
                  "group relative w-full h-[58px] rounded-2xl flex items-center justify-center gap-3 text-[17px] font-semibold transition-all duration-300",
                  isAuthenticated 
                    ? "bg-[#34C759] text-white" 
                    : "bg-primary text-white shadow-[0_10px_24px_-8px_rgba(22,143,255,0.5)] active:scale-[0.97]"
                )}
              >
                {isAuthenticating ? (
                  <ScanFace className="animate-pulse" />
                ) : isAuthenticated ? (
                  <motion.span initial={{ y: 10 }} animate={{ y: 0 }}>Ouverture...</motion.span>
                ) : (
                  <>
                    <Fingerprint size={22} strokeWidth={2} />
                    <span>Déverrouiller</span>
                  </>
                )}
              </button>

              {!isAuthenticating && !isAuthenticated && (
                <p className="text-center text-[13px] text-[#8E8E93] pt-2">
                  Accès protégé par Face ID / Touch ID
                </p>
              )}
            </motion.div>
          </div>
        </motion.main>
      </AnimatePresence>
    );
  }

  return <>{children}</>;
}
