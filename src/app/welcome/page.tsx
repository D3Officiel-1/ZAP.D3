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
      
      {/* L'arrière-plan est désormais blanc pur, sans éléments décoratifs animés */}

      <main className="relative z-10 flex flex-col items-center justify-center w-full px-8 flex-1">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, filter: 'blur(10px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <h1 
            className="text-[clamp(58px,18vw,110px)] font-normal leading-none text-primary/70 drop-shadow-[0_4px_20px_rgba(22,143,255,0.1)]"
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
          transition={{ delay: 0.8, duration: 1, ease: [0.22, 1, 0.36, 1] }}
        >
          <Button 
            onClick={handleStart}
            disabled={isConnecting}
            className="w-full h-16 rounded-full bg-white/70 backdrop-blur-3xl border border-neutral-100 text-neutral-800 text-[16px] font-bold shadow-[0_20px_50px_rgba(0,0,0,0.05)] active:scale-[0.97] transition-all hover:bg-neutral-50 hover:border-neutral-200"
          >
            {isConnecting ? <Loader2 className="animate-spin text-primary" /> : 'Commencer'}
          </Button>
        </motion.div>
      </footer>

      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400;700&display=swap');
      `}</style>
    </div>
  );
}
