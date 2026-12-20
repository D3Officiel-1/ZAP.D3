'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { IOS_FONT } from '@/components/ios-ui';

/* =========================================================
   CÉLÉBRATION — iOS 27
   Un grand check, quelques confettis discrets, un mot.
   Utilisée après une connexion ou une inscription.
   ========================================================= */

interface SuccessCelebrationProps {
  show: boolean;
  title?: string;
  subtitle?: string;
}

const CONFETTI_COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--accent))',
  '#34C759',
  '#FF9500',
];

type Particle = {
  id: number;
  x: number;
  y: number;
  rotation: number;
  color: string;
  size: number;
  delay: number;
};

export function SuccessCelebration({
  show,
  title = 'Bienvenue',
  subtitle,
}: SuccessCelebrationProps) {
  const reduceMotion = useReducedMotion();
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    if (!show || reduceMotion) {
      setParticles([]);
      return;
    }

    // 36 particules projetées en éventail autour de l'icône
    setParticles(
      Array.from({ length: 36 }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const distance = 110 + Math.random() * 190;
        return {
          id: i,
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance - 40,
          rotation: Math.random() * 540,
          color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          size: 6 + Math.random() * 7,
          delay: Math.random() * 0.25,
        };
      })
    );
  }, [show, reduceMotion]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[8000] flex flex-col items-center justify-center overflow-hidden bg-background p-8 text-center text-foreground"
          style={{ fontFamily: IOS_FONT }}
        >
          {/* Confettis */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center" aria-hidden>
            {particles.map((p) => (
              <motion.span
                key={p.id}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0, rotate: 0 }}
                animate={{ x: p.x, y: p.y, opacity: 0, scale: 1, rotate: p.rotation }}
                transition={{ duration: 1.9, ease: [0.22, 1, 0.36, 1], delay: p.delay }}
                style={{
                  position: 'absolute',
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  borderRadius: p.id % 3 === 0 ? '50%' : '2px',
                }}
              />
            ))}
          </div>

          {/* Icône */}
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
            className="relative flex h-[104px] w-[104px] items-center justify-center rounded-full bg-[#34C759] text-white shadow-[0_18px_40px_-14px_rgba(52,199,89,0.7)]"
          >
            <Check size={54} strokeWidth={3.2} />
          </motion.div>

          {/* Texte */}
          <motion.div
            initial={{ y: 14, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-8"
          >
            <h2 className="text-[30px] font-bold tracking-[-0.025em]">{title}</h2>
            {subtitle && <p className="mt-2 text-[17px] text-muted-foreground">{subtitle}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}