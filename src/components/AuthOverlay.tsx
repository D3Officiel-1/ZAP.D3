'use client';

import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ScanFace, Lock, ShieldCheck } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { authenticateBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore } from '@/firebase/provider';
import { Button } from '@/components/ui/button';
import { IOS_FONT, haptic } from '@/components/ios-ui';
import { cn } from '@/lib/utils';

/* =========================================================
   VERROUILLAGE BIOMÉTRIQUE — iOS 27
   ========================================================= */

type AuthOverlayProps = {
  children: React.ReactNode;
};

// Décision de verrouillage prise AVANT le premier affichage : aucun flash de contenu protégé
const useIsoLayoutEffect = typeof window !== 'undefined' ? useLayoutEffect : useEffect;

const SESSION_LOG_KEY = 'd3-login-logged';

export function AuthOverlay({ children }: AuthOverlayProps) {
  const { user, loading } = useUser();
  const firestore = useFirestore();
  const pathname = usePathname();

  const [isLocked, setIsLocked] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestInProgress = useRef(false);
  const authenticatedRef = useRef(false);

  const isPublicPage = pathname === '/' || pathname === '/welcome' || pathname?.startsWith('/auth');

  const readSecuritySettings = useCallback(() => {
    if (typeof window === 'undefined') {
      return { biometricsEnabled: false, autoLockEnabled: false, hasCredential: false };
    }
    return {
      biometricsEnabled: window.localStorage.getItem('app-biometrics') === 'true',
      autoLockEnabled: window.localStorage.getItem('app-autolock') !== 'false',
      hasCredential: hasRegisteredBiometrics(),
    };
  }, []);

  /** Journalise l'accès une seule fois par session (alimente l'historique de sécurité). */
  const logOnce = useCallback(async () => {
    if (!user || !firestore) return;
    try {
      if (sessionStorage.getItem(SESSION_LOG_KEY)) return;
      sessionStorage.setItem(SESSION_LOG_KEY, '1');
      await setDoc(doc(firestore, 'users', user.uid, 'logs', Date.now().toString()), {
        type: 'login',
        timestamp: serverTimestamp(),
        platform: navigator.platform,
        userAgent: navigator.userAgent,
      });
    } catch {
      /* journal indisponible : sans conséquence pour l'accès */
    }
  }, [user, firestore]);

  const handleAuthenticate = useCallback(
    async (manual = true) => {
      if (requestInProgress.current) return;
      requestInProgress.current = true;
      setIsAuthenticating(true);
      setError(null);

      try {
        const success = await authenticateBiometrics();
        if (success) {
          haptic('success');
          authenticatedRef.current = true;
          setIsAuthenticated(true);
          setTimeout(() => {
            setIsLocked(false);
            logOnce();
          }, 800);
        } else if (manual) {
          haptic('error');
          setError('Accès refusé. Réessayez.');
        }
      } catch {
        if (manual) {
          haptic('error');
          setError('Erreur système. Réessayez.');
        }
      } finally {
        requestInProgress.current = false;
        setIsAuthenticating(false);
      }
    },
    [logOnce]
  );

  // Verrouillage initial / changement de page
  useIsoLayoutEffect(() => {
    if (loading) return;

    if (isPublicPage) {
      setIsLocked(false);
      return;
    }

    const settings = readSecuritySettings();
    if (settings.biometricsEnabled && settings.hasCredential && !authenticatedRef.current) {
      setIsLocked(true);
      // Tentative automatique après un court délai pour laisser l'interface s'afficher
      const timer = setTimeout(() => handleAuthenticate(false), 600);
      return () => clearTimeout(timer);
    }

    // Pas de biométrie : on journalise l'accès dès l'ouverture
    logOnce();
  }, [loading, isPublicPage, handleAuthenticate, readSecuritySettings, logOnce]);

  // Verrouillage automatique quand l'application passe en arrière-plan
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

  const message = isAuthenticated
    ? 'Identité confirmée'
    : error || 'Authentifiez-vous pour accéder à vos finances.';

  return (
    <>
      {(!isLocked || isAuthenticated) && children}

      <AnimatePresence>
        {isLocked && (
          <motion.main
            role="dialog"
            aria-modal="true"
            aria-label="Application verrouillée"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[9999] flex flex-col items-center overflow-hidden bg-background px-8 text-foreground"
            style={{ fontFamily: IOS_FONT }}
          >
            <div className="flex w-full max-w-sm flex-1 flex-col items-center justify-center text-center">
              <motion.div
                key={error ?? 'ok'}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={error ? { x: [0, -8, 8, -5, 5, 0], scale: 1, opacity: 1 } : { scale: 1, opacity: 1 }}
                transition={{ duration: error ? 0.4 : 0.3 }}
                className="relative"
              >
                <span
                  className={cn(
                    'flex h-[112px] w-[112px] items-center justify-center rounded-[34px] transition-colors duration-500',
                    isAuthenticated ? 'bg-[#34C759] text-white' : 'liquid-glass text-primary'
                  )}
                >
                  {isAuthenticated ? (
                    <ShieldCheck size={56} strokeWidth={1.6} />
                  ) : (
                    <ScanFace size={56} strokeWidth={1.3} className={cn(isAuthenticating && 'animate-pulse')} />
                  )}
                </span>

                {isAuthenticating && (
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'linear' }}
                    className="absolute inset-[-8px] rounded-[42px] border-2 border-primary/20 border-t-primary"
                  />
                )}
              </motion.div>

              <h1 className="mt-10 text-[28px] font-bold tracking-[-0.025em]">Verrouillé</h1>
              <p
                className={cn(
                  'mt-2 max-w-[280px] text-[17px] leading-snug',
                  error && !isAuthenticated ? 'text-destructive' : 'text-muted-foreground'
                )}
                aria-live="polite"
              >
                {message}
              </p>
            </div>

            <div className="w-full max-w-sm pb-[calc(env(safe-area-inset-bottom,0px)+32px)]">
              <Button
                size="lg"
                className="w-full"
                variant={isAuthenticated ? 'accent' : 'default'}
                disabled={isAuthenticating || isAuthenticated}
                hapticIntensity="medium"
                onClick={() => handleAuthenticate(true)}
              >
                {isAuthenticated ? (
                  'Ouverture…'
                ) : isAuthenticating ? (
                  'Vérification…'
                ) : (
                  <>
                    <ScanFace /> Déverrouiller
                  </>
                )}
              </Button>

              <p className="mt-5 flex items-center justify-center gap-1.5 text-[12px] text-muted-foreground/70">
                <Lock size={11} /> Protégé par la biométrie de votre appareil
              </p>
            </div>
          </motion.main>
        )}
      </AnimatePresence>
    </>
  );
}