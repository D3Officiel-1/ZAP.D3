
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
  ChevronLeft,
  CheckCircle2
} from 'lucide-react';
import { 
  EmailAuthProvider,
  linkWithCredential,
  updateProfile 
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, firestore } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Logo } from '@/components/Logo';
import { useUser } from '@/firebase/auth/use-user';
import { cn } from '@/lib/utils';

type Step = 'identity' | 'security' | 'finalizing';

export default function AuthPage() {
  const { user, loading: userLoading } = useUser();
  const [step, setStep] = useState<Step>('identity');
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

  const handleNextStep = () => {
    if (!name.trim()) {
      toast({ variant: 'destructive', title: "Nom requis", description: "Veuillez entrer votre nom pour continuer." });
      return;
    }
    setStep('security');
  };

  const finalizeAccount = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // 1. Update Profile Name in Auth
      await updateProfile(user, { displayName: name });

      // 2. Save to Firestore
      const userRef = doc(firestore, 'users', user.uid);
      await setDoc(userRef, {
        name: name,
        setupComplete: true,
        email: email || user.email || null,
        updatedAt: serverTimestamp()
      }, { merge: true });

      // 3. Link Email if provided
      if (email && password) {
        const credential = EmailAuthProvider.credential(email, password);
        await linkWithCredential(user, credential);
        toast({ title: "Compte sécurisé", description: "Votre identité est désormais protégée." });
      }

      setStep('finalizing');
      setTimeout(() => {
        router.push('/home');
      }, 2000);
    } catch (error: any) {
      setLoading(false);
      const message = error.code === 'auth/email-already-in-use' 
        ? "Cet email est déjà associé à un autre compte." 
        : error.message;
      
      toast({ 
        variant: 'destructive', 
        title: "Erreur de configuration", 
        description: message 
      });
    }
  };

  if (userLoading) return null;

  const stepVariants = {
    initial: (direction: number) => ({
      x: direction > 0 ? 100 : -100,
      opacity: 0,
      filter: 'blur(10px)'
    }),
    animate: {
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

  return (
    <div className="min-h-dvh w-full bg-white flex flex-col items-center justify-center p-6 text-neutral-900 font-sans overflow-hidden relative">
      <div className="absolute top-[-20%] left-[-10%] w-[400px] h-[400px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[300px] h-[300px] bg-primary/5 rounded-full blur-[100px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm z-10"
      >
        <header className="flex flex-col items-center text-center space-y-6 mb-12">
          <Logo size={80} status="visible" />
          <div className="space-y-1">
            <h1 className="text-3xl font-[1000] tracking-tighter text-neutral-900">
              {step === 'identity' ? 'IDENTITÉ' : step === 'security' ? 'SÉCURITÉ' : 'SUCCÈS'}
              <span className="text-primary">.</span>
            </h1>
            <p className="text-[9px] font-black uppercase tracking-[0.4em] text-neutral-400">
              {step === 'identity' ? 'ÉTAPE 01 / 02' : step === 'security' ? 'ÉTAPE 02 / 02' : 'DÉPLOIEMENT'}
            </p>
          </div>
        </header>

        <div className="bg-white/40 backdrop-blur-3xl rounded-[40px] p-8 border border-neutral-100 shadow-[0_20px_50px_rgba(0,0,0,0.05)] relative overflow-hidden min-h-[340px] flex flex-col">
          <AnimatePresence mode="wait" custom={step === 'identity' ? 1 : -1}>
            {step === 'identity' && (
              <motion.div
                key="name-step"
                custom={1}
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6 flex-1 flex flex-col justify-center"
              >
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-4">Prénom & Nom</label>
                  <div className="relative">
                    <UserIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
                    <Input 
                      placeholder="Jean Dupont"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="pl-14 bg-neutral-50/50 border-none text-neutral-900 placeholder:text-neutral-300 rounded-[22px] h-14 focus:bg-white transition-all shadow-none"
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleNextStep}
                  className="w-full h-16 rounded-[24px] bg-primary text-white font-[1000] uppercase tracking-[0.2em] text-[11px] mt-4 shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  Continuer <ArrowRight size={16} className="ml-2" />
                </Button>
              </motion.div>
            )}

            {step === 'security' && (
              <motion.div
                key="security-step"
                custom={1}
                variants={stepVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-6 flex-1 flex flex-col justify-center"
              >
                <button 
                  onClick={() => setStep('identity')}
                  className="absolute top-2 left-2 p-2 text-neutral-300 hover:text-primary transition-colors"
                >
                  <ChevronLeft size={20} />
                </button>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-4">Email (Optionnel)</label>
                    <div className="relative">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
                      <Input 
                        type="email"
                        placeholder="email@exemple.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="pl-14 bg-neutral-50/50 border-none text-neutral-900 placeholder:text-neutral-300 rounded-[22px] h-14 focus:bg-white transition-all shadow-none"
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
                        className="pl-14 bg-neutral-50/50 border-none text-neutral-900 placeholder:text-neutral-300 rounded-[22px] h-14 focus:bg-white transition-all shadow-none"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button 
                    onClick={finalizeAccount}
                    disabled={loading}
                    className="w-full h-16 rounded-[24px] bg-primary text-white font-[1000] uppercase tracking-[0.2em] text-[11px] shadow-2xl shadow-primary/20 hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Activer mon accès'}
                  </Button>
                  <button 
                    onClick={finalizeAccount}
                    disabled={loading}
                    className="w-full text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300 hover:text-primary transition-colors py-2"
                  >
                    Passer cette étape
                  </button>
                </div>
              </motion.div>
            )}

            {step === 'finalizing' && (
              <motion.div
                key="finalizing-step"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center space-y-4"
              >
                <div className="h-20 w-20 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500 mb-2">
                  <CheckCircle2 size={40} className="animate-in zoom-in duration-500" />
                </div>
                <h3 className="text-xl font-black tracking-tight">Accès Autorisé</h3>
                <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest leading-relaxed">
                  Redirection vers votre coffre personnel...
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <footer className="mt-12 flex flex-col items-center gap-6 opacity-30">
           <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-neutral-100 border border-neutral-200">
              <ShieldCheck size={14} className="text-emerald-500" />
              <span className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-500">Cryptage D3-AES Actif</span>
           </div>
        </footer>
      </motion.div>
    </div>
  );
}
