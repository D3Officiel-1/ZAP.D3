'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface SuccessCelebrationProps {
  show: boolean;
  title?: string;
  subtitle?: string;
}

export function SuccessCelebration({ 
  show, 
  title = "Accès Autorisé", 
  subtitle = "Initialisation de votre coffre sécurisé..." 
}: SuccessCelebrationProps) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[3000] flex flex-col items-center justify-center bg-white p-8 text-center"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ 
              type: "spring", 
              damping: 12, 
              stiffness: 200,
              delay: 0.1 
            }}
            className="relative"
          >
            {/* Rayonnement en arrière-plan */}
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1.5, opacity: 0.2 }}
              transition={{ duration: 1, repeat: Infinity, repeatType: "reverse" }}
              className="absolute inset-0 bg-primary rounded-full blur-3xl"
            />
            
            <div className="relative h-24 w-24 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 mb-8 border border-emerald-100 shadow-xl">
              <CheckCircle2 size={48} strokeWidth={2.5} className="animate-in zoom-in duration-500" />
            </div>
          </motion.div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-3"
          >
            <h2 className="text-3xl font-[1000] tracking-tighter text-neutral-900 uppercase">
              {title}<span className="text-primary">.</span>
            </h2>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-400 leading-relaxed max-w-[240px] mx-auto">
              {subtitle}
            </p>
          </motion.div>

          {/* Indicateur de chargement discret */}
          <motion.div 
            className="absolute bottom-12 h-1 w-32 bg-neutral-100 rounded-full overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <motion.div 
              className="h-full bg-primary"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 2, ease: "easeInOut" }}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
