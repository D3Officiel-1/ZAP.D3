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

import { Button } from '@/components/ui/button';
import {
  authenticateBiometrics,
  hasRegisteredBiometrics,
} from '@/lib/webauthn';

type AuthOverlayProps = {
  children: React.ReactNode;
};

export function AuthOverlay({ children }: AuthOverlayProps) {
  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestInProgress = useRef(false);
  const authenticatedRef = useRef(false);
  const shouldReduceMotion = useReducedMotion();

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

  useEffect(() => {
    const settings = readSecuritySettings();

    if (settings.biometricsEnabled && settings.hasCredential) {
      setIsLocked(true);
    }
  }, [readSecuritySettings]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'hidden') return;

      const settings = readSecuritySettings();

      if (
        settings.biometricsEnabled &&
        settings.autoLockEnabled &&
        settings.hasCredential
      ) {
        authenticatedRef.current = false;
        setIsAuthenticated(false);
        setIsLocked(true);
        setError(null);
      }
    };

    const handleFocus = () => {
      const settings = readSecuritySettings();

      if (
        settings.biometricsEnabled &&
        settings.hasCredential &&
        !authenticatedRef.current
      ) {
        setIsLocked(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleFocus);

    return () => {
      document.removeEventListener(
        'visibilitychange',
        handleVisibilityChange,
      );
      window.removeEventListener('focus', handleFocus);
    };
  }, [readSecuritySettings]);

  if (!isLocked) return <>{children}</>;

  return (
    <AnimatePresence mode="wait">
      <motion.main
        key="auth-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.015 }}
        transition={transition}
        className="fixed inset-0 z-[9999] isolate flex min-h-[100dvh] flex-col overflow-y-auto bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-white font-sans"
        aria-label="Écran de verrouillage"
        aria-busy={isAuthenticating}
      >
        <div className="relative pt-[max(5rem,env(safe-area-inset-top))]" />

        <section className="relative mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 pb-8 pt-8 text-center sm:px-8">
          {/* Emblem without glow */}
          <motion.div
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...transition, delay: 0.05 }}
            className="relative mb-12"
          >
            <div className="relative flex h-32 w-32 items-center justify-center rounded-[38px] border border-neutral-200 bg-white shadow-xl dark:border-white/[0.12] dark:bg-neutral-900 sm:h-36 sm:w-36">
              <AnimatePresence mode="wait">
                {isAuthenticated ? (
                  <motion.div
                    key="success"
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <CheckCircle2 className="relative h-14 w-14 text-emerald-500" strokeWidth={1.4} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="lock"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={transition}
                    className="relative"
                  >
                    <LockKeyhole
                      className="h-12 w-12 text-orange-500 sm:h-14 sm:w-14"
                      strokeWidth={1.35}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {!shouldReduceMotion && isAuthenticating && (
                <motion.div
                  aria-hidden="true"
                  className="absolute -inset-2 rounded-[43px] border border-orange-500/30"
                  initial={{ opacity: 0.8, scale: 0.96 }}
                  animate={{ opacity: 0, scale: 1.1 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                />
              )}
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: 0.12 }}
            className="mb-12"
          >
            <h1 className="text-[36px] font-bold leading-[1.08] tracking-[-0.055em] sm:text-[42px]">
              Coffre scellé<span className="text-orange-500">.</span>
            </h1>
          </motion.div>

          {/* Authentication panel with solid white background */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: 0.18 }}
            className="w-full"
          >
            <div className="rounded-[30px] border border-neutral-100 bg-white p-4 shadow-2xl dark:border-white/[0.1] dark:bg-neutral-900 sm:p-5">
              <AnimatePresence mode="wait">
                {isAuthenticating ? (
                  <motion.div
                    key="scanning"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="flex min-h-[126px] flex-col items-center justify-center gap-4"
                    role="status"
                    aria-live="polite"
                  >
                    <div className="relative flex h-12 w-12 items-center justify-center">
                      <motion.div
                        className="absolute inset-0 rounded-full border-2 border-orange-500/15 border-t-orange-500"
                        animate={shouldReduceMotion ? undefined : { rotate: 360 }}
                        transition={{
                          duration: 1.1,
                          repeat: Infinity,
                          ease: 'linear',
                        }}
                      />
                      <ScanFace className="h-6 w-6 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-[13px] font-semibold">
                        Vérification en cours
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="action"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-3"
                  >
                    {error && (
                      <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-2xl border border-red-500/15 bg-red-500/[0.06] p-3 text-left text-[12px] text-red-600 dark:text-red-400"
                      >
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <span>{error}</span>
                      </div>
                    )}

                    <Button
                      type="button"
                      onClick={handleAuthenticate}
                      disabled={isAuthenticating}
                      className="group relative h-[58px] w-full overflow-hidden rounded-[20px] bg-orange-500 text-[14px] font-semibold tracking-[-0.01em] text-white transition duration-300 hover:bg-orange-600 active:scale-[0.985] disabled:opacity-70"
                    >
                      <span className="relative flex items-center justify-center gap-3">
                        <Fingerprint className="h-5 w-5" strokeWidth={1.8} />
                        Déverrouiller
                        <ArrowRight className="h-4 w-4 opacity-70 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </section>

        <footer className="relative px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 text-center">
          <div className="mx-auto mb-4 h-px w-12 bg-neutral-200 dark:bg-white/10" />
        </footer>
      </motion.main>
    </AnimatePresence>
  );
}