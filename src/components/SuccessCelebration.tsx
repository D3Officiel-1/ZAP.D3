'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface SuccessCelebrationProps {
  show: boolean;
  title?: string;
  subtitle?: string;
}

const CONFETTI_COLORS = ['#168FFF', '#FFEE00', '#005BCB', '#F6C900', '#10B981'];

export function SuccessCelebration({ 
  show, 
  title = "Accès Autorisé", 
  subtitle = "Déploiement de votre coffre sécurisé..." 
}: SuccessCelebrationProps) {
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    if (show) {
      // Générer 40 particules de confettis
      const newParticles = Array.from({ length: 40 }).map((_, i) => ({
        id: i,
        x: Math.random() * 100 - 50, // de -50 à 50
        y: Math.random() * -100 - 20, // de -20 à -120
        rotation: Math.random() * 360,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        size: Math.random() * 8 + 4,
        delay: Math.random() * 0.2
      }));
      setParticles(newParticles);
    } else {
      setParticles([]);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[5000] flex flex-col items-center justify-center bg-white p-8 text-center overflow-hidden"
        >
          {/* Système de Confettis */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            {particles.map((p) => (
              <motion.div
                key={p.id}
                initial={{ x: 0, y: 0, opacity: 1, scale: 0, rotate: 0 }}
                animate={{ 
                  x: p.x * 10, 
                  y: p.y * 10, 
                  opacity: 0,
                  scale: 1,
                  rotate: p.rotation + 720
                }}
                transition={{ 
                  duration: 2, 
                  ease: "easeOut",
                  delay: p.delay 
                }}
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

          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
              type: "spring", 
              damping: 12, 
              stiffness: 200,
              delay: 0.1 
            }}
            className="relative mb-10"
          >
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 2, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute inset-0 bg-primary rounded-full blur-2xl"
            />
            
            <div className="relative h-28 w-28 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 border border-emerald-100 shadow-2xl">
              <CheckCircle2 size={56} strokeWidth={2.5} />
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <h2 className="text-4xl font-[1000] tracking-tighter text-neutral-900 uppercase">
              {title}<span className="text-primary">.</span>
            </h2>
            <p className="text-[11px] font-black uppercase tracking-[0.4em] text-neutral-400 leading-relaxed max-w-[280px] mx-auto">
              {subtitle}
            </p>
          </motion.div>

          {/* Barre de chargement irréversible */}
          <div className="absolute bottom-16 w-48 h-1.5 bg-neutral-100 rounded-full overflow-hidden">
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
