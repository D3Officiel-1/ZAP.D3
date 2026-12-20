'use client';

import React, { useEffect, useState, type ReactNode, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check, X, Fingerprint } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Utilitaires et composants UI Signature iOS 27.
 * Utilise les API natives du navigateur pour une sensation 100% PWA.
 */

export const IOS_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
export const SECONDARY = '#8E8E93';
export const RED = '#FF3B30';
export const GREEN = '#34C759';

/** Retour haptique via l'API native */
export function haptic(intensity: 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'light') {
  if (typeof navigator === 'undefined' || !navigator.vibrate) return;
  
  switch (intensity) {
    case 'light': navigator.vibrate(6); break;
    case 'medium': navigator.vibrate(12); break;
    case 'heavy': navigator.vibrate(24); break;
    case 'success': navigator.vibrate([8, 40, 8]); break;
    case 'error': navigator.vibrate([15, 30, 15, 30, 15]); break;
  }
}

/** Hook pour détecter le défilement et adapter le header */
export function useScrolled(threshold = 20) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > threshold);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  return scrolled;
}

/** Barre de navigation native-style */
export function NavBar({
  title,
  backLabel = 'Retour',
  onBack,
  scrolled,
  rightItem,
}: {
  title: string;
  backLabel?: string;
  onBack?: () => void;
  scrolled: boolean;
  rightItem?: ReactNode;
}) {
  const handleBack = useCallback(() => {
    haptic('light');
    onBack?.();
  }, [onBack]);

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-[100] pt-safe transition-all duration-300',
        scrolled
          ? 'bg-background/70 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_0.5px_0_var(--separator)]'
          : 'bg-transparent'
      )}
    >
      <div className="relative mx-auto flex h-11 max-w-[640px] items-center justify-between px-3">
        {onBack ? (
          <button
            onClick={handleBack}
            className="flex items-center py-1 pr-2 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1" />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>
        ) : <div className="w-10" />}

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <AnimatePresence>
            {scrolled && (
              <motion.h1
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="max-w-[200px] truncate text-[17px] font-semibold tracking-[-0.01em]"
              >
                {title}
              </motion.h1>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center justify-end">
          {rightItem}
        </div>
      </div>
    </header>
  );
}

export function LargeTitle({ children }: { children: ReactNode }) {
  return <h1 className="px-1 pt-1 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">{children}</h1>;
}

/** Groupe de réglages style iOS Inset Grouped */
export function Group({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  return (
    <section className="space-y-1.5">
      {title && (
        <h3 className="px-4 text-[13px] font-normal uppercase tracking-[0.02em] text-muted-foreground">
          {title}
        </h3>
      )}
      <div className="overflow-hidden rounded-[22px] bg-card shadow-apple border border-neutral-100/50">
        {children}
      </div>
      {footer && (
        <p className="px-4 text-[13px] leading-snug text-muted-foreground">
          {footer}
        </p>
      )}
    </section>
  );
}

/** Ligne de réglage standard */
export function SettingsRow({
  icon: Icon,
  iconBg,
  label,
  right,
  value,
  onClick,
  isLast = false,
  destructive = false,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  iconBg?: string;
  label: string;
  right?: ReactNode;
  value?: string;
  onClick?: () => void;
  isLast?: boolean;
  destructive?: boolean;
}) {
  const handleClick = useCallback(() => {
    if (onClick) {
      haptic('light');
      onClick();
    }
  }, [onClick]);

  const content = (
    <>
      <div
        className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] text-white"
        style={{ backgroundColor: destructive ? RED : (iconBg || '#007AFF') }}
      >
        <Icon size={17} strokeWidth={2.4} />
      </div>
      <span
        className={cn(
          "flex-1 truncate text-[17px] tracking-[-0.01em]",
          destructive && "text-[#FF3B30] font-medium"
        )}
      >
        {label}
      </span>
      {value && (
        <span className="text-[17px] text-muted-foreground">
          {value}
        </span>
      )}
      {right}
      {onClick && !right && <ChevronRight size={15} strokeWidth={2.6} className="text-neutral-300" />}

      {!isLast && <span className="absolute bottom-0 left-[62px] right-0 h-[0.5px] bg-border/50" />}
    </>
  );

  const baseCls = 'relative flex min-h-[48px] w-full items-center gap-3 px-4 py-2 text-left transition-colors duration-100';

  if (onClick) {
    return (
      <button onClick={handleClick} className={cn(baseCls, 'active:bg-neutral-50')}>
        {content}
      </button>
    );
  }
  return <div className={baseCls}>{content}</div>;
}

/** Interrupteur iOS natif */
export function IOSSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  const handleToggle = () => {
    haptic('medium');
    onChange(!checked);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={handleToggle}
      className="relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-300"
      style={{ backgroundColor: checked ? GREEN : 'rgba(120, 120, 128, 0.16)' }}
    >
      <motion.span
        initial={false}
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        className="absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.15),0_1px_1px_rgba(0,0,0,0.16)]"
      />
    </button>
  );
}

