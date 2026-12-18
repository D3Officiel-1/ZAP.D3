
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { signInAnonymously } from 'firebase/auth';
import { auth } from '@/firebase/config';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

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
    <div className="min-h-dvh w-full bg-[#168FFF] flex flex-col font-sans text-white overflow-hidden relative select-none">
      {/* Decorative Circles */}
      <div className="absolute top-[-5%] right-[-10%] w-[300px] h-[300px] border border-white/10 rounded-full pointer-events-none" />
      <div className="absolute top-[2%] right-[-5%] w-[250px] h-[250px] border border-white/10 rounded-full pointer-events-none" />
      
      {/* Header / Cards Section with 3D Perspective */}
      <section className="relative flex-1 flex flex-col items-center justify-center pt-20 px-10 [perspective:1000px]">
        <div className="relative w-full max-w-[280px] aspect-[4/5] [transform-style:preserve-3d]">
          {/* Yellow Card (3D Design) */}
          <motion.div
            initial={{ opacity: 0, rotateX: 20, rotateY: -20, rotateZ: -15, x: 20, y: 20 }}
            animate={{ 
              opacity: 1, 
              rotateX: 10, 
              rotateY: -15, 
              rotateZ: -10, 
              x: 10, 
              y: [0, -10, 0] 
            }}
            transition={{ 
              duration: 1, 
              delay: 0.2, 
              ease: "easeOut",
              y: { duration: 4, repeat: Infinity, ease: "easeInOut" }
            }}
            whileHover={{ rotateY: -5, scale: 1.05 }}
            className="absolute top-0 right-0 w-[90%] aspect-[1.6/1] bg-[#FFEE00] rounded-3xl shadow-[20px_20px_60px_rgba(0,0,0,0.2)] z-0 overflow-hidden"
          >
             <div className="p-5 flex flex-col h-full justify-between">
                <div className="w-8 h-8 rounded-lg bg-black/5" />
                <div className="space-y-1">
                   <div className="w-12 h-1 bg-black/10 rounded-full" />
                   <div className="w-20 h-1 bg-black/10 rounded-full" />
                </div>
             </div>
             {/* Gloss Effect */}
             <div className="absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent pointer-events-none" />
          </motion.div>

          {/* Navy Card (3D Design) */}
          <motion.div
            initial={{ opacity: 0, rotateX: -10, rotateY: 20, rotateZ: 0, x: -20, y: 40 }}
            animate={{ 
              opacity: 1, 
              rotateX: 5, 
              rotateY: 15, 
              rotateZ: -5, 
              x: -10, 
              y: [30, 40, 30] 
            }}
            transition={{ 
              duration: 1, 
              delay: 0.4, 
              ease: "easeOut",
              y: { duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }
            }}
            whileHover={{ rotateY: 5, scale: 1.05, translateZ: 20 }}
            className="absolute top-10 left-0 w-[95%] aspect-[1.6/1] bg-[#0A1F44] rounded-3xl shadow-[30px_30px_70px_rgba(0,0,0,0.3)] z-10 border border-white/5"
          >
             <div className="p-5 flex flex-col h-full justify-between">
                <div className="flex justify-between items-start">
                   <div className="w-8 h-8 rounded-lg bg-white/10" />
                   <span className="text-[10px] font-black uppercase tracking-widest opacity-40">D3 Elite</span>
                </div>
                <div className="space-y-2">
                   <div className="text-white/80 font-mono text-sm tracking-widest">•••• •••• •••• 4821</div>
                   <div className="text-[9px] font-black uppercase tracking-widest text-white/30">Jonathan Carter</div>
                </div>
             </div>
             {/* Refraction Effect */}
             <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-black/20 pointer-events-none" />
          </motion.div>
        </div>
      </section>

      {/* Content Section */}
      <main className="px-10 pb-12 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-6"
        >
          <div className="flex gap-2">
            {['Sécurisé', 'Rapide', 'Intelligent'].map((tag) => (
              <Badge key={tag} variant="glass" className="lowercase border-white/10 px-3 py-1">
                {tag}
              </Badge>
            ))}
          </div>

          <div className="space-y-2">
            <h1 className="text-4xl font-[900] tracking-tighter leading-[1.1] text-white">
              Épargnez mieux,<br />vivez libre.
            </h1>
            <p className="text-sm font-medium text-white/70 max-w-[260px] leading-relaxed">
              Gérez vos projets, vos versements et votre épargne au même endroit, avec des analyses en temps réel.
            </p>
          </div>
        </motion.div>

        {/* Action Indicators */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex gap-1.5"
        >
          <div className="h-1.5 w-6 bg-[#FFEE00] rounded-full" />
          <div className="h-1.5 w-1.5 bg-white/20 rounded-full" />
          <div className="h-1.5 w-1.5 bg-white/20 rounded-full" />
        </motion.div>

        {/* Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col gap-3"
        >
          <Button 
            onClick={handleStart}
            disabled={isConnecting}
            className="w-full h-16 rounded-2xl bg-[#FFEE00] hover:bg-[#FFEE00]/90 text-black font-black text-sm uppercase tracking-widest shadow-xl active:scale-[0.98] transition-all border-none"
          >
            {isConnecting ? (
              <Loader2 className="animate-spin" />
            ) : (
              <span className="flex items-center gap-2">
                Commencer <ChevronRight size={18} strokeWidth={3} />
              </span>
            )}
          </Button>

          <Button 
            variant="ghost"
            onClick={() => router.push('/auth')}
            className="w-full h-14 rounded-2xl text-white hover:bg-white/10 font-bold text-xs uppercase tracking-widest"
          >
            J'ai déjà un compte
          </Button>
        </motion.div>
      </main>

      <div className="pb-safe" />
    </div>
  );
}
