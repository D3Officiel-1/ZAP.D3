'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  Loader2,
  ScanFace,
  Eye,
  EyeOff,
  ChevronLeft
} from 'lucide-react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
        description: 'Identifiants invalides ou problème de réseau.'
      });
    }
  };

  return (
    <div className="min-h-svh w-full bg-white flex flex-col pt-safe pb-safe px-8 overflow-hidden">
      <header className="pt-12 pb-10 space-y-6">
        <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17 8L21 12L17 16" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M3 12H21" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M7 16L3 12L7 8" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="space-y-2">
          <h1 className="text-[32px] font-bold tracking-tight text-neutral-900 leading-tight">Bon retour</h1>
          <p className="text-neutral-400 font-medium text-[15px]">Connectez-vous pour accéder à votre coffre.</p>
        </div>
      </header>

      <form onSubmit={handleLogin} className="flex-1 flex flex-col">
        <div className="space-y-6">
          <div className="space-y-2.5">
            <label className="text-[13px] font-bold text-neutral-900 ml-1">Email</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-300" />
              <Input 
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="pl-12 h-14 bg-neutral-50 border-none rounded-2xl text-[15px] font-medium placeholder:text-neutral-300 focus:bg-white transition-all shadow-none"
                required
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <label className="text-[13px] font-bold text-neutral-900 ml-1">Mot de passe</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-300" />
              <Input 
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="pl-12 pr-12 h-14 bg-neutral-50 border-none rounded-2xl text-[15px] font-medium placeholder:text-neutral-300 focus:bg-white transition-all shadow-none"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-300 active:text-primary transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>
        </div>

        <div className="text-right mt-4">
          <button type="button" className="text-[13px] font-semibold text-primary active:opacity-60 transition-opacity">
            Mot de passe oublié ?
          </button>
        </div>

        <div className="mt-10 space-y-6">
          <Button 
            type="submit"
            disabled={loading}
            className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-[16px] shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Se connecter'}
          </Button>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-neutral-100"></div></div>
            <span className="relative px-4 bg-white text-[11px] font-bold text-neutral-300 uppercase tracking-widest">ou continuer avec</span>
          </div>

          <Button 
            type="button"
            variant="outline"
            className="w-full h-14 rounded-2xl border-neutral-100 bg-white text-neutral-900 font-bold text-[15px] active:bg-neutral-50 transition-all flex items-center justify-center gap-3"
          >
            <ScanFace className="h-5 w-5 text-primary" />
            Face ID
          </Button>
        </div>

        <div className="mt-auto py-8 text-center">
          <p className="text-[14px] font-medium text-neutral-400">
            Nouveau ici ?{' '}
            <button 
              type="button"
              onClick={() => router.push('/auth/register')}
              className="text-primary font-bold active:opacity-60 transition-opacity"
            >
              S'inscrire
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}