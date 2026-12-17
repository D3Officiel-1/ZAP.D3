'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function WelcomePage() {
  const router = useRouter();

  return (
    <div className="min-h-dvh w-full bg-[#f2ede4] flex flex-col items-center justify-center font-sans text-neutral-900 overflow-hidden relative select-none">
      
      {/* FOND ORGANIQUE FLUIDE (Style Soie/Vagues) */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Wave 1 */}
        <motion.div 
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 5, 0],
            x: [0, 20, 0]
          }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          className="absolute -top-[10%] -left-[20%] w-[140%] h-[120%] bg-gradient-to-br from-[#e8e1d5] via-[#d6cfc1] to-transparent opacity-60 rounded-[40%_60%_70%_30%/40%_50%_60%_40%] blur-[80px]" 
        />
        {/* Wave 2 */}
        <motion.div 
          animate={{ 
            scale: [1, 1.2, 1],
            rotate: [0, -8, 0],
            y: [0, -30, 0]
          }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
          className="absolute -bottom-[20%] -right-[10%] w-[130%] h-[100%] bg-gradient-to-tl from-[#bcbab2] via-[#9c9a91] to-transparent opacity-40 rounded-[60%_40%_30%_70%/50%_60%_40%_50%] blur-[100px]" 
        />
        {/* Light Highlights */}
        <div className="absolute top-[20%] right-[10%] w-[60%] h-[40%] bg-white/20 blur-[120px] rounded-full" />
      </div>

      <main className="relative z-10 flex flex-col items-center justify-center w-full px-8 flex-1">
        
        {/* TEXTE "welcome" SCRIPT */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <h1 
            className="text-[clamp(64px,18vw,110px)] font-normal leading-none text-white/90 drop-shadow-[0_2px_15px_rgba(255,255,255,0.4)]"
            style={{ 
              fontFamily: "'Dancing Script', 'Brush Script MT', cursive",
              letterSpacing: '-0.02em'
            }}
          >
            welcome
          </h1>
          {/* Subtle Glow Overlay */}
          <div className="absolute inset-0 bg-white/5 blur-xl pointer-events-none" />
        </motion.div>

      </main>

      {/* BOUTON CTA PILLULE GLASSMORPHE */}
      <footer className="relative z-10 w-full max-w-md px-10 pb-[calc(env(safe-area-inset-bottom)+3rem)]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 1 }}
        >
          <Button 
            onClick={() => router.push('/auth')}
            className="w-full h-16 rounded-full bg-white/40 backdrop-blur-2xl border border-white/40 text-neutral-800 text-[15px] font-semibold shadow-2xl shadow-black/5 active:scale-[0.98] transition-all hover:bg-white/50"
          >
            Get Started
          </Button>
        </motion.div>
      </footer>

      {/* Import de la police cursive pour le style "welcome" */}
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&display=swap');
      `}</style>
    </div>
  );
}
