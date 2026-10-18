'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  LockKeyhole,
  Fingerprint,
  ShieldCheck,
  ScanFace,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Smartphone,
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
        className="fixed inset-0 z-[9999] isolate flex min-h-[100dvh] flex-col overflow-y-auto bg-[#f5f5f7] text-[#1d1d1f] dark:bg-[#08090c] dark:text-white font-sans"
        aria-label="Écran de verrouillage"
        aria-busy={isAuthenticating}
      >
        {/* Ambient background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute -top-40 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-orange-300/20 blur-[100px] dark:bg-orange-500/[0.12]" />
          <div className="absolute -bottom-48 -right-32 h-[26rem] w-[26rem] rounded-full bg-blue-300/20 blur-[110px] dark:bg-blue-500/[0.09]" />
          <div className="absolute inset-0 bg-white/20 dark:bg-black/10" />
        </div>

        <header className="relative flex items-center justify-between px-6 pb-4 pt-[max(1.5rem,env(safe-area-inset-top))] sm:px-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[13px] border border-white/70 bg-white/70 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.07]">
              <ShieldCheck className="h-[18px] w-[18px] text-orange-500" />
            </div>
            <span className="text-[13px] font-semibold tracking-tight">
              Protection
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border border-black/[0.05] bg-white/65 px-3 py-1.5 text-[10px] font-medium text-neutral-500 shadow-sm backdrop-blur-xl dark:border-white/[0.09] dark:bg-white/[0.06] dark:text-neutral-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            WebAuthn
          </div>
        </header>

        <section className="relative mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center px-6 pb-8 pt-8 text-center sm:px-8">
          {/* Main biometric emblem */}
          <motion.div
            initial={
              shouldReduceMotion ? false : { opacity: 0, y: 18, scale: 0.96 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ ...transition, delay: 0.05 }}
            className="relative mb-9"
          >
            <div className="absolute -inset-7 rounded-[3.5rem] bg-gradient-to-br from-orange-300/25 via-amber-200/10 to-transparent blur-2xl dark:from-orange-500/20" />

            <div className="relative flex h-32 w-32 items-center justify-center rounded-[38px] border border-white/90 bg-white/75 shadow-[0_20px_70px_-25px_rgba(0,0,0,0.18)] backdrop-blur-2xl dark:border-white/[0.12] dark:bg-white/[0.07] sm:h-36 sm:w-36">
              <div className="absolute inset-[1px] rounded-[37px] bg-gradient-to-br from-white/90 via-white/20 to-transparent dark:from-white/10 dark:via-transparent" />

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
                  className="absolute -inset-2 rounded-[43px] border border-orange-400/60"
                  initial={{ opacity: 0.8, scale: 0.96 }}
                  animate={{ opacity: 0, scale: 1.1 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
                />
              )}
            </div>

            <div className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/80 bg-white/90 px-3 py-1.5 shadow-lg shadow-black/[0.04] backdrop-blur-xl dark:border-white/10 dark:bg-[#202126]/90">
              <Fingerprint className="h-3.5 w-3.5 text-orange-500" />
              <span className="text-[9px] font-semibold tracking-[0.12em] text-neutral-600 dark:text-neutral-300">
                BIOMÉTRIE
              </span>
            </div>
          </motion.div>

          {/* Title */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: 0.12 }}
            className="mb-9"
          >
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.28em] text-orange-600 dark:text-orange-400">
              Accès sécurisé
            </p>

            <h1 className="text-[36px] font-bold leading-[1.08] tracking-[-0.055em] sm:text-[42px]">
              Coffre scellé<span className="text-orange-500">.</span>
            </h1>

            <p className="mx-auto mt-4 max-w-[280px] text-[14px] leading-6 text-neutral-500 dark:text-neutral-400">
              Votre espace est protégé. Confirmez votre identité pour continuer.
            </p>
          </motion.div>

          {/* Authentication panel */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...transition, delay: 0.18 }}
            className="w-full"
          >
            <div className="rounded-[30px] border border-white/90 bg-white/70 p-4 shadow-[0_18px_60px_-35px_rgba(0,0,0,0.2)] backdrop-blur-2xl dark:border-white/[0.1] dark:bg-white/[0.045] sm:p-5">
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
                      <p className="mt-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                        Confirmez votre identité sur votre appareil.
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
                      className="group relative h-[58px] w-full overflow-hidden rounded-[20px] border border-orange-400/20 bg-gradient-to-b from-[#ffad48] via-[#ff9500] to-[#f07800] text-[14px] font-semibold tracking-[-0.01em] text-white shadow-[0_8px_24px_-8px_rgba(255,149,0,0.6)] transition duration-300 hover:brightness-105 active:scale-[0.985] disabled:opacity-70"
                    >
                      <span className="absolute inset-x-0 top-0 h-px bg-white/50" />
                      <span className="relative flex items-center justify-center gap-3">
                        <Fingerprint className="h-5 w-5" strokeWidth={1.8} />
                        Déverrouiller
                        <ArrowRight className="h-4 w-4 opacity-70 transition-transform group-hover:translate-x-1" />
                      </span>
                    </Button>

                    <p className="flex items-center justify-center gap-2 pt-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <Smartphone className="h-3.5 w-3.5" />
                      Face ID, Touch ID ou code de l’appareil
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          {/* Security status */}
          <div className="mt-7 flex items-center justify-center gap-2 text-neutral-400 dark:text-neutral-500">
            <ShieldCheck className="h-4 w-4 text-emerald-500/80" />
            <span className="text-[10px] font-medium tracking-wide">
              Authentification sécurisée
            </span>
          </div>
        </section>

        <footer className="relative px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-4 text-center">
          <div className="mx-auto mb-4 h-px w-12 bg-neutral-300/70 dark:bg-white/10" />
          <p className="text-[10px] font-medium tracking-wide text-neutral-400 dark:text-neutral-500">
            Votre confidentialité reste votre priorité.
          </p>
        </footer>
      </motion.main>
    </AnimatePresence>
  );
}
