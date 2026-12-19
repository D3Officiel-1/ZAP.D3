'use client';

import React, { useEffect, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Check, X, Fingerprint } from 'lucide-react';
import { cn } from '@/lib/utils';

/* =========================================================
   Kit d'interface iOS partagé par les pages de réglages
   ========================================================= */

export const IOS_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
export const SECONDARY = '#8E8E93';
export const RED = '#FF3B30';
export const GREEN = '#34C759';

const CARD =
  'overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]';

/* ---------- Défilement : true quand le grand titre a quitté l'écran ---------- */
export function useScrolled(threshold = 40) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return scrolled;
}

/* ---------- Barre de navigation (page poussée) ---------- */
export function NavBar({
  title,
  backLabel = 'Retour',
  onBack,
  scrolled,
}: {
  title: string;
  backLabel?: string;
  onBack: () => void;
  scrolled: boolean;
}) {
  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 pt-safe transition-[background-color,box-shadow] duration-300',
        scrolled
          ? 'bg-[#F2F2F7]/70 shadow-[0_0.5px_0_rgba(0,0,0,0.12)] backdrop-blur-2xl backdrop-saturate-[180%]'
          : 'bg-transparent'
      )}
    >
      <div className="relative mx-auto flex h-11 max-w-[640px] items-center px-3">
        <button
          onClick={onBack}
          className="flex items-center py-1 pr-2 text-[17px] text-primary transition-opacity active:opacity-40"
        >
          <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1" />
          {backLabel}
        </button>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <AnimatePresence>
            {scrolled && (
              <motion.h1
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className="text-[17px] font-semibold tracking-[-0.01em]"
              >
                {title}
              </motion.h1>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}

export function LargeTitle({ children }: { children: ReactNode }) {
  return <h1 className="pt-1 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">{children}</h1>;
}

/* ---------- Groupes de réglages ---------- */
export function Group({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  return (
    <section>
      {title && (
        <h3 className="px-4 pb-1.5 text-[13px] font-normal uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>
          {title}
        </h3>
      )}
      <div className={CARD}>{children}</div>
      {footer && (
        <p className="px-4 pt-2 text-[13px] leading-snug" style={{ color: SECONDARY }}>
          {footer}
        </p>
      )}
    </section>
  );
}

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
  iconBg: string;
  label: string;
  right?: ReactNode;
  value?: string;
  onClick?: () => void;
  isLast?: boolean;
  destructive?: boolean;
}) {
  const content = (
    <>
      <div
        className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] text-white"
        style={{ backgroundColor: destructive ? RED : iconBg }}
      >
        <Icon size={17} strokeWidth={2.4} />
      </div>
      <span
        className="flex-1 truncate text-[17px] tracking-[-0.01em]"
        style={destructive ? { color: RED } : undefined}
      >
        {label}
      </span>
      {value && (
        <span className="text-[17px]" style={{ color: SECONDARY }}>
          {value}
        </span>
      )}
      {right}
      {onClick && !right && <ChevronRight size={15} strokeWidth={2.6} style={{ color: '#C7C7CC' }} />}

      {!isLast && <span className="absolute bottom-0 left-[58px] right-0 h-[0.5px] bg-black/[0.12]" />}
    </>
  );

  const base = 'relative flex min-h-[48px] w-full items-center gap-3 px-4 py-2 text-left';

  if (onClick) {
    return (
      <button onClick={onClick} className={cn(base, 'transition-colors duration-100 active:bg-black/[0.04]')}>
        {content}
      </button>
    );
  }
  return <div className={base}>{content}</div>;
}

/* ---------- Interrupteur iOS (51 × 31) ---------- */
export function IOSSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-300"
      style={{ backgroundColor: checked ? GREEN : '#E9E9EA' }}
    >
      <motion.span
        initial={false}
        animate={{ x: checked ? 20 : 0 }}
        transition={{ type: 'spring', stiffness: 520, damping: 34 }}
        className="absolute left-[2px] top-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.15),0_1px_1px_rgba(0,0,0,0.16),0_3px_1px_rgba(0,0,0,0.1)]"
      />
    </button>
  );
}

/* ---------- Feuille d'action (confirmation destructive) ---------- */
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
            transition={{ duration: 0.25 }}
            onClick={() => !busy && onClose()}
            className="fixed inset-0 z-[200] bg-black/30 backdrop-blur-[2px]"
          />
          <motion.div
            key="sheet"
            role="dialog"
            aria-modal="true"
            initial={{ y: '110%' }}
            animate={{ y: 0 }}
            exit={{ y: '110%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 38 }}
            className="fixed inset-x-0 bottom-0 z-[210] mx-auto w-full max-w-[640px] space-y-2 px-2 pb-[calc(env(safe-area-inset-bottom)+8px)]"
            style={{ fontFamily: IOS_FONT }}
          >
            <div className="overflow-hidden rounded-[14px] bg-white/90 backdrop-blur-2xl backdrop-saturate-[180%]">
              <p className="px-6 py-3.5 text-center text-[13px] font-medium leading-snug" style={{ color: SECONDARY }}>
                {message}
              </p>
              <div className="h-[0.5px] bg-black/[0.12]" />
              <button
                onClick={onConfirm}
                disabled={busy}
                className="w-full py-4 text-[20px] transition-colors duration-100 active:bg-black/[0.06] disabled:opacity-50"
                style={{ color: RED }}
              >
                {busy ? busyLabel : confirmLabel}
              </button>
            </div>

            <button
              onClick={onClose}
              disabled={busy}
              className="w-full rounded-[14px] bg-white py-4 text-[20px] font-semibold text-primary transition-colors duration-100 active:bg-neutral-100 disabled:opacity-50"
            >
              Annuler
            </button>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ---------- Feuille biométrie : intro → analyse → succès / erreur ---------- */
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
            transition={{ duration: 0.25 }}
            onClick={() => step !== 'scanning' && onClose()}
            className="fixed inset-0 z-[200] bg-black/30 backdrop-blur-[2px]"
          />
          <div className="pointer-events-none fixed inset-0 z-[210] flex items-center justify-center p-6">
            <motion.div
              key="card"
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.92, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 8 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="pointer-events-auto w-full max-w-[320px] rounded-[28px] bg-white/95 p-6 text-center shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)] backdrop-blur-2xl"
              style={{ fontFamily: IOS_FONT }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {step === 'intro' && (
                  <motion.div key="intro" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[20px] bg-primary/10 text-primary">
                      <Fingerprint size={34} strokeWidth={1.8} />
                    </div>
                    <h3 className="mt-4 text-[20px] font-semibold tracking-[-0.015em]">{title}</h3>
                    <p className="mt-1 text-[15px] leading-snug" style={{ color: SECONDARY }}>{description}</p>
                    <button
                      onClick={onStart}
                      className="mt-6 h-[50px] w-full rounded-full bg-primary text-[17px] font-semibold text-white shadow-[0_10px_24px_-8px_rgba(22,143,255,0.7),inset_0_1px_0_rgba(255,255,255,0.3)] transition-transform active:scale-[0.98]"
                    >
                      {actionLabel}
                    </button>
                    <button onClick={onClose} className="mt-3 text-[17px] text-primary active:opacity-40">
                      Plus tard
                    </button>
                  </motion.div>
                )}

                {step === 'scanning' && (
                  <motion.div key="scanning" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-6">
                    <div className="relative mx-auto h-16 w-16">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                        className="absolute inset-0 rounded-full border-[3px] border-primary/15 border-t-primary"
                      />
                      <div className="absolute inset-0 flex items-center justify-center text-primary">
                        <Fingerprint size={26} strokeWidth={1.8} />
                      </div>
                    </div>
                    <p className="mt-5 text-[17px] font-medium">Vérification…</p>
                  </motion.div>
                )}

                {step === 'success' && (
                  <motion.div key="success" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="py-4">
                    <motion.div
                      initial={{ scale: 0.4 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                      className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: GREEN }}
                    >
                      <Check size={34} strokeWidth={3} />
                    </motion.div>
                    <p className="mt-4 text-[20px] font-semibold tracking-[-0.015em]">{successTitle}</p>
                  </motion.div>
                )}

                {step === 'error' && (
                  <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                    <div
                      className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: RED }}
                    >
                      <X size={32} strokeWidth={3} />
                    </div>
                    <h3 className="mt-4 text-[20px] font-semibold tracking-[-0.015em]">Échec de la vérification</h3>
                    <p className="mt-1 text-[15px] leading-snug" style={{ color: SECONDARY }}>
                      L’appareil n’a pas pu confirmer votre identité. Réessayez.
                    </p>
                    <button
                      onClick={onStart}
                      className="mt-6 h-[50px] w-full rounded-full bg-primary text-[17px] font-semibold text-white transition-transform active:scale-[0.98]"
                    >
                      Réessayer
                    </button>
                    <button onClick={onClose} className="mt-3 text-[17px] text-primary active:opacity-40">
                      Fermer
                    </button>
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
