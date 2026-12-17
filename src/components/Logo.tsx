
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: number;
  status?: 'drawing' | 'visible' | 'hidden';
}

export function Logo({ className, size = 80, status = 'visible' }: LogoProps) {
  // Variantes pour le dessin au trait ultra-fluide et stylisé
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    drawing: (i: number) => ({
      pathLength: 1,
      opacity: 1,
      transition: {
        pathLength: { 
          delay: i * 0.3, 
          duration: 1.5, 
          ease: [0.43, 0.13, 0.23, 0.96] 
        },
        opacity: { delay: i * 0.3, duration: 0.4 }
      }
    }),
    visible: { 
      pathLength: 1, 
      opacity: 1,
      transition: { duration: 0.8 }
    }
  };

  return (
    <div 
      className={cn("relative flex items-center justify-center select-none pointer-events-none", className)}
      style={{ width: size, height: size }}
    >
      <motion.svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        initial="hidden"
        animate={status}
      >
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--primary) / 0.8)" />
          </linearGradient>
        </defs>

        {/* Billet de banque (Trait 1) */}
        <motion.rect
          x="35" y="25" width="40" height="20" rx="2"
          stroke="currentColor"
          strokeWidth="1.2"
          className="text-neutral-200"
          variants={draw}
          custom={0}
          style={{ rotate: -10, transformOrigin: '55px 35px' }}
        />

        {/* Corps du portefeuille (Trait 2) */}
        <motion.rect
          x="20" y="40" width="60" height="45" rx="10"
          stroke="url(#logoGradient)"
          strokeWidth="2.5"
          variants={draw}
          custom={1}
        />

        {/* Rabat du portefeuille (Trait 3) */}
        <motion.path
          d="M20 48C20 44 24 40 28 40H72C76 40 80 44 80 48V55C80 59 76 63 72 63H28C24 63 20 59 20 55V48Z"
          stroke="url(#logoGradient)"
          strokeWidth="2.5"
          variants={draw}
          custom={2}
        />

        {/* Bouton de fermeture (Trait 4) */}
        <motion.circle
          cx="70" cy="51.5" r="3.5"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-primary"
          variants={draw}
          custom={3}
        />
      </motion.svg>
    </div>
  );
}
