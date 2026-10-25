'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface MathDisplayProps {
  expression: string;
  result: string;
  error?: string;
  className?: string;
  fixed?: boolean;
}

/**
 * Composant d'affichage pour la calculatrice.
 * Affiche l'expression en cours et le résultat ou l'erreur.
 */
export function MathDisplay({ expression, result, error, className, fixed = false }: MathDisplayProps) {
  return (
    <section 
      className={cn(
        "math-calc-display flex flex-col items-end gap-2 px-4 transition-all duration-300",
        fixed ? [
          "fixed z-10",
          "portrait:bottom-[max(400px,58dvh)] portrait:left-0 portrait:right-0 portrait:px-6 portrait:pb-8",
          "landscape:top-0 landscape:left-0 landscape:bottom-0 landscape:right-[45%] landscape:justify-center landscape:items-end landscape:pr-12"
        ] : "mb-8",
        className
      )}
    >
      <div className="text-right text-2xl sm:text-3xl font-medium text-neutral-300 tracking-tight tabular-nums truncate w-full">
        {expression || '0'}
      </div>
      <div className="text-right text-6xl sm:text-7xl font-light tracking-tighter text-neutral-900 break-all tabular-nums">
        {result || (error ? <span className="text-rose-500 text-sm font-bold uppercase tracking-widest">{error}</span> : '0')}
      </div>
    </section>
  );
}
