'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Share2, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface TransactionSuccessProps {
  show: boolean;
  type: 'deposit' | 'withdraw' | 'transfer';
  amount: number;
  currency: string;
  goalName: string;
  sourceGoalName?: string;
}

export function TransactionSuccess({ 
  show, 
  type, 
  amount, 
  currency, 
  goalName,
  sourceGoalName 
}: TransactionSuccessProps) {
  const router = useRouter();
  const [refId, setRefId] = useState('');

  useEffect(() => {
    if (show) {
      setRefId('D3-' + Math.random().toString(36).toUpperCase().substring(2, 10));
    }
  }, [show]);

  const getTitle = () => {
    if (type === 'deposit') return 'Dépôt réussi';
    if (type === 'withdraw') return 'Retrait réussi';
    return 'Transfert réussi';
  };

  const getSubtitle = () => {
    const formattedAmount = `${Math.round(amount).toLocaleString()} ${currency}`;
    if (type === 'deposit') return `Vous avez versé ${formattedAmount} dans ${goalName}`;
    if (type === 'withdraw') return `Vous avez retiré ${formattedAmount} de ${goalName}`;
    return `Vous avez envoyé ${formattedAmount} vers ${goalName}`;
  };

  return (
    <AnimatePresence>
      {show && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[1000] bg-white flex flex-col items-center pt-safe pb-safe px-6 overflow-y-auto ios-scroll"
        >
          {/* Animated Header Icon */}
          <div className="relative h-64 w-full flex items-center justify-center mt-8">
             {/* Riples */}
             {[1, 2, 3].map((i) => (
               <motion.div
                 key={i}
                 initial={{ scale: 0.8, opacity: 0 }}
                 animate={{ scale: 2.5, opacity: 0 }}
                 transition={{ 
                   duration: 2, 
                   repeat: Infinity, 
                   delay: i * 0.4,
                   ease: "easeOut"
                 }}
                 className="absolute w-20 h-20 rounded-full border border-primary/10"
               />
             ))}
             
             {/* Central Icon */}
             <motion.div
               initial={{ scale: 0, rotate: -20 }}
               animate={{ scale: 1, rotate: 0 }}
               transition={{ type: "spring", damping: 12, stiffness: 200 }}
               className="relative z-10 w-28 h-28 rounded-full bg-accent flex items-center justify-center shadow-2xl shadow-accent/40"
             >
               <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-white">
                 <Check size={40} strokeWidth={4} />
               </div>
             </motion.div>
          </div>

          {/* Texts */}
          <div className="text-center space-y-2 mb-10">
            <motion.h2 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-[1000] tracking-tighter text-neutral-900"
            >
              {getTitle()}
            </motion.h2>
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-sm font-medium text-neutral-400 max-w-[240px] mx-auto leading-relaxed"
            >
              {getSubtitle()}
            </motion.p>
          </div>

          {/* Receipt Card */}
          <motion.div 
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, type: "spring", damping: 20 }}
            className="w-full bg-neutral-50/50 border border-neutral-100 rounded-[32px] p-7 space-y-6 mb-12 shadow-sm"
          >
            <div className="space-y-4">
              <div className="flex justify-between items-center text-[11px] uppercase tracking-widest font-black text-neutral-300">
                <span>Destinataire</span>
                <span className="text-neutral-900">{goalName}</span>
              </div>
              {sourceGoalName && (
                <div className="flex justify-between items-center text-[11px] uppercase tracking-widest font-black text-neutral-300">
                  <span>Source</span>
                  <span className="text-neutral-900">{sourceGoalName}</span>
                </div>
              )}
              <div className="flex justify-between items-center text-[11px] uppercase tracking-widest font-black text-neutral-300">
                <span>Date</span>
                <span className="text-neutral-900">{format(new Date(), "d MMM yyyy, HH:mm", { locale: fr })}</span>
              </div>
              <div className="flex justify-between items-center text-[11px] uppercase tracking-widest font-black text-neutral-300">
                <span>Frais</span>
                <span className="text-emerald-500">Gratuit</span>
              </div>
              <div className="flex justify-between items-center text-[11px] uppercase tracking-widest font-black text-neutral-300">
                <span>ID Référence</span>
                <span className="text-neutral-900">{refId}</span>
              </div>
            </div>

            <div className="h-px bg-neutral-100" />

            <div className="flex justify-between items-end">
              <span className="text-[11px] uppercase tracking-widest font-black text-neutral-400">Total</span>
              <span className="text-2xl font-[1000] tracking-tighter text-primary">
                {Math.round(amount).toLocaleString()} <span className="text-xs opacity-50 uppercase">{currency}</span>
              </span>
            </div>
          </motion.div>

          {/* Actions */}
          <div className="w-full space-y-4 mt-auto pb-10">
            <Button 
              onClick={() => router.replace('/home')}
              className="w-full h-16 rounded-[24px] bg-primary text-white text-[13px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 active:scale-[0.98]"
            >
              Retour à l'accueil
            </Button>
            
            <button className="w-full flex items-center justify-center gap-2 text-primary font-black uppercase tracking-widest text-[10px] active:scale-95 transition-transform">
              <Share2 size={16} />
              Partager le reçu
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
