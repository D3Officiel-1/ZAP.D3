
'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LogoProps {
  className?: string;
  size?: number;
  animated?: boolean;
}

export function Logo({ className, size = 80, animated = false }: LogoProps) {
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i: number) => {
      const delay = 1 + i * 0.5;
      return {
        pathLength: 1,
        opacity: 1,
        transition: {
          pathLength: { delay, type: "spring", duration: 1.5, bounce: 0 },
          opacity: { delay, duration: 0.01 }
        }
      };
    }
  };

  return (
    <div 
      className={cn("flex items-center justify-center select-none pointer-events-none", className)}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--primary) / 0.8)" />
          </linearGradient>
        </defs>

        {/* Billet de banque */}
        <motion.rect
          x="35" y="25" width="40" height="20" rx="2"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-neutral-200"
          variants={animated ? draw : {}}
          initial="hidden"
          animate="visible"
          custom={0}
          style={{ rotate: -10, transformOrigin: '55px 35px' }}
        />

        {/* Corps du portefeuille */}
        <motion.rect
          x="20" y="40" width="60" height="45" rx="8"
          stroke="url(#logoGradient)"
          strokeWidth="2"
          variants={animated ? draw : {}}
          initial="hidden"
          animate="visible"
          custom={1}
        />

        {/* Rabat du portefeuille */}
        <motion.path
          d="M20 48C20 44 24 40 28 40H72C76 40 80 44 80 48V55C80 59 76 63 72 63H28C24 63 20 59 20 55V48Z"
          stroke="url(#logoGradient)"
          strokeWidth="2"
          variants={animated ? draw : {}}
          initial="hidden"
          animate="visible"
          custom={2}
        />

        {/* Bouton de fermeture */}
        <motion.circle
          cx="70" cy="51.5" r="4"
          stroke="currentColor"
          strokeWidth="1.5"
          className="text-amber-400"
          variants={animated ? draw : {}}
          initial="hidden"
          animate="visible"
          custom={3}
        />

        {/* Couture décorative */}
        <motion.path
          d="M25 78H75"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="2 2"
          className="text-neutral-200"
          variants={animated ? draw : {}}
          initial="hidden"
          animate="visible"
          custom={4}
        />
      </svg>
    </div>
  );
}
