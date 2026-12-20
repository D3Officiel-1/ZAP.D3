'use client';

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { IOS_FONT } from '@/components/ios-ui';

/* =========================================================
   AUTH — iOS 27
   Cadre commun de connexion / inscription : titre,
   étapes animées, champ avec icône, pastilles de progression.
   ========================================================= */

export function AuthShell({
  title,
  subtitle,
  step,
  totalSteps,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  step: number;
  totalSteps: number;
  onBack?: () => void;
  footer?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col overflow-hidden bg-background px-6 pb-safe pt-safe text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col">
        {/* En-tête */}
        <header className="pb-8 pt-12">
          <p className="text-[13px] font-semibold uppercase tracking-[0.06em] text-primary">D3 Épargne</p>
          <h1 className="mt-2 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">{title}</h1>
          {subtitle && <p className="mt-2 text-[17px] leading-snug text-muted-foreground">{subtitle}</p>}
        </header>

        {/* Étapes */}
        <div className="flex-1">{children}</div>

        {/* Pied */}
        <footer className="flex flex-col items-center gap-5 pb-6 pt-8">
          {footer}
          <div className="flex items-center gap-1.5" aria-hidden>
            {Array.from({ length: totalSteps }, (_, i) => (
              <span
                key={i}
                className={cn(
                  'h-1.5 rounded-full transition-all duration-300',
                  step === i + 1 ? 'w-5 bg-primary' : 'w-1.5 bg-[var(--fill)]'
                )}
              />
            ))}
          </div>
        </footer>
      </div>
    </div>
  );
}

/** Panneau d'étape : glisse dans le sens de la navigation (avant / arrière). */
export function StepPanel({
  stepKey,
  direction,
  children,
}: {
  stepKey: string | number;
  direction: 1 | -1;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence mode="wait" custom={direction} initial={false}>
      <motion.div
        key={stepKey}
        custom={direction}
        variants={{
          enter: (d: number) => ({ x: d * 36, opacity: 0 }),
          center: { x: 0, opacity: 1 },
          exit: (d: number) => ({ x: d * -36, opacity: 0 }),
        }}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="w-full space-y-6"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/** Champ avec libellé, icône à gauche et élément optionnel à droite. */
export const AuthField = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<'input'> & {
    label: string;
    icon: LucideIcon;
    trailing?: React.ReactNode;
    invalid?: boolean;
  }
>(({ label, icon: Icon, trailing, invalid, className, id, ...props }, ref) => {
  const fieldId = id ?? `field-${label.toLowerCase().replace(/\s+/g, '-')}`;

  return (
    <div className="space-y-2">
      <label htmlFor={fieldId} className="ml-1 block text-[13px] text-muted-foreground">
        {label}
      </label>
      <div className="relative">
        <Icon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={ref}
          id={fieldId}
          invalid={invalid}
          className={cn('h-[54px] pl-12', trailing ? 'pr-12' : undefined, className)}
          {...props}
        />
        {trailing && <div className="absolute right-3 top-1/2 -translate-y-1/2">{trailing}</div>}
      </div>
    </div>
  );
});
AuthField.displayName = 'AuthField';
