
'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  Mail, 
  Lock, 
  User as UserIcon,
  Loader2,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { 
  EmailAuthProvider,
  linkWithCredential,
  updateProfile 
} from 'firebase/auth';
import { auth } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';

export default function AuthPage() {
  const { user, loading: userLoading } = useUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    if (!userLoading && !user) {
      router.replace('/welcome');
    }
    if (user?.displayName) {
      setName(user.displayName);
    }
  }, [user, userLoading, router]);

  const handleFinalizeProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);

    try {
      // Mettre à jour le profil (Nom)
      await updateProfile(user, { displayName: name });

      // Si l'utilisateur a rempli email/password, on lie le compte pour le sécuriser
      if (email && password) {
        const credential = EmailAuthProvider.credential(email, password);
        await linkWithCredential(user, credential);
        toast({ title: "Compte sécurisé", description: "Vos informations sont désormais liées à votre email." });
      } else {
        toast({ title: "Profil mis à jour", description: "Bienvenue, " + name });
      }
      
      router.push('/home');
    } catch (error: any) {
      // Si l'erreur est que l'email est déjà utilisé, on prévient l'utilisateur
      if (error.code === 'auth/email-already-in-use') {
        toast({ 
          variant: 'destructive', 
          title: "Email déjà utilisé", 
          description: "Cet email est déjà associé à un autre compte." 
        });
      } else {
        toast({ 
          variant: 'destructive', 
          title: "Erreur de configuration", 
          description: error.message 
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const skipSecurity = async () => {
    if (!user || !name) {
      toast({ variant: 'destructive', title: "Information manquante", description: "Veuillez entrer votre nom avant de continuer." });
      return;
    }
    setLoading(true);
    try {
      await updateProfile(user, { displayName: name });
      router.push('/home');
    } catch (error: any) {
      toast({ variant: 'destructive', title: "Erreur", description: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) return null;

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
              Finalisation du Profil
            </p>
          </div>
        </header>

        <section className="bg-neutral-50/50 backdrop-blur-2xl rounded-[32px] p-8 border border-neutral-100 shadow-xl space-y-6">
          <div className="flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-2xl text-primary mb-2">
            <Sparkles size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Session active initialisée</span>
          </div>

          <form onSubmit={handleFinalizeProfile} className="space-y-4">
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
              <Input 
                placeholder="Votre nom complet"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="pl-12 bg-white border-neutral-100 text-neutral-900 placeholder:text-neutral-400 rounded-2xl h-14"
              />
            </div>

            <div className="pt-4 space-y-4">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 text-center px-4">
                Optionnel : Sécurisez votre accès pour retrouver vos données
              </p>
              
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                <Input 
                  type="email"
                  placeholder="Email de récupération"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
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
                  className="pl-12 bg-white border-neutral-100 text-neutral-900 placeholder:text-neutral-400 rounded-2xl h-14"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-14 rounded-2xl bg-primary text-white font-[1000] uppercase tracking-widest text-[11px] mt-2 shadow-xl shadow-primary/20"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : (
                <span className="flex items-center gap-2">
                  Sauvegarder & Entrer
                  <ArrowRight size={14} />
                </span>
              )}
            </Button>
          </form>

          {!email && (
            <div className="pt-2 text-center">
              <button 
                onClick={skipSecurity}
                className="text-[10px] font-black uppercase tracking-widest text-neutral-400 hover:text-neutral-900 transition-colors"
              >
                Passer la sécurité pour le moment
              </button>
            </div>
          )}
        </section>

        <footer className="flex flex-col items-center gap-4 opacity-40">
           <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-neutral-100 border border-neutral-200">
              <ShieldCheck size={12} className="text-emerald-500" />
              <span className="text-[8px] font-black uppercase tracking-widest text-neutral-500">Protection D3 Active</span>
           </div>
        </footer>
      </motion.div>
    </div>
  );
}