/** Feuille d'action iOS (Action Sheet) */
export function ActionSheet({
  open,
  onClose,
  message,
  confirmLabel,
  busyLabel = 'Veuillez patienter…',
  busy = false,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  message: string;
  confirmLabel: string;
  busyLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !busy && onClose()}
            className="fixed inset-0 z-[500] bg-black/30 backdrop-blur-[2px]"
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 350, damping: 35 }}
            className="fixed inset-x-0 bottom-0 z-[501] mx-auto w-full max-w-[640px] space-y-2 px-2 pb-[calc(env(safe-area-inset-bottom)+8px)]"
          >
            <div className="overflow-hidden rounded-[14px] bg-white/80 backdrop-blur-2xl">
              <p className="px-6 py-4 text-center text-[13px] font-medium leading-snug text-muted-foreground">
                {message}
              </p>
              <div className="h-[0.5px] bg-neutral-200" />
              <button
                onClick={() => { haptic('heavy'); onConfirm(); }}
                disabled={busy}
                className="w-full py-4 text-[20px] transition-colors active:bg-neutral-100/50 disabled:opacity-50 text-[#FF3B30]"
              >
                {busy ? busyLabel : confirmLabel}
              </button>
            </div>

            <button
              onClick={() => { haptic('light'); onClose(); }}
              disabled={busy}
              className="w-full rounded-[14px] bg-white py-4 text-[20px] font-semibold text-primary transition-colors active:bg-neutral-100 disabled:opacity-50"
            >
              Annuler
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/** Biométrie : Intro -> Scanning -> Success / Error */
export type BioStep = 'intro' | 'scanning' | 'success' | 'error';

export function BiometricSheet({
  open,
  step,
  title,
  description,
  actionLabel,
  successTitle,
  onStart,
  onClose,
}: {
  open: boolean;
  step: BioStep;
  title: string;
  description: string;
  actionLabel: string;
  successTitle: string;
  onStart: () => void;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => step !== 'scanning' && onClose()}
            className="fixed inset-0 z-[500] bg-black/40 backdrop-blur-sm"
          />
          <div className="pointer-events-none fixed inset-0 z-[501] flex items-center justify-center p-6">
            <motion.div
              key="card"
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="pointer-events-auto w-full max-w-[320px] rounded-[32px] bg-white/95 p-7 text-center shadow-2xl backdrop-blur-2xl"
            >
              <AnimatePresence mode="wait">
                {step === 'intro' && (
                  <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-primary/10 text-primary">
                      <Fingerprint size={36} strokeWidth={1.5} />
                    </div>
                    <h3 className="mt-5 text-[20px] font-bold tracking-tight">{title}</h3>
                    <p className="mt-2 text-[15px] leading-snug text-muted-foreground">{description}</p>
                    <button
                      onClick={() => { haptic('medium'); onStart(); }}
                      className="mt-7 h-12 w-full rounded-full bg-primary text-[17px] font-bold text-white shadow-lg shadow-primary/25 transition-transform active:scale-[0.98]"
                    >
                      {actionLabel}
                    </button>
                    <button onClick={onClose} className="mt-4 text-[17px] font-medium text-primary active:opacity-40">
                      Plus tard
                    </button>
                  </motion.div>
                )}

                {step === 'scanning' && (
                  <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-8">
                    <div className="relative mx-auto h-16 w-16">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-0 rounded-full border-[3px] border-primary/20 border-t-primary"
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-primary/40">
                        <Fingerprint size={28} />
                      </div>
                    </div>
                    <p className="mt-6 text-[17px] font-semibold text-neutral-800">Authentification…</p>
                  </motion.div>
                )}

                {step === 'success' && (
                  <motion.div key="success" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="py-6">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#34C759] text-white">
                      <Check size={36} strokeWidth={3} />
                    </div>
                    <p className="mt-5 text-[20px] font-bold tracking-tight">{successTitle}</p>
                  </motion.div>
                )}

                {step === 'error' && (
                  <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FF3B30] text-white">
                      <X size={32} strokeWidth={3} />
                    </div>
                    <h3 className="mt-5 text-[20px] font-bold">Échec</h3>
                    <p className="mt-2 text-[15px] text-muted-foreground">L’identité n’a pas pu être confirmée. Réessayez.</p>
                    <button
                      onClick={() => { haptic('medium'); onStart(); }}
                      className="mt-7 h-12 w-full rounded-full bg-primary text-[17px] font-bold text-white shadow-lg"
                    >
                      Réessayer
                    </button>
                    <button onClick={onClose} className="mt-4 text-[17px] text-primary">Fermer</button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
