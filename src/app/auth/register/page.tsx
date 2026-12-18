'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  User as UserIcon,
  Loader2,
  ScanFace,
  Eye,
  EyeOff,
  ChevronLeft
} from 'lucide-react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, firestore } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) return;
    
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      await setDoc(doc(firestore, 'users', user.uid), {
        name,
        email,
        setupComplete: true,
        createdAt: serverTimestamp(),
      });

      router.push('/home');
    } catch (error: any) {
      setLoading(false);
      let message = "Impossible de créer le compte.";
      if (error.code === 'auth/email-already-in-use') message = "Cet email est déjà utilisé.";
      if (error.code === 'auth/weak-password') message = "Le mot de passe est trop court.";
      
      toast({
        variant: 'destructive',
        title: "Erreur d'inscription",
        description: message
      });
    }
  };

  return (
    <div className="min-h-svh w-full bg-white flex flex-col pt-safe pb-safe px-8 overflow-hidden">
      <header className="pt-12 pb-10 space-y-6">
        <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg shadow-primary/20">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4V20" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M4 12H20" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div className="space-y-2">
          <h1 className="text-[32px] font-bold tracking-tight text-neutral-900 leading-tight">Créer un compte</h1>
          <p className="text-neutral-400 font-medium text-[15px]">Commencez votre voyage financier dès aujourd'hui.</p>
        </div>
      </header>

      <form onSubmit={handleRegister} className="flex-1 flex flex-col">
        <div className="space-y-6">
          <div className="space-y-2.5">
            <label className="text-[13px] font-bold text-neutral-900 ml-1">Nom complet</label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-300" />
              <Input 
                placeholder="Jean Dupont"
                value={name}
                onChange={e => setName(e.target.value)}
                className="pl-12 h-14 bg-neutral-50 border-none rounded-2xl text-[15px] font-medium placeholder:text-neutral-300 focus:bg-white transition-all shadow-none"
                required
              />
            </div>
          </div>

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

        <div className="mt-12 space-y-6">
          <Button 
            type="submit"
            disabled={loading}
            className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-[16px] shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform"
          >
            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Créer mon accès'}
          </Button>
          
          <p className="text-[11px] text-center text-neutral-400 px-6 leading-relaxed">
            En vous inscrivant, vous acceptez nos <span className="font-bold text-neutral-600">Conditions d'Utilisation</span> et notre <span className="font-bold text-neutral-600">Politique de Confidentialité</span>.
          </p>
        </div>

        <div className="mt-auto py-8 text-center">
          <p className="text-[14px] font-medium text-neutral-400">
            Déjà un compte ?{' '}
            <button 
              type="button"
              onClick={() => router.push('/auth/login')}
              className="text-primary font-bold active:opacity-60 transition-opacity"
            >
              Se connecter
            </button>
          </p>
        </div>
      </form>
    </div>
  );
}