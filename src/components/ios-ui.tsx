'use client';

import React, { useCallback, useEffect, useId, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Fingerprint, X } from 'lucide-react';
import { cn } from '@/lib/utils';

/* =========================================================
   iOS 27 — Composants signature
   Sobres, fluides, clairs / sombres, accessibles.
   ========================================================= */

export const IOS_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
export const SECONDARY = '#8E8E93';
export const RED = '#FF3B30';
export const GREEN = '#34C759';

/* ---------- Haptique ---------- */

/**
 * Déclenche une vibration haptique en utilisant l'API native du navigateur.
 * Idéal pour renforcer la sensation de manipulation d'objets réels.
 */
export function haptic(
  intensity: 'selection' | 'light' | 'medium' | 'heavy' | 'success' | 'error' = 'light'
) {
  if (typeof navigator === 'undefined' || !navigator.vibrate) return;

  switch (intensity) {
    case 'selection': navigator.vibrate(3); break;
    case 'light': navigator.vibrate(6); break;
    case 'medium': navigator.vibrate(12); break;
    case 'heavy': navigator.vibrate(24); break;
    case 'success': navigator.vibrate([8, 40, 8]); break;
    case 'error': navigator.vibrate([15, 30, 15, 30, 15]); break;
  }
}

/* ---------- Hooks ---------- */

/** Détecte le défilement pour adapter la barre de navigation. */
export function useScrolled(threshold = 20) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [threshold]);

  return scrolled;
}

/** Échap pour fermer + verrouillage du défilement du fond pendant qu'une feuille est ouverte. */
function useModal(active: boolean, onEscape: () => void) {
  useEffect(() => {
    if (!active) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEscape();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [active, onEscape]);
}

/* ---------- Navigation ---------- */

/** Barre de navigation : bouton retour en verre, titre qui apparaît au défilement. */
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
        'fixed inset-x-0 top-0 z-[100] pt-safe transition-[background-color,box-shadow] duration-300',
        scrolled
          ? 'bg-background/70 backdrop-blur-2xl backdrop-saturate-[180%] [box-shadow:0_0.5px_0_var(--separator)]'
          : 'bg-transparent'
      )}
    >
      <div className="relative mx-auto flex h-[52px] max-w-[640px] items-center justify-between px-4">
        {onBack ? (
          <button
            type="button"
            onClick={handleBack}
            aria-label={backLabel}
            className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary transition-transform active:scale-90"
          >
            <ChevronLeft size={22} strokeWidth={2.3} className="-ml-0.5" />
          </button>
        ) : (
          <div className="h-9 w-9" />
        )}

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <AnimatePresence>
            {scrolled && (
              <motion.p
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.2 }}
                className="max-w-[200px] truncate text-[17px] font-semibold tracking-[-0.01em]"
              >
                {title}
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <div className="flex min-w-9 items-center justify-end">{rightItem}</div>
      </div>
    </header>
  );
}

export function LargeTitle({
  children,
  subtitle,
}: {
  children: ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="px-1 pt-1">
      <h1 className="text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">{children}</h1>
      {subtitle && (
        <p className="mt-1 text-[15px] leading-snug text-muted-foreground">{subtitle}</p>
      )}
    </div>
  );
}

/* ---------- Listes groupées ---------- */

export function Group({
  title,
  footer,
  children,
}: {
  title?: string;
  footer?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-1.5">
      {title && (
        <h3 className="px-4 text-[13px] font-normal uppercase tracking-[0.02em] text-muted-foreground">
          {title}
        </h3>
      )}
      <div className="overflow-hidden rounded-[24px] bg-card shadow-apple border border-neutral-100/50">
        {children}
      </div>
      {footer && (
        <p className="px-4 text-[13px] leading-snug text-muted-foreground">{footer}</p>
      )}
    </section>
  );
}

/**
 * Ligne de réglage.
 * Si `right` est fourni (ex. un interrupteur), la ligne devient un conteneur simple
 * pour éviter d'imbriquer un bouton dans un bouton.
 */
export function SettingsRow({
  icon: Icon,
  iconBg,
  label,
  subtitle,
  right,
  value,
  onClick,
  isLast = false,
  destructive = false,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  iconBg?: string;
  label: string;
  subtitle?: string;
  right?: ReactNode;
  value?: string;
  onClick?: () => void;
  isLast?: boolean;
  destructive?: boolean;
}) {
  const handleClick = useCallback(() => {
    if (!onClick) return;
    haptic('light');
    onClick();
  }, [onClick]);

  const content = (
    <>
      <span
        className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] text-white"
        style={{ backgroundColor: destructive ? RED : iconBg || 'hsl(var(--primary))' }}
      >
        <Icon size={17} strokeWidth={2.2} />
      </span>

      <span className="min-w-0 flex-1">
        <span
          className={cn(
            'block truncate text-[17px] tracking-[-0.01em]',
            destructive && 'font-medium text-destructive'
          )}
        >
          {label}
        </span>
        {subtitle && (
          <span className="block truncate text-[13px] text-muted-foreground">{subtitle}</span>
        )}
      </span>

      {value && <span className="text-[17px] text-muted-foreground">{value}</span>}
      {right}
      {onClick && !right && (
        <ChevronRight size={15} strokeWidth={2.6} className="shrink-0 text-muted-foreground/50" />
      )}

      {!isLast && (
        <span
          aria-hidden
          className="absolute bottom-0 left-[62px] right-0 h-[0.5px] bg-[var(--separator)]"
        />
      )}
    </>
  );

  const base =
    'relative flex min-h-[52px] w-full items-center gap-3 px-4 py-2 text-left transition-colors duration-100';

  if (onClick && !right) {
    return (
      <button type="button" onClick={handleClick} className={cn(base, 'active:bg-[var(--fill-pressed)]')}>
        {content}
      </button>
    );
  }

  return (
    <div className={base} onClick={onClick ? handleClick : undefined}>
      {content}
    </div>
  );
}

/* ---------- Interrupteur iOS (51 × 31) ---------- */
export function IOSSwitch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => {
        haptic('light');
        onChange(!checked);
      }}
      className="relative h-[31px] w-[51px] shrink-0 rounded-full transition-colors duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 disabled:opacity-40"
      style={{ backgroundColor: checked ? GREEN : 'var(--fill)' }}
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

/* ---------- Contrôle segmenté ---------- */

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  const id = useId();

  return (
    <div
      role="tablist"
      aria-label={label}
      className={cn('relative flex rounded-[12px] bg-[var(--fill)] p-[2px]', className)}
    >
      {options.map((option) => {
        const active = option.value === value;

        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => {
              if (active) return;
              haptic('selection');
              onChange(option.value);
            }}
            className="relative h-8 flex-1 rounded-[10px] text-[13px] transition-colors duration-200"
          >
            {active && (
              <motion.span
                layoutId={`segmented-${id}`}
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                className="absolute inset-0 rounded-[10px] bg-card shadow-[0_3px_8px_rgba(0,0,0,0.12),0_0_0_0.5px_rgba(0,0,0,0.04)]"
              />
            )}
            <span
              className={cn(
                'relative z-10',
                active ? 'font-semibold text-foreground' : 'font-medium text-foreground/70'
              )}
            >
              {option.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/* ---------- État vide ---------- */

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-8 py-14 text-center">
      <span className="mb-2 flex h-14 w-14 items-center justify-center rounded-[20px] bg-[var(--fill-secondary)] text-muted-foreground">
        <Icon size={26} strokeWidth={1.7} />
      </span>
      <p className="text-[20px] font-semibold tracking-[-0.014em]">{title}</p>
      {description && (
        <p className="max-w-[280px] text-[15px] leading-snug text-muted-foreground">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/* ---------- Feuille d'action ---------- */

export function ActionSheet({
  open,
  onClose,
  message,
  confirmLabel,
  busyLabel = 'Veuillez patienter…',
  busy = false,
  destructive = true,
  onConfirm,
}: {
  open: boolean;
  onClose: () => void;
  message: string;
  confirmLabel: string;
  busyLabel?: string;
  busy?: boolean;
  destructive?: boolean;
  onConfirm: () => void;
}) {
  const close = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);

  useModal(open, close);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="fixed inset-0 z-[500] bg-black/30 backdrop-blur-[2px]"
            />
            <motion.div
              key="sheet"
              role="dialog"
              aria-modal="true"
              aria-label={message}
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 380, damping: 36 }}
              className="fixed inset-x-0 bottom-0 z-[501] mx-auto w-full max-w-[640px] space-y-2 px-2 pb-[calc(env(safe-area-inset-bottom,0px)+8px)]"
            >
              <div className="overflow-hidden rounded-[24px] bg-[var(--glass-bg-strong)] backdrop-blur-2xl backdrop-saturate-[180%] [box-shadow:var(--glass-shadow)]">
                <p className="px-6 py-4 text-center text-[13px] font-medium leading-snug text-muted-foreground">
                  {message}
                </p>
                <div className="h-[0.5px] bg-[var(--separator)]" />
                <button
                  type="button"
                  onClick={() => {
                    haptic('heavy');
                    onConfirm();
                  }}
                  disabled={busy}
                  className={cn(
                    'w-full py-[17px] text-[19px] transition-colors active:bg-[var(--fill-pressed)] disabled:opacity-50',
                    destructive ? 'text-destructive font-medium' : 'font-medium text-primary'
                  )}
                >
                  {busy ? busyLabel : confirmLabel}
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  haptic('light');
                  onClose();
                }}
                disabled={busy}
                className="w-full rounded-[24px] bg-card py-[17px] text-[19px] font-semibold text-primary transition-opacity active:opacity-70 disabled:opacity-50"
              >
                Annuler
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}

/* ---------- Biométrie ---------- */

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
  const close = useCallback(() => {
    if (step !== 'scanning') onClose();
  }, [step, onClose]);

  useModal(open, close);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={close}
              className="fixed inset-0 z-[500] bg-black/40"
            />
            <div className="pointer-events-none fixed inset-0 z-[501] flex items-center justify-center p-6">
              <motion.div
                key="card"
                role="dialog"
                aria-modal="true"
                aria-label={title}
                initial={{ opacity: 0, scale: 0.92, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 8 }}
                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                className="pointer-events-auto w-full max-w-[320px] rounded-[32px] bg-[var(--glass-bg-strong)] p-7 text-center backdrop-blur-2xl backdrop-saturate-[180%] [box-shadow:var(--glass-shadow)]"
              >
                <AnimatePresence mode="wait">
                  {step === 'intro' && (
                    <motion.div
                      key="intro"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[22px] bg-primary/10 text-primary">
                        <Fingerprint size={34} strokeWidth={1.5} />
                      </div>
                      <h3 className="mt-5 text-[20px] font-bold tracking-[-0.014em]">{title}</h3>
                      <p className="mt-2 text-[15px] leading-snug text-muted-foreground">
                        {description}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          haptic('medium');
                          onStart();
                        }}
                        className="press mt-7 h-[50px] w-full rounded-full bg-primary text-[17px] font-semibold text-white shadow-apple-lg"
                      >
                        {actionLabel}
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-4 text-[17px] font-medium text-primary transition-opacity active:opacity-40"
                      >
                        Plus tard
                      </button>
                    </motion.div>
                  )}

                  {step === 'scanning' && (
                    <motion.div
                      key="scanning"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="py-8"
                    >
                      <div className="relative mx-auto h-16 w-16">
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1.1, repeat: Infinity, ease: 'linear' }}
                          className="absolute inset-0 rounded-full border-[3px] border-primary/20 border-t-primary"
                        />
                        <div className="absolute inset-0 flex items-center justify-center text-primary/40">
                          <Fingerprint size={28} />
                        </div>
                      </div>
                      <p className="mt-6 text-[17px] font-semibold">Authentification…</p>
                    </motion.div>
                  )}

                  {step === 'success' && (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, scale: 0.85 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                      className="py-6"
                    >
                      <div
                        className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: GREEN }}
                      >
                        <Check size={34} strokeWidth={3} />
                      </div>
                      <p className="mt-5 text-[20px] font-bold tracking-[-0.014em]">
                        {successTitle}
                      </p>
                    </motion.div>
                  )}

                  {step === 'error' && (
                    <motion.div
                      key="error"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <motion.div
                        animate={{ x: [0, -6, 6, -4, 4, 0] }}
                        transition={{ duration: 0.4 }}
                        className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-white"
                        style={{ backgroundColor: RED }}
                      >
                        <X size={30} strokeWidth={3} />
                      </motion.div>
                      <h3 className="mt-5 text-[20px] font-bold tracking-[-0.014em]">Échec</h3>
                      <p className="mt-2 text-[15px] leading-snug text-muted-foreground">
                        L’identité n’a pas pu être confirmée. Réessayez.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          haptic('medium');
                          onStart();
                        }}
                        className="press mt-7 h-[50px] w-full rounded-full bg-primary text-[17px] font-semibold text-white shadow-apple-lg"
                      >
                        Réessayer
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-4 text-[17px] font-medium text-primary transition-opacity active:opacity-40"
                      >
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
    </MotionConfig>
  );
}
