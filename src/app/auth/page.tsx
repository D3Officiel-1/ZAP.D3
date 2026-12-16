'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LockKeyhole, 
  ArrowRight, 
  Mail, 
  Lock, 
  User as UserIcon,
  Loader2,
  ShieldCheck
} from 'lucide-react';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  updateProfile 
} from 'firebase/auth';
import { auth } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/Logo';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: "Connexion réussie", description: "Bienvenue dans votre coffre." });
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        toast({ title: "Compte créé", description: "Votre espace sécurisé est prêt." });
      }
      router.push('/home');
    } catch (error: any) {
      toast({ 
        variant: 'destructive', 
        title: "Erreur d'authentification", 
        description: error.message 
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh w-full bg-white flex flex-col items-center justify-center p-6 text-neutral-900 font-sans overflow-hidden relative">
      <div className="absolute top-[-20%] left-[-10%] w-[400px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm z-10 space-y-12"
      >
        <header className="flex flex-col items-center text-center space-y-6">
          <Logo size={80} />
          <div className="space-y-2">
            <h1 className="text-4xl font-[1000] tracking-tighter text-neutral-900">
              ELITE CORE<span className="text-primary">.</span>
            </h1>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-400">
              Système de Protection Financière
            </p>
          </div>
        </header>

        <section className="bg-neutral-50/50 backdrop-blur-2xl rounded-[32px] p-8 border border-neutral-100 shadow-xl space-y-6">
          <form onSubmit={handleAuth} className="space-y-4">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="relative"
                >
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                  <Input 
                    placeholder="Nom complet"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required={!isLogin}
                    className="pl-12 bg-white border-neutral-100 text-neutral-900 placeholder:text-neutral-400 rounded-2xl h-14"
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <Input 
                type="email"
                placeholder="Email professionnel"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                className="pl-12 bg-white border-neutral-100 text-neutral-900 placeholder:text-neutral-400 rounded-2xl h-14"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <Input 
                type="password"
                placeholder="Mot de passe"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                className="pl-12 bg-white border-neutral-100 text-neutral-900 placeholder:text-neutral-400 rounded-2xl h-14"
              />
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-primary text-white font-[1000] uppercase tracking-widest text-[11px] mt-2 shadow-xl shadow-primary/20"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <span className="flex items-center gap-2">
                  {isLogin ? 'Accéder au Coffre' : 'Initialiser le Compte'}
                  <ArrowRight size={14} />
                </span>
              )}
            </Button>
          </form>

          <div className="pt-4 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-[10px] font-black uppercase tracking-widest text-neutral-400 hover:text-neutral-900 transition-colors"
            >
              {isLogin ? "Pas encore de compte ? Créer" : "Déjà un compte ? Se connecter"}
            </button>
          </div>
        </section>

        <footer className="flex flex-col items-center gap-4 opacity-40">
           <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200">
              <ShieldCheck size={12} className="text-emerald-500" />
              <span className="text-[8px] font-black uppercase tracking-widest text-neutral-500">Sécurité Niveau Militaire</span>
           </div>
        </footer>
      </motion.div>
    </div>
  );
}
