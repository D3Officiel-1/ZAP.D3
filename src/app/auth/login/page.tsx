'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  Loader2,
  ChevronLeft,
  ArrowRight
} from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/Logo';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push('/home');
    } catch (error: any) {
      setLoading(false);
      toast({
        variant: 'destructive',
        title: 'Erreur de connexion',
        description: 'Identifiants invalides ou problème de connexion.'
      });
    }
  };

  return (
    <div className="min-h-dvh w-full bg-white flex flex-col items-center justify-center p-6 text-neutral-900 overflow-hidden relative">
      <div className="absolute top-[-20%] left-[-10%] w-[400px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm z-10"
      >
        <header className="flex flex-col items-center text-center space-y-6 mb-12">
          <button onClick={() => router.push('/welcome')} className="self-start p-2 text-neutral-300 hover:text-primary transition-colors">
            <ChevronLeft size={24} />
          </button>
          <Logo size={80} status="visible" />
          <div className="space-y-1">
            <h1 className="text-3xl font-[1000] tracking-tighter text-neutral-900">CONNEXION<span className="text-primary">.</span></h1>
            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-neutral-400">Accès sécurisé D3</p>
          </div>
        </header>

        <form onSubmit={handleLogin} className="bg-white/40 backdrop-blur-3xl rounded-[40px] p-8 border border-neutral-100 shadow-[0_20px_50px_rgba(0,0,0,0.05)] space-y-6">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-4">Email</label>
              <div className="relative">
                <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
                <Input 
                  type="email"
                  placeholder="votre@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="pl-14 bg-neutral-50/50 border-none rounded-[22px] h-14"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-4">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
                <Input 
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="pl-14 bg-neutral-50/50 border-none rounded-[22px] h-14"
                  required
                />
              </div>
            </div>
          </div>

          <Button 
            type="submit"
            disabled={loading}
            className="w-full h-16 rounded-[24px] bg-primary text-white font-[1000] uppercase tracking-[0.2em] text-[11px] shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Accéder au coffre'}
          </Button>

          <button 
            type="button"
            onClick={() => router.push('/auth/register')}
            className="w-full text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300 hover:text-primary transition-colors py-2"
          >
            Pas de compte ? S'inscrire
          </button>
        </form>
      </motion.div>
    </div>
  );
}
