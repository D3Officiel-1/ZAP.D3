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

type AuthOverlayProps = {
  children: React.ReactNode;
};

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
    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };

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
        setIsLocked(false);
      } else {
        setError('Authentification refusée. Réessayez.');
      }
    } catch {
      setError(
        'Authentification impossible. Vérifiez votre appareil et réessayez.',
      );
    } finally {
      requestInProgress.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  // Effet de redirection et chargement
  useEffect(() => {
    if (loading) return;

    // Si non connecté sur une page privée -> Welcome
    if (!user && !isPublicPage && !isAuthPage) {
      router.replace('/welcome');
      return;
    }

    // Si CONNECTÉ sur une page publique (/welcome ou /) -> Home
    // Note: On ne redirige pas automatiquement depuis /auth/login ou /auth/register 
    // pour laisser l'animation de félicitations s'afficher.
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
    }
  }, [readSecuritySettings, isPublicPage, isAuthPage]);

  // Cycle de vie du verrouillage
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

    const handleFocus = () => {
      const settings = readSecuritySettings();
      if (settings.biometricsEnabled && settings.hasCredential && !authenticatedRef.current) {
        setIsLocked(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleFocus);
    };
  }, [readSecuritySettings, isPublicPage, isAuthPage]);

  if (loading || profileLoading) return null;

  if (isLocked) {
    return (
      <AnimatePresence mode="wait">
        <motion.main
          key="auth-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.015 }}
          transition={transition}
          className="fixed inset-0 z-[9999] isolate flex min-h-[100dvh] flex-col overflow-y-auto bg-neutral-50 text-neutral-900 font-sans"
          aria-label="Écran de verrouillage"
        >
          <section className="relative mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 pb-8 pt-8 text-center sm:px-8">
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ ...transition, delay: 0.05 }}
              className="relative mb-12"
            >
              <div className="relative flex h-32 w-32 items-center justify-center rounded-[38px] border border-neutral-200 bg-white shadow-xl">
                <AnimatePresence mode="wait">
                  {isAuthenticated ? (
                    <motion.div key="success" initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      <CheckCircle2 className="relative h-14 w-14 text-emerald-500" strokeWidth={1.4} />
                    </motion.div>
                  ) : (
                    <motion.div key="lock" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      <LockKeyhole className="h-12 w-12 text-primary" strokeWidth={1.35} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: 0.12 }}
              className="mb-12"
            >
              <h1 className="text-[36px] font-bold leading-[1.08] tracking-[-0.055em]">
                Coffre scellé<span className="text-primary">.</span>
              </h1>
              <p className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-400 mt-4">
                {user?.displayName || 'Utilisateur Elite'}
              </p>
            </motion.div>

            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ ...transition, delay: 0.18 }}
              className="w-full"
            >
              <div className="rounded-[30px] border border-neutral-100 bg-white p-4 shadow-2xl">
                <AnimatePresence mode="wait">
                  {isAuthenticating ? (
                    <div className="flex min-h-[126px] flex-col items-center justify-center gap-4">
                      <div className="relative flex h-12 w-12 items-center justify-center">
                        <motion.div
                          className="absolute inset-0 rounded-full border-2 border-primary/15 border-t-primary"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                        />
                        <ScanFace className="h-6 w-6 text-primary" />
                      </div>
                      <p className="text-[13px] font-semibold">Vérification...</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {error && (
                        <div className="flex items-start gap-2.5 rounded-2xl border border-red-500/15 bg-red-500/[0.06] p-3 text-left text-[12px] text-red-600">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span>{error}</span>
                        </div>
                      )}
                      <Button
                        type="button"
                        onClick={handleAuthenticate}
                        className="group relative h-[58px] w-full overflow-hidden rounded-[20px] bg-primary text-[14px] font-semibold text-white active:scale-[0.98]"
                      >
                        <span className="relative flex items-center justify-center gap-3">
                          <Fingerprint className="h-5 w-5" strokeWidth={1.8} />
                          Déverrouiller
                          <ArrowRight className="h-4 w-4 opacity-70" />
                        </span>
                      </Button>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </section>
        </motion.main>
      </AnimatePresence>
    );
  }

  return <>{children}</>;
}