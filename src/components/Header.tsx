'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { User } from 'lucide-react';

export function Header() {
  const pathname = usePathname();
  const [greeting, setGreeting] = useState('Bonjour');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Bonjour');
    else if (hour < 18) setGreeting('Bon après-midi');
    else setGreeting('Bonsoir');
  }, []);

  const getTitle = () => {
    switch (pathname) {
      case '/': return `${greeting}.`;
      case '/history': return 'Archives.';
      case '/stats': return 'Analyses.';
      case '/settings': return 'Réglages.';
      default: return 'Mon Épargne.';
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
            {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
          </p>
          <h1 className="text-2xl font-[1000] tracking-tighter leading-none">
            {getTitle()}
          </h1>
        </div>
        
        <div className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center border border-neutral-200">
           <User className="h-4 w-4 text-neutral-500" />
        </div>
      </motion.div>
    </header>
  );
}
