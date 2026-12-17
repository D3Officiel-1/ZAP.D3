'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  Shield, 
  Cpu, 
  Zap,
  ChevronRight,
  TrendingUp,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/utils';

const PRINCIPLES = [
  {
    icon: Shield,
    title: "Souveraineté",
    desc: "Votre capital est protégé par un chiffrement de niveau institutionnel.",
    color: "text-primary",
    bg: "bg-primary/5"
  },
  {
    icon: Cpu,
    title: "Intelligence",
    desc: "Analyses prédictives en temps réel pour une croissance optimisée.",
    color: "text-emerald-500",
    bg: "bg-emerald-50"
  },
  {
    icon: Globe,
    title: "Omniprésence",
    desc: "Gérez votre patrimoine multi-devises sans aucune frontière.",
    color: "text-blue-500",
    bg: "bg-blue-50"
  }
];

const appleEasing = [0.22, 1, 0.36, 1];

export default function WelcomePage() {
  const router = useRouter();

  return (
    <div className="min-h-dvh w-full bg-[#F7FCFF] flex flex-col font-sans text-neutral-900 overflow-x-hidden selection:bg-primary/10">
      
      {/* AMBIANCE ATMOSPHÉRIQUE */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 3 }}
          className="absolute top-[-10%] right-[-15%] w-[600px] h-[600px] bg-primary/10 rounded-full blur-[140px]" 
        />
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 3, delay: 0.8 }}
          className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] bg-accent/15 rounded-full blur-[120px]" 
        />
      </div>

      <main className="relative z-10 flex-1 flex flex-col pt-[max(60px,env(safe-area-inset-top))] px-6 pb-40 max-w-2xl mx-auto w-full">
        
        {/* EN-TÊTE CINÉMATIQUE */}
        <header className="flex flex-col items-start mb-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.2, ease: appleEasing }}
            className="mb-10"
          >
            <Logo size={100} />
          </motion.div>
          
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 1, ease: appleEasing }}
            >
              <span className="inline-block px-4 py-1 rounded-full bg-white/50 backdrop-blur-xl border border-primary/10 text-[9px] font-black uppercase tracking-[0.4em] text-primary mb-6 shadow-sm">
                Elite Financial Protocol v4.2
              </span>
              <h1 className="text-[clamp(44px,14vw,74px)] font-[1000] tracking-[-0.07em] leading-[0.82] text-neutral-950">
                DOMINEZ<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] animate-gradient-xy">L'ÉPARGNE</span>
                <span className="text-primary">.</span>
              </h1>
            </motion.div>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 1, ease: appleEasing }}
              className="text-lg font-medium text-neutral-400 max-w-[340px] leading-relaxed"
            >
              Le coffre souverain conçu pour la croissance absolue et la protection totale de votre capital.
            </motion.p>
          </div>
        </header>

        {/* SECTION DES PRINCIPES (GLASSMORPHISM) */}
        <section className="space-y-4 mb-24">
          {PRINCIPLES.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + idx * 0.15, duration: 0.8, ease: appleEasing }}
              whileHover={{ x: 8, scale: 1.01 }}
              className="group relative bg-white/40 backdrop-blur-2xl border border-white/60 rounded-[32px] p-6 flex items-center gap-6 shadow-[0_8px_32px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_50px_rgba(22,143,255,0.08)] transition-all cursor-pointer overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              
              <div className={cn("h-16 w-16 rounded-[22px] flex items-center justify-center shrink-0 shadow-sm relative z-10 transition-transform group-hover:rotate-6", item.bg)}>
                <item.icon size={26} className={item.color} />
              </div>
              
              <div className="flex-1 space-y-1 relative z-10">
                <h3 className="text-[13px] font-black uppercase tracking-widest text-neutral-900">{item.title}</h3>
                <p className="text-[11px] font-medium text-neutral-400 leading-snug pr-4">{item.desc}</p>
              </div>
              
              <div className="opacity-0 group-hover:opacity-100 transition-all -translate-x-4 group-hover:translate-x-0 pr-2 text-primary">
                <ChevronRight size={22} strokeWidth={2.5} />
              </div>
            </motion.div>
          ))}
        </section>

        {/* VISUALISATION DE CROISSANCE ABSTRAITE */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="relative h-44 w-full bg-white/60 backdrop-blur-xl rounded-[40px] border border-white shadow-sm overflow-hidden flex flex-col justify-between p-8 group"
        >
          <div className="flex justify-between items-start">
             <div className="space-y-1">
                <p className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-300">Indice de Croissance</p>
                <p className="text-2xl font-[1000] tracking-tighter text-neutral-900">+12.4%</p>
             </div>
             <TrendingUp className="text-primary animate-pulse" size={20} />
          </div>

          <div className="relative h-16 w-full">
            <svg className="w-full h-full text-primary/20" viewBox="0 0 100 20" preserveAspectRatio="none">
              <motion.path 
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 2, delay: 1.5, ease: "easeInOut" }}
                d="M0 20 C 15 18, 30 19, 45 12 S 75 5, 100 0" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="0.5"
              />
              <motion.path 
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, delay: 1.5, ease: "easeInOut" }}
                d="M0 20 C 15 18, 30 19, 45 12 S 75 5, 100 0 V 20 H 0" 
                fill="url(#gradient-growth)" 
              />
              <defs>
                <linearGradient id="gradient-growth" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </motion.div>

      </main>

      {/* FOOTER CTA FIXE */}
      <footer className="fixed bottom-0 left-0 right-0 p-8 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] z-50">
        <div className="absolute inset-0 bg-gradient-to-t from-[#F7FCFF] via-[#F7FCFF]/90 to-transparent pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.6, duration: 1, ease: appleEasing }}
          className="max-w-md mx-auto relative z-10"
        >
          <Button 
            onClick={() => router.push('/auth')}
            className="w-full h-20 rounded-[32px] bg-neutral-950 text-white text-[13px] font-[1000] uppercase tracking-[0.35em] shadow-[0_20px_40px_rgba(0,0,0,0.15)] active:scale-[0.97] transition-all hover:bg-black flex items-center justify-center gap-5 relative overflow-hidden group"
          >
            <span className="relative z-10 flex items-center gap-5">
              Initialiser l'accès <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </span>
            <motion.div 
              className="absolute inset-0 bg-primary/20"
              initial={{ x: '-100%' }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.6 }}
            />
          </Button>
          
          <div className="mt-8 flex flex-col items-center space-y-3 opacity-40">
            <p className="text-[8px] font-black uppercase tracking-[0.6em] text-neutral-400">
              SÉCURITÉ D'ÉTAT CHIFFRÉE
            </p>
            <div className="flex gap-2.5">
               {[0, 1, 2].map(i => (
                 <motion.div 
                   key={i}
                   animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }}
                   transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                   className="w-1 h-1 rounded-full bg-primary" 
                 />
               ))}
            </div>
          </div>
        </motion.div>
      </footer>
    </div>
  );
}
