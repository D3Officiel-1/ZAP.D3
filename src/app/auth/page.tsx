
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
      await updateProfile(user, { displayName: name });

      if (email && password) {
        const credential = EmailAuthProvider.credential(email, password);
        await linkWithCredential(user, credential);
        toast({ title: "Compte sécurisé", description: "Vos informations sont désormais liées à votre email." });
      } else {
        toast({ title: "Profil mis à jour", description: "Bienvenue, " + name });
      }
      
      router.push('/home');
    } catch (error: any) {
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
      {/* Background Elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[400px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-sm z-10 space-y-12"
      >
        <header className="flex flex-col items-center text-center space-y-6">
          <Logo size={90} status="visible" />
          <div className="space-y-2">
            <h1 className="text-4xl font-[1000] tracking-tighter text-neutral-900">
              IDENTITÉ<span className="text-primary">.</span>
            </h1>
            <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-400">
              Configuration du Profil
            </p>
          </div>
        </header>

        <section className="bg-white/40 backdrop-blur-3xl rounded-[40px] p-8 border border-neutral-100 shadow-[0_20px_50px_rgba(0,0,0,0.05)] space-y-8">
          <form onSubmit={handleFinalizeProfile} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-4">Prénom & Nom</label>
              <div className="relative">
                <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
                <Input 
                  placeholder="Jean Dupont"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  className="pl-14 bg-neutral-50/50 border-none text-neutral-900 placeholder:text-neutral-300 rounded-[22px] h-14 focus:bg-white transition-all shadow-none"
                />
              </div>
            </div>

            <div className="pt-2 space-y-5">
              <div className="flex items-center gap-3 px-2">
                <div className="h-px flex-1 bg-neutral-100" />
                <span className="text-[8px] font-black text-neutral-300 uppercase tracking-widest">Sécurité Optionnelle</span>
                <div className="h-px flex-1 bg-neutral-100" />
              </div>
              
              <div className="space-y-4">
                <div className="relative">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
                  <Input 
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="pl-14 bg-neutral-50/50 border-none text-neutral-900 placeholder:text-neutral-300 rounded-[22px] h-14 focus:bg-white transition-all shadow-none"
                  />
                </div>

                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
                  <Input 
                    type="password"
                    placeholder="Mot de passe"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="pl-14 bg-neutral-50/50 border-none text-neutral-900 placeholder:text-neutral-300 rounded-[22px] h-14 focus:bg-white transition-all shadow-none"
                  />
                </div>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={loading}
              className="w-full h-16 rounded-[24px] bg-primary text-white font-[1000] uppercase tracking-[0.2em] text-[11px] mt-4 shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
            >
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : (
                <span className="flex items-center justify-center gap-3">
                  Activer le compte
                  <ArrowRight size={16} />
                </span>
              )}
            </Button>
          </form>

          {!email && (
            <div className="text-center">
              <button 
                onClick={skipSecurity}
                type="button"
                className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300 hover:text-primary transition-colors py-2"
              >
                Continuer sans mot de passe
              </button>
            </div>
          )}
        </section>

        <footer className="flex flex-col items-center gap-6 opacity-30">
           <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-neutral-100 border border-neutral-200">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-500">Protection D3 Active</span>
           </div>
        </footer>
      </motion.div>
    </div>
  );
}
