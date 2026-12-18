'use client';

import React, { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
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
  const shouldReduceMotion = useReducedMotion();

  const [isConnecting, setIsConnecting] = useState(false);
  const isProcessing = useRef(false);

  const handleStart = async () => {
    // Empêche les doubles clics.
    if (isProcessing.current) return;

    isProcessing.current = true;
    setIsConnecting(true);

    try {
      // Réutilise la session Firebase existante ou crée une session anonyme.
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }

      router.replace('/auth');
    } catch (error: unknown) {
      console.error('Welcome authentication error:', error);

      const firebaseError = error as { code?: string };

      let description =
        "Impossible d'initialiser votre session. Vérifiez votre connexion Internet.";

      if (firebaseError.code === 'auth/operation-not-allowed') {
        description =
          "L'authentification anonyme n'est pas activée dans Firebase.";
      } else if (firebaseError.code === 'auth/network-request-failed') {
        description = 'Connexion Internet indisponible. Réessayez.';
      } else if (firebaseError.code === 'auth/too-many-requests') {
        description =
          'Trop de tentatives. Veuillez patienter avant de réessayer.';
      }

      toast({
        variant: 'destructive',
        title: 'Erreur de connexion',
        description,
      });

      isProcessing.current = false;
      setIsConnecting(false);
    }
  };

  const entrance = {
    hidden: shouldReduceMotion
      ? { opacity: 1 }
      : { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0 : 0.6,
        ease: 'easeOut' as const,
      },
    },
  };

  const floatingTransition = shouldReduceMotion
    ? { duration: 0 }
    : {
        duration: 4,
        repeat: Infinity,
        ease: 'easeInOut' as const,
      };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col overflow-x-hidden bg-[#168FFF] font-sans text-white select-none">

      {/* Décoration arrière-plan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[10%] -top-[5%] h-[300px] w-[300px] rounded-full border border-white/10"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[5%] top-[2%] h-[250px] w-[250px] rounded-full border border-white/10"
      />

      {/* Cartes 3D */}
      <section className="relative flex min-h-[380px] flex-1 flex-col items-center justify-center px-8 pt-[max(3rem,env(safe-area-inset-top))] [perspective:1000px] sm:min-h-[430px]">

        <div className="relative aspect-[4/5] w-full max-w-[280px] [transform-style:preserve-3d]">

          {/* Carte jaune */}
          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : {
                    opacity: 0,
                    rotateX: 20,
                    rotateY: -20,
                    rotateZ: -15,
                    x: 20,
                    y: 20,
                  }
            }
            animate={{
              opacity: 1,
              rotateX: shouldReduceMotion ? 0 : 10,
              rotateY: shouldReduceMotion ? 0 : -15,
              rotateZ: shouldReduceMotion ? 0 : -10,
              x: shouldReduceMotion ? 0 : 10,
              y: shouldReduceMotion ? 0 : [0, -10, 0],
            }}
            transition={{
              opacity: { duration: 0.7 },
              duration: shouldReduceMotion ? 0 : 1,
              delay: 0.2,
              y: floatingTransition,
            }}
            whileHover={
              shouldReduceMotion
                ? undefined
                : { rotateY: -5, scale: 1.03 }
            }
            className="absolute right-0 top-0 z-0 aspect-[1.6/1] w-[90%] overflow-hidden rounded-3xl bg-[#FFEE00] shadow-[20px_20px_60px_rgba(0,0,0,0.2)]"
          >
            <div className="flex h-full flex-col justify-between p-5">
              <div className="h-8 w-8 rounded-lg bg-black/5" />

              <div className="space-y-1">
                <div className="h-1 w-12 rounded-full bg-black/10" />
                <div className="h-1 w-20 rounded-full bg-black/10" />
              </div>
            </div>

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/20 to-transparent" />
          </motion.div>

          {/* Carte navy */}
          <motion.div
            initial={
              shouldReduceMotion
                ? false
                : {
                    opacity: 0,
                    rotateX: -10,
                    rotateY: 20,
                    rotateZ: 0,
                    x: -20,
                    y: 40,
                  }
            }
            animate={{
              opacity: 1,
              rotateX: shouldReduceMotion ? 0 : 5,
              rotateY: shouldReduceMotion ? 0 : 15,
              rotateZ: shouldReduceMotion ? 0 : -5,
              x: shouldReduceMotion ? 0 : -10,
              y: shouldReduceMotion ? 0 : [30, 40, 30],
            }}
            transition={{
              opacity: { duration: 0.7 },
              duration: shouldReduceMotion ? 0 : 1,
              delay: 0.4,
              y: {
                ...floatingTransition,
                delay: 0.5,
                duration: shouldReduceMotion ? 0 : 5,
              },
            }}
            whileHover={
              shouldReduceMotion
                ? undefined
                : { rotateY: 5, scale: 1.03 }
            }
            className="absolute left-0 top-10 z-10 aspect-[1.6/1] w-[95%] rounded-3xl border border-white/5 bg-[#0A1F44] shadow-[30px_30px_70px_rgba(0,0,0,0.3)]"
          >
            <div className="flex h-full flex-col justify-between p-5">
              <div className="flex items-start justify-between">
                <div className="h-8 w-8 rounded-lg bg-white/10" />

                <span className="text-[10px] font-black uppercase tracking-widest opacity-40">
                  D3 Elite
                </span>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-sm tracking-widest text-white/80">
                  •••• •••• •••• 4821
                </div>

                <div className="text-[9px] font-black uppercase tracking-widest text-white/30">
                  D3 Épargne
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute inset-0 rounded-3xl bg-gradient-to-br from-white/10 via-transparent to-black/20" />
          </motion.div>

        </div>
      </section>

      {/* Contenu */}
      <main className="relative z-20 space-y-7 px-7 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-10">

        <motion.div
          variants={entrance}
          initial="hidden"
          animate="visible"
          transition={{ delay: shouldReduceMotion ? 0 : 0.6 }}
          className="space-y-6"
        >
          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {['Sécurisé', 'Rapide', 'Intelligent'].map((tag) => (
              <Badge
                key={tag}
                variant="glass"
                className="border-white/10 px-3 py-1 lowercase"
              >
                {tag}
              </Badge>
            ))}
          </div>

          {/* Titre */}
          <div className="space-y-2">
            <h1 className="text-4xl font-[900] leading-[1.1] tracking-tighter text-white sm:text-5xl">
              Épargnez mieux,
              <br />
              vivez libre.
            </h1>

            <p className="max-w-[280px] text-sm font-medium leading-relaxed text-white/70">
              Gérez vos projets, vos versements et votre épargne au même
              endroit, avec des analyses en temps réel.
            </p>
          </div>
        </motion.div>

        {/* Indicateurs */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: shouldReduceMotion ? 0 : 0.8 }}
          className="flex gap-1.5"
          aria-hidden="true"
        >
          <div className="h-1.5 w-6 rounded-full bg-[#FFEE00]" />
          <div className="h-1.5 w-1.5 rounded-full bg-white/20" />
          <div className="h-1.5 w-1.5 rounded-full bg-white/20" />
        </motion.div>

        {/* Actions */}
        <motion.div
          variants={entrance}
          initial="hidden"
          animate="visible"
          transition={{ delay: shouldReduceMotion ? 0 : 0.8 }}
          className="flex flex-col gap-3"
        >
          <Button
            onClick={handleStart}
            disabled={isConnecting}
            aria-busy={isConnecting}
            className="h-16 w-full rounded-2xl border-none bg-[#FFEE00] text-sm font-black uppercase tracking-widest text-black shadow-xl transition-colors hover:bg-[#FFEE00]/90 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isConnecting ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Connexion...
              </>
            ) : (
              <span className="flex items-center gap-2">
                Commencer
                <ChevronRight size={18} strokeWidth={3} />
              </span>
            )}
          </Button>

          <Button
            variant="ghost"
            disabled={isConnecting}
            onClick={() => router.push('/auth')}
            className="h-14 w-full rounded-2xl text-xs font-bold uppercase tracking-widest text-white hover:bg-white/10"
          >
            J'ai déjà un compte
          </Button>
        </motion.div>
      </main>
    </div>
  );
}