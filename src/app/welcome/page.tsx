'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { 
  ShieldCheck, 
  ArrowRight, 
  Target, 
  TrendingUp,
  ChevronRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';

export default function WelcomePage() {
  const router = useRouter();

  return (
    <div className="min-h-dvh w-full bg-white flex flex-col font-sans text-neutral-900 overflow-x-hidden relative">
      {/* Background elements */}
      <div className="absolute top-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-5%] left-[-10%] w-[250px] h-[250px] bg-primary/10 rounded-full blur-[80px] pointer-events-none" />

      <main className="flex-1 flex flex-col items-center px-6 pt-20 pb-12 z-10 max-w-md mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center text-center space-y-8"
        >
          <Logo size={100} />
          
          <div className="space-y-4">
            <h1 className="text-5xl font-[1000] tracking-tighter leading-none">
              VOTRE CAPITAL<br />
              SOUVERAIN<span className="text-primary">.</span>
            </h1>
            <p className="text-sm font-medium text-neutral-400 max-w-[280px] mx-auto leading-relaxed">
              Le système d'épargne d'élite conçu pour la protection et la croissance de votre patrimoine financier.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 w-full pt-8">
            <FeatureCard 
              icon={ShieldCheck} 
              title="Sécurité Totale" 
              desc="Protection biométrique et chiffrement quantum-safe." 
              delay={0.2}
            />
            <FeatureCard 
              icon={Target} 
              title="Objectifs Précis" 
              desc="Définissez vos cibles et suivez votre progression en temps réel." 
              delay={0.3}
            />
            <FeatureCard 
              icon={TrendingUp} 
              title="Intelligence Core" 
              desc="Analyses prédictives pour optimiser vos versements." 
              delay={0.4}
            />
          </div>
        </motion.div>
      </main>

      <footer className="p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] z-20 max-w-md mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="space-y-4"
        >
          <Button 
            onClick={() => router.push('/auth')}
            className="w-full h-16 rounded-[28px] bg-primary text-white text-[12px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-primary/20 active:scale-95 transition-transform"
          >
            Commencer l'expérience <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
          
          <p className="text-center text-[8px] font-black uppercase tracking-[0.4em] text-neutral-300">
            Elite Core Financial System v4.2.0
          </p>
        </motion.div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc, delay }: { icon: any, title: string, desc: string, delay: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="flex items-start gap-4 p-5 bg-neutral-50 rounded-[28px] border border-neutral-100 text-left"
    >
      <div className="h-10 w-10 rounded-2xl bg-white border border-neutral-100 flex items-center justify-center shrink-0 shadow-sm">
        <Icon size={18} className="text-primary" />
      </div>
      <div className="space-y-1">
        <h3 className="text-[11px] font-black uppercase tracking-wider text-neutral-900">{title}</h3>
        <p className="text-[10px] font-medium text-neutral-400 leading-snug">{desc}</p>
      </div>
    </motion.div>
  );
}
