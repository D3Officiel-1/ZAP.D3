'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  Lock, 
  User as UserIcon,
  Loader2,
  Eye,
  EyeOff,
  ArrowRight,
  ChevronLeft
} from 'lucide-react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, firestore } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { SuccessCelebration } from '@/components/SuccessCelebration';
import { useUser } from '@/firebase/auth/use-user';

export default function RegisterPage() {
  const { user, loading: authLoading } = useUser();
  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // Redirection automatique si déjà connecté et qu'on ne vient pas de réussir une inscription
    if (!authLoading && user && !isSuccess) {
      router.replace('/home');
    }
  }, [user, authLoading, isSuccess, router]);

  const handleNext = () => {
    if (step === 1 && !name.trim()) return;
    if (step === 2 && !email.trim()) return;
    setStep(prev => prev + 1);
  };

  const handleBack = () => {
    setStep(prev => Math.max(1, prev - 1));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      handleNext();
      return;
    }
    
    if (!name || !email || !password) return;
    
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const newUser = userCredential.user;

      await updateProfile(newUser, { displayName: name });

      await setDoc(doc(firestore, 'users', newUser.uid), {
        name,
        email,
        setupComplete: true,
        createdAt: serverTimestamp(),
      });

      setIsSuccess(true);

      setTimeout(() => {
        router.replace('/home');
      }, 2200);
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

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
      filter: 'blur(10px)'
    }),
    center: {
      x: 0,
      opacity: 1,
      filter: 'blur(0px)'
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 100 : -100,
      opacity: 0,
      filter: 'blur(10px)'
    })
  };

  if (authLoading || (user && !isSuccess)) return null;

  return (
    <div className="min-h-svh w-full bg-white flex flex-col pt-safe pb-safe px-8 overflow-hidden">
      <SuccessCelebration show={isSuccess} />

      <header className="pt-10 pb-12 flex flex-col items-center text-center relative">
        <AnimatePresence mode="wait">
          {step > 1 && (
            <motion.button 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              onClick={handleBack}
              className="absolute left-0 top-12 p-2 text-neutral-300 active:text-primary transition-colors"
            >
              <ChevronLeft size={24} />
            </motion.button>
          )}
        </AnimatePresence>
        
        <h1 className="text-[32px] font-bold tracking-tight text-neutral-900 leading-tight">
          {step === 1 ? 'Bienvenue' : step === 2 ? 'Email' : 'Sécurité'}
        </h1>
      </header>

      <form onSubmit={handleRegister} className="flex-1 flex flex-col relative pb-10">
        <AnimatePresence mode="wait" custom={step}>
          {step === 1 ? (
            <motion.div
              key="step1"
              custom={1}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8 w-full"
            >
              <div className="space-y-2.5">
                <label className="text-[13px] font-bold text-neutral-900 ml-1">Quel est votre nom ?</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-300" />
                  <Input 
                    placeholder="Jean Dupont"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="pl-12 h-14 bg-neutral-50 border-none rounded-2xl text-[15px] font-medium placeholder:text-neutral-300 focus:bg-white transition-all shadow-none"
                    required
                    autoFocus
                  />
                </div>
              </div>
              
              <Button 
                type="button"
                onClick={handleNext}
                disabled={!name.trim()}
                className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-[16px] shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform"
              >
                Continuer <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>
          ) : step === 2 ? (
            <motion.div
              key="step2"
              custom={step}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8 w-full"
            >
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
                    autoFocus
                  />
                </div>
              </div>

              <Button 
                type="button"
                onClick={handleNext}
                disabled={!email.trim()}
                className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-[16px] shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform mt-4"
              >
                Continuer <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="step3"
              custom={step}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="space-y-8 w-full"
            >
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
                    autoFocus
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

              <Button 
                type="submit"
                disabled={loading || !password}
                className="w-full h-14 rounded-2xl bg-primary text-white font-bold text-[16px] shadow-xl shadow-primary/20 active:scale-[0.98] transition-transform mt-4"
              >
                {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Créer mon accès'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-auto pt-10 flex flex-col items-center justify-center text-center w-full gap-6">
          <p className="text-[14px] font-medium text-neutral-400">
            Déjà un compte ?{' '}
            <button 
              type="button"
              onClick={() => router.replace('/auth/login')}
              className="text-primary font-bold active:opacity-60 transition-opacity"
            >
              Se connecter
            </button>
          </p>

          <div className="flex items-center justify-center gap-2">
            <div className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              step === 1 ? "w-6 bg-primary" : "w-1.5 bg-neutral-100"
            )} />
            <div className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              step === 2 ? "w-6 bg-primary" : "w-1.5 bg-neutral-100"
            )} />
            <div className={cn(
              "h-1.5 rounded-full transition-all duration-300",
              step === 3 ? "w-6 bg-primary" : "w-1.5 bg-neutral-100"
            )} />
          </div>
        </div>
      </form>
    </div>
  );
}
