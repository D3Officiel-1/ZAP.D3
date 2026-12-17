
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { signInAnonymously } from 'firebase/auth';
import { auth } from '@/firebase/config';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';

export default function WelcomePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);

  // Génération de positions et propriétés aléatoires pour les pièces
  const coins = Array.from({ length: 15 }).map((_, i) => ({
    id: i,
    size: Math.random() * 45 + 25,
    x: Math.random() * 100,
    y: Math.random() * 100,
    duration: Math.random() * 15 + 20,
    delay: Math.random() * -20,
  }));

  const handleStart = async () => {
    setIsConnecting(true);
    try {
      await signInAnonymously(auth);
      router.push('/auth');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erreur de connexion',
        description: 'Impossible d\'initialiser la session anonyme.',
      });
      setIsConnecting(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-white flex flex-col items-center justify-center font-sans text-neutral-900 overflow-hidden relative select-none">
      
      {/* ANIMATION D'ARRIÈRE-PLAN : PIÈCES FLOTTANTES */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] bg-primary/5 rounded-full blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-accent/5 rounded-full blur-[120px]" />

        {coins.map((coin) => (
          <motion.div
            key={coin.id}
            initial={{ 
              x: `${coin.x}vw`, 
              y: `${coin.y}vh`, 
              opacity: 0,
              rotate: 0,
              scale: 0.8
            }}
            animate={{ 
              y: [`${coin.y}vh`, `${coin.y - 20}vh`, `${coin.y}vh`],
              x: [`${coin.x}vw`, `${coin.x + 8}vw`, `${coin.x}vw`],
              rotate: [0, 180, 360],
              opacity: [0, 0.35, 0.15, 0.35, 0],
              scale: [0.8, 1.1, 0.8]
            }}
            transition={{ 
              duration: coin.duration, 
              repeat: Infinity, 
              delay: coin.delay,
              ease: "linear"
            }}
            className="absolute flex items-center justify-center"
          >
            <div 
              style={{ width: coin.size, height: coin.size }}
              className="rounded-full bg-gradient-to-br from-white/40 to-primary/10 border border-primary/20 backdrop-blur-[3px] shadow-[0_4px_12px_rgba(22,143,255,0.05)] flex items-center justify-center overflow-hidden"
            >
              <div className="w-[75%] h-[75%] rounded-full border border-primary/15 flex items-center justify-center">
                <div className="w-[30%] h-[30%] rounded-full bg-primary/20" />
              </div>
              <motion.div 
                animate={{ x: [-100, 100] }}
                transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent w-[200%] -skew-x-12"
              />
            </div>
          </motion.div>
        ))}
      </div>

      <main className="relative z-10 flex flex-col items-center justify-center w-full px-8 flex-1">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <h1 
            className="text-[clamp(58px,18vw,110px)] font-normal leading-none text-primary/70 drop-shadow-[0_4px_20px_rgba(22,143,255,0.15)]"
            style={{ 
              fontFamily: "'Dancing Script', 'Brush Script MT', cursive",
              letterSpacing: '-0.02em'
            }}
          >
            bienvenue
          </h1>
        </motion.div>
      </main>

      <footer className="relative z-10 w-full max-w-md px-10 pb-[calc(env(safe-area-inset-bottom)+3.5rem)]">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.4, duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Button 
            onClick={handleStart}
            disabled={isConnecting}
            className="w-full h-16 rounded-full bg-white/70 backdrop-blur-3xl border border-primary/20 text-neutral-800 text-[16px] font-bold shadow-[0_20px_50px_rgba(22,143,255,0.1)] active:scale-[0.97] transition-all hover:bg-white/90 hover:border-primary/30"
          >
            {isConnecting ? <Loader2 className="animate-spin" /> : 'Commencer'}
          </Button>
        </motion.div>
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&display=swap');
      `}</style>
    </div>
  );
}
