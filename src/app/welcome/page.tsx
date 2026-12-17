'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  ShieldCheck, 
  Zap, 
  Globe,
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/Logo';
import { cn } from '@/lib/utils';

const FEATURES = [
  {
    icon: ShieldCheck,
    title: "Souveraineté",
    desc: "Votre capital, sous votre contrôle exclusif.",
    color: "text-emerald-500",
    bg: "bg-emerald-50"
  },
  {
    icon: Zap,
    title: "Vitesse",
    desc: "Transactions et analyses en temps réel.",
    color: "text-blue-500",
    bg: "bg-blue-50"
  },
  {
    icon: Globe,
    title: "Global",
    desc: "Gestion multi-devises haute performance.",
    color: "text-orange-500",
    bg: "bg-orange-50"
  }
];

// Courbe de bézier pour une sensation Apple/Premium
const appleEasing = [0.22, 1, 0.36, 1];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.2
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, filter: 'blur(10px)' },
  visible: { 
    opacity: 1, 
    y: 0, 
    filter: 'blur(0px)',
    transition: { duration: 1, ease: appleEasing }
  }
};

const cardVariants = {
  hidden: { opacity: 0, x: -20, scale: 0.95 },
  visible: { 
    opacity: 1, 
    x: 0, 
    scale: 1,
    transition: { duration: 0.8, ease: appleEasing }
  }
};

export default function WelcomePage() {
  const router = useRouter();

  return (
    <div className="min-h-dvh w-full bg-white flex flex-col font-sans text-neutral-900 overflow-x-hidden selection:bg-primary/10">
      {/* Ambience Layers */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2 }}
          className="absolute top-[-10%] right-[-20%] w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" 
        />
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, delay: 0.5 }}
          className="absolute bottom-[-5%] left-[-10%] w-[400px] h-[400px] bg-accent/10 rounded-full blur-[100px]" 
        />
      </div>

      <motion.main 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 flex-1 flex flex-col pt-[max(60px,env(safe-area-inset-top))] px-6 pb-32 max-w-2xl mx-auto w-full"
      >
        {/* Header Section */}
        <header className="flex flex-col items-center text-center space-y-8 mb-16">
          <motion.div
            variants={itemVariants}
            className="relative"
          >
             <div className="absolute inset-0 bg-primary/10 blur-3xl rounded-full scale-150 opacity-50" />
             <Logo size={110} />
          </motion.div>
          
          <div className="space-y-4">
            <motion.div variants={itemVariants}>
              <span className="inline-block px-4 py-1.5 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-[0.4em] mb-6 border border-primary/5">
                Elite Financial Core v4.2
              </span>
              <h1 className="text-[clamp(42px,12vw,68px)] font-[1000] tracking-[-0.06em] leading-[0.85] text-neutral-900">
                L'ÉLITE DU<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary bg-[length:200%_auto] animate-gradient-xy">CAPITAL</span>
                <span className="text-primary">.</span>
              </h1>
            </motion.div>
            
            <motion.p 
              variants={itemVariants}
              className="text-base font-medium text-neutral-400 max-w-[340px] mx-auto leading-relaxed"
            >
              Le système d'épargne souverain conçu pour la croissance et la protection absolue de votre patrimoine.
            </motion.p>
          </div>
        </header>

        {/* Dynamic Showcase */}
        <section className="space-y-4 mb-20">
          {FEATURES.map((feature, idx) => (
            <motion.div
              key={feature.title}
              variants={cardVariants}
              whileHover={{ scale: 1.02, x: 5 }}
              whileTap={{ scale: 0.98 }}
              className="group relative bg-neutral-50/50 backdrop-blur-xl border border-neutral-100 rounded-[32px] p-6 flex items-center gap-5 transition-shadow hover:bg-white hover:shadow-2xl hover:shadow-primary/5 cursor-pointer"
            >
              <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-110", feature.bg)}>
                <feature.icon size={24} className={feature.color} />
              </div>
              <div className="flex-1 space-y-1">
                <h3 className="text-sm font-black uppercase tracking-wider text-neutral-900">{feature.title}</h3>
                <p className="text-[11px] font-medium text-neutral-400 leading-snug">{feature.desc}</p>
              </div>
              <div className="opacity-0 group-hover:opacity-100 transition-opacity pr-2 text-primary">
                <ChevronRight size={20} />
              </div>
            </motion.div>
          ))}
        </section>

        {/* Visual Metaphor: Growth Curve */}
        <motion.div 
          variants={itemVariants}
          className="relative h-32 w-full bg-primary/5 rounded-[40px] border border-primary/10 overflow-hidden group"
        >
          <div className="absolute inset-0 flex items-center justify-center">
             <div className="flex flex-col items-center">
                <TrendingUp className="text-primary mb-1 transition-transform duration-500 group-hover:scale-125" size={24} />
                <span className="text-[8px] font-black uppercase tracking-[0.4em] text-primary/40">Expansion Continue</span>
             </div>
          </div>
          <svg className="absolute bottom-0 left-0 w-full h-16 text-primary/20" viewBox="0 0 100 20" preserveAspectRatio="none">
            <motion.path 
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 2, delay: 1, ease: "easeInOut" }}
              d="M0 20 C 20 15, 40 18, 60 10 S 80 5, 100 0 V 20 H 0" 
              fill="currentColor" 
            />
          </svg>
        </motion.div>
      </motion.main>

      {/* CTA Footer */}
      <footer className="fixed bottom-0 left-0 right-0 p-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] z-50 bg-gradient-to-t from-white via-white to-transparent">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2, duration: 0.8, ease: appleEasing }}
          className="max-w-md mx-auto"
        >
          <Button 
            onClick={() => router.push('/auth')}
            className="w-full h-20 rounded-[32px] bg-primary text-white text-[13px] font-[1000] uppercase tracking-[0.3em] shadow-2xl shadow-primary/30 active:scale-95 transition-all hover:bg-primary/90 flex items-center justify-center gap-4 relative overflow-hidden group"
          >
            <span className="relative z-10 flex items-center gap-4">
              Prendre le contrôle <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </span>
            <motion.div 
              className="absolute inset-0 bg-white/20"
              initial={{ x: '-100%' }}
              whileHover={{ x: '100%' }}
              transition={{ duration: 0.5 }}
            />
          </Button>
          
          <div className="mt-6 flex flex-col items-center space-y-2 opacity-50">
            <p className="text-[8px] font-black uppercase tracking-[0.5em] text-neutral-300">
              Système de Sécurité d'Élite
            </p>
            <div className="flex gap-2">
               <div className="w-1 h-1 rounded-full bg-primary/40 animate-pulse" />
               <div className="w-1 h-1 rounded-full bg-primary/40 animate-pulse delay-100" />
               <div className="w-1 h-1 rounded-full bg-primary/40 animate-pulse delay-200" />
            </div>
          </div>
        </motion.div>
      </footer>
    </div>
  );
}
