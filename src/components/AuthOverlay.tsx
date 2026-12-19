'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ScanFace } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import { doc, onSnapshot } from 'firebase/firestore';
import { authenticateBiometrics, hasRegisteredBiometrics } from '@/lib/webauthn';
import { useUser } from '@/firebase/auth/use-user';
import { useFirestore } from '@/firebase/provider';
import { cn } from '@/lib/utils';

type AuthOverlayProps = {
  children: React.ReactNode;
};

const SF_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
// Gris de texte optimisé pour la lisibilité sur fond clair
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
  const [profileLoading, setProfileLoading] = useState(true);

  const requestInProgress = useRef(false);
  const authenticatedRef = useRef(false);
  const unlockTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const shouldReduceMotion = useReducedMotion();

  // Pages publiques de base
  const isPublicPage = pathname === '/' || pathname === '/welcome';
  // Pages d'authentification qui gèrent leur propre succès
  const isAuthPage = pathname === '/auth/login' || pathname === '/auth/register';

  const readSecuritySettings = useCallback(() => {
    if (typeof window === 'undefined') {
      return { biometricsEnabled: false, autoLockEnabled: false, hasCredential: false };
    }
    try {
      return {
        biometricsEnabled: window.localStorage.getItem('app-biometrics') === 'true',
        autoLockEnabled: window.localStorage.getItem('app-autolock') !== 'false',
        hasCredential: hasRegisteredBiometrics(),
      };
    } catch {
      return { biometricsEnabled: false, autoLockEnabled: false, hasCredential: false };
    }
  }, []);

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
        unlockTimer.current = setTimeout(() => setIsLocked(false), 900);
      } else if (manual) {
        setError('Authentification refusée');
      }
    } catch {
      if (manual) setError('Une erreur est survenue. Réessayez.');
    } finally {
      requestInProgress.current = false;
      setIsAuthenticating(false);
    }
  }, []);

  useEffect(() => {
    return () => {
      if (unlockTimer.current) clearTimeout(unlockTimer.current);
    };
  }, []);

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
      const unsub = onSnapshot(
        userRef,
        () => setProfileLoading(false),
        () => setProfileLoading(false)
      );
      return () => unsub();
    } else {
      setProfileLoading(false);
    }
  }, [user, loading, isPublicPage, isAuthPage, router, firestore, pathname]);

  useEffect(() => {
    if (isPublicPage || isAuthPage) {
      setIsLocked(false);
      return;
    }

    const settings = readSecuritySettings();
    if (settings.biometricsEnabled && settings.hasCredential && !authenticatedRef.current) {
      setIsLocked(true);
      const timer = setTimeout(() => handleAuthenticate(false), 500);
      return () => clearTimeout(timer);
    }
  }, [readSecuritySettings, isPublicPage, isAuthPage, handleAuthenticate]);

  useEffect(() => {
    if (isPublicPage || isAuthPage) return;

    const handleVisibilityChange = () => {
      const settings = readSecuritySettings();
      if (!(settings.biometricsEnabled && settings.hasCredential)) return;

      if (document.visibilityState === 'hidden' && settings.autoLockEnabled) {
        authenticatedRef.current = false;
        setIsAuthenticated(false);
        setIsLocked(true);
        setError(null);
      } else if (document.visibilityState === 'visible' && !authenticatedRef.current) {
        handleAuthenticate(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [readSecuritySettings, isPublicPage, isAuthPage, handleAuthenticate]);

  if (loading || profileLoading) return null;

  const showChildren = !isLocked || isAuthenticated;

  const overlayExit = shouldReduceMotion
    ? { opacity: 0 }
    : { opacity: 0, scale: 1.04, filter: 'blur(16px)' };

  const firstName = user?.displayName?.split(' ')[0];

  return (
    <>
      {showChildren && children}

      <AnimatePresence>
        {isLocked && (
          <motion.main
            key="auth-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Application verrouillée"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={overlayExit}
            transition={shouldReduceMotion ? { duration: 0 } : { duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-[9999] flex flex-col items-center bg-[#F2F2F7] px-8 text-[#1C1C1E]"
            style={{ fontFamily: SF_FONT }}
          >
            {/* Fond coloré Aurora */}
            <Aurora reduceMotion={!!shouldReduceMotion} />

            {/* Contenu central */}
            <div className="relative z-10 flex w-full max-w-[320px] flex-1 flex-col items-center justify-center text-center">
              <FaceGlyph
                state={isAuthenticated ? 'success' : error ? 'error' : isAuthenticating ? 'scanning' : 'idle'}
                reduceMotion={!!shouldReduceMotion}
                errorKey={error}
              />

              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="mt-10"
              >
                {firstName && (
                  <p className="text-[15px] font-medium" style={{ color: TEXT_SECONDARY }}>
                    Bonjour {firstName}
                  </p>
                )}
                <h1 className="mt-1 text-[32px] font-bold leading-[1.1] tracking-[-0.025em]">Verrouillé</h1>

                <div aria-live="polite" className="mt-2 min-h-[44px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={isAuthenticated ? 'ok' : (error ?? 'idle')}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="text-[17px] leading-snug tracking-[-0.01em]"
                      style={{ color: isAuthenticated ? '#248A3D' : error ? '#D70015' : TEXT_SECONDARY }}
                    >
                      {isAuthenticated
                        ? 'Bienvenue'
                        : (error ?? 'Authentifiez-vous pour ouvrir vos coffres.')}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>

            {/* Action ancrée en bas */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 w-full max-w-[340px] pb-[calc(env(safe-area-inset-bottom)+20px)]"
            >
              <motion.button
                onClick={() => handleAuthenticate(true)}
                disabled={isAuthenticating || isAuthenticated}
                whileTap={shouldReduceMotion ? undefined : { scale: 1.04 }}
                transition={{ type: 'spring', stiffness: 520, damping: 22 }}
                className={cn(
                  'relative flex h-[56px] w-full items-center justify-center overflow-hidden rounded-full text-[17px] font-semibold tracking-[-0.01em] text-white',
                  'transition-[background,box-shadow,opacity] duration-300',
                  isAuthenticated
                    ? 'bg-[linear-gradient(180deg,#5BDB7B_0%,#34C759_100%)] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.6),inset_0_-1px_0_rgba(0,0,0,0.08),0_14px_30px_-10px_rgba(52,199,89,0.65)]'
                    : 'bg-[linear-gradient(180deg,#4DB0FF_0%,#168FFF_100%)] shadow-[inset_0_1.5px_0_rgba(255,255,255,0.6),inset_0_-1px_0_rgba(0,0,0,0.08),0_14px_30px_-10px_rgba(22,143,255,0.7)]',
                  isAuthenticating && 'opacity-70'
                )}
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-x-1 top-[2px] h-[46%] rounded-full bg-gradient-to-b from-white/40 to-white/0"
                />
                <span className="relative z-10 flex items-center gap-2">
                  {isAuthenticated ? (
                    'Ouverture…'
                  ) : isAuthenticating ? (
                    'Vérification…'
                  ) : (
                    <>
                      <ScanFace size={22} strokeWidth={1.9} />
                      Déverrouiller
                    </>
                  )}
                </span>
              </motion.button>

              <p className="mt-3 text-center text-[13px]" style={{ color: TEXT_SECONDARY }}>
                Protégé par Face ID ou Touch ID
              </p>
            </motion.div>
          </motion.main>
        )}
      </AnimatePresence>
    </>
  );
}

/* ----------------- FOND AURORE ----------------- */

const BLOBS = [
  { cls: '-top-24 -left-24 h-[380px] w-[380px] bg-[#168FFF]/35', x: [0, 40, 0], y: [0, 30, 0], d: 18 },
  { cls: 'top-[16%] -right-28 h-[340px] w-[340px] bg-[#5AC8FA]/40', x: [0, -30, 0], y: [0, 40, 0], d: 22 },
  { cls: 'bottom-[22%] -left-28 h-[320px] w-[320px] bg-[#FFEE00]/25', x: [0, 30, 0], y: [0, -30, 0], d: 26 },
  { cls: '-bottom-28 -right-16 h-[360px] w-[360px] bg-[#5856D6]/25', x: [0, -40, 0], y: [0, -20, 0], d: 20 },
];

function Aurora({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {BLOBS.map((b, i) => (
        <motion.div
          key={i}
          className={cn('absolute rounded-full blur-[90px]', b.cls)}
          animate={reduceMotion ? undefined : { x: b.x, y: b.y }}
          transition={{ duration: b.d, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/* ----------------- GLYPHE FACE ID (Liquid Glass) ----------------- */

type GlyphState = 'idle' | 'scanning' | 'success' | 'error';

function FaceGlyph({
  state,
  reduceMotion,
  errorKey,
}: {
  state: GlyphState;
  reduceMotion: boolean;
  errorKey: string | null;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.88 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.05 }}
      className={cn(
        'relative flex h-[132px] w-[132px] items-center justify-center rounded-[44px]',
        'bg-white/35 backdrop-blur-[22px] backdrop-saturate-[180%]',
        'shadow-[inset_0_1.5px_0_rgba(255,255,255,0.95),inset_0_-1px_0_rgba(255,255,255,0.35),inset_0_0_0_1px_rgba(255,255,255,0.45),0_30px_60px_-24px_rgba(10,60,140,0.4)]',
        '[@media(prefers-reduced-transparency:reduce)]:bg-white [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none',
        'contrast-more:bg-white contrast-more:backdrop-blur-none'
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[11px] rounded-[34px] bg-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),inset_0_-10px_18px_rgba(22,143,255,0.08)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-[44px] bg-[linear-gradient(135deg,rgba(255,255,255,0.75)_0%,rgba(255,255,255,0)_36%)]"
      />

      <AnimatePresence mode="wait" initial={false}>
        {state === 'success' ? (
          <motion.svg
            key="success"
            className="relative z-10"
            width="64"
            height="64"
            viewBox="0 0 64 64"
            fill="none"
            stroke={GREEN}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.circle
              cx="32"
              cy="32"
              r="26"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.45, ease: 'easeOut' }}
            />
            <motion.path
              d="M21 33.5 L29 41 L44 24"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: reduceMotion ? 0 : 0.35, delay: reduceMotion ? 0 : 0.3, ease: 'easeOut' }}
            />
          </motion.svg>
        ) : (
          <motion.div
            key={`face-${errorKey ?? 'ok'}`}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={
              state === 'error' && !reduceMotion
                ? { opacity: 1, scale: 1, x: [0, -8, 8, -5, 5, 0] }
                : { opacity: 1, scale: 1, x: 0 }
            }
            exit={{ opacity: 0 }}
            transition={{ duration: state === 'error' ? 0.45 : 0.25 }}
            className={cn(
              'relative z-10 transition-colors duration-300',
              state === 'error' ? 'text-[#FF3B30]' : 'text-primary'
            )}
          >
            <ScanFace size={64} strokeWidth={1.3} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Anneau de vérification tournant */}
      {state === 'scanning' && !reduceMotion && (
        <motion.div
          aria-hidden
          className="absolute inset-[-7px] rounded-[51px] border-[2.5px] border-primary/15 border-t-primary"
          animate={{ rotate: 360 }}
          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
        />
      )}
    </motion.div>
  );
}
