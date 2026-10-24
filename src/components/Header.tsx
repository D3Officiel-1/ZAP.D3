
'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';

export function Header() {
  const pathname = usePathname();
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('fr-FR', { 
        hour: '2-digit', 
        minute: '2-digit' 
      }));
    };
    update();
    const interval = setInterval(update, 60000);
    return () => clearInterval(interval);
  }, []);

  const getTitle = () => {
    switch (pathname) {
      case '/': return 'D3 CALCUL.';
      case '/analysis': return 'D3 LABO.';
      case '/stats': return 'ANALYSES.';
      case '/settings': return 'RÉGLAGES.';
      default: return 'MATH.';
    }
  };

  return (
    <header className="px-5 pt-8 pb-4">
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center"
      >
        <div className="space-y-0.5">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-orange-500/70">
            D3 MATH ENGINE
          </p>
          <h1 className="text-2xl font-[1000] tracking-tighter leading-none">
            {getTitle()}
          </h1>
        </div>
        
        <div className="h-8 px-3 rounded-full bg-neutral-100/50 backdrop-blur-md flex items-center justify-center border border-neutral-200">
           <span className="text-[10px] font-black tabular-nums tracking-tighter text-neutral-500">
             {currentTime || '--:--'}
           </span>
        </div>
      </motion.div>
    </header>
  );
}
