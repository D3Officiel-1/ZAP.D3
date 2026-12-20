
'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ArrowRight, ChevronLeft, ShieldCheck, Wallet, CheckCircle2 } from 'lucide-react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, firestore } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { SuccessCelebration } from '@/components/SuccessCelebration';
import { useUser } from '@/firebase/auth/use-user';
import { haptic, SegmentedControl } from '@/components/ios-ui';
import { AuthShell, StepPanel, AuthField } from '@/components/AuthShell';
import { Checkbox } from '@/components/ui/checkbox';

/* =========================================================
   INSCRIPTION — iOS 27
   Étape 1 : nom · 2 : email · 3 : mot de passe · 4 : Code PIN
   Étape 5 : Devise · Étape 6 : Consentement
   ========================================================= */

const EMAIL_RE = /^\S+@\S+\.\S+$/;
const MIN_PASSWORD = 6; 

const TITLES = [
  'Bienvenue', 
  'Votre email', 
  'Sécurisez votre compte', 
  'Code de sécurité', 
  'Préférences financières', 
  'Dernière étape'
];
const SUBTITLES = [
  undefined,
  'Il servira à vous connecter et à récupérer votre accès.',
  undefined,
  'Définissez un code PIN à 4 chiffres pour protéger vos accès rapides.',
  'Choisissez la devise principale pour vos rapports et objectifs.',
  'Confirmez votre engagement pour commencer à bâtir votre liberté.'
];

const CURRENCIES = [
  { value: 'FCFA', label: 'FCFA' },
  { value: 'EUR', label: 'Euro' },
  { value: 'USD', label: 'Dollar' }
];

const errorMessage = (code?: string) => {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Cet email est déjà utilisé.';
    case 'auth/weak-password':
      return 'Le mot de passe est trop court.';
    case 'auth/invalid-email':
      return 'Cette adresse email est invalide.';
    case 'auth/network-request-failed':
      return 'Problème de réseau. Vérifiez votre connexion.';
    default:
      return 'Impossible de créer le compte.';
  }
};

function strengthOf(password: string) {
  if (password.length < MIN_PASSWORD) return 0;
  let score = 1;
  if (password.length >= 8) score++;
  if (/\d/.test(password) && /[A-Za-zÀ-ÿ]/.test(password) && (/[A-ZÀ-Þ]/.test(password) || /[^\w\s]/.test(password))) score++;
  return score;
}

const STRENGTH_LABEL = ['Trop court', 'Correct', 'Bon', 'Solide'];
const STRENGTH_COLOR = ['#FF3B30', '#FF9500', '#34C759', '#34C759'];

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useUser();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [currency, setCurrency] = useState('FCFA');
  const [agreed, setAgreed] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const emailValid = EMAIL_RE.test(email.trim());
  const strength = useMemo(() => strengthOf(password), [password]);
  
  const canAdvance = useMemo(() => {
    if (step === 1) return name.trim().length > 0;
    if (step === 2) return emailValid;
    if (step === 3) return password.length >= MIN_PASSWORD;
    if (step === 4) return pinCode.length === 4;
    if (step === 5) return true;
    if (step === 6) return agreed;
    return false;
  }, [step, name, emailValid, password, pinCode, agreed]);

  useEffect(() => {
    if (!authLoading && user && !isSuccess && !loading) {
      router.replace('/home');
    }
  }, [user, authLoading, isSuccess, loading, router]);

  useEffect(() => {
    if (!isSuccess) return;
    const t = setTimeout(() => router.replace('/home'), 2200);
    return () => clearTimeout(t);
  }, [isSuccess, router]);

  const goNext = () => {
    if (!canAdvance) {
      haptic('error');
      if (step === 2) {
        toast({ variant: 'destructive', title: 'Email invalide', description: 'Vérifiez votre adresse email.' });
      }
      return;
    }
    haptic('light');
    setDirection(1);
    setStep((s) => s + 1);
  };

  const goBack = () => {
    haptic('light');
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 6) return goNext();
    if (!canAdvance || loading) return;

    setLoading(true);
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    try {
      const { user: newUser } = await createUserWithEmailAndPassword(auth, cleanEmail, password);

      try {
        await updateProfile(newUser, { displayName: cleanName });
        await setDoc(doc(firestore, 'users', newUser.uid), {
          name: cleanName,
          email: cleanEmail,
          pinCode: pinCode,
          currency: currency,
          setupComplete: true,
          createdAt: serverTimestamp(),
          xp: 0,
          level: 1,
          streak: 0,
          badges: []
        });
        
        // Sauvegarder localement la devise préférée
        localStorage.setItem('app-currency', currency);
      } catch {
        toast({
          title: 'Compte créé',
          description: "Votre profil n'a pas pu être entièrement enregistré. Vous pourrez le compléter plus tard.",
        });
      }

      haptic('success');
      setIsSuccess(true);
    } catch (error: any) {
      setLoading(false);
      haptic('error');
      toast({ variant: 'destructive', title: "Erreur d'inscription", description: errorMessage(error?.code) });
    }
  };

  if (authLoading || (user && !isSuccess && !loading)) return null;

  return (
    <>
      <SuccessCelebration show={isSuccess} />

      <AuthShell
        title={TITLES[step - 1]}
        subtitle={SUBTITLES[step - 1]}
        step={step}
        totalSteps={6}
        footer={
          <p className="text-[15px] text-muted-foreground">
            Déjà un compte ?{' '}
            <button
              type="button"
              onClick={() => router.replace('/auth/login')}
              className="font-semibold text-primary transition-opacity active:opacity-50"
            >
              Se connecter
            </button>
          </p>
        }
      >
        <form onSubmit={handleRegister}>
          <StepPanel stepKey={step} direction={direction}>
            {step === 1 && (
              <>
                <AuthField
                  label="Votre nom"
                  icon={UserIcon}
                  autoComplete="name"
                  autoCapitalize="words"
                  enterKeyHint="next"
                  placeholder="Jean Dupont"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  autoFocus
                  required
                />
                <div className="flex gap-3">
                  <Button type="submit" size="lg" className="flex-1" disabled={!canAdvance}>
                    Continuer <ArrowRight />
                  </Button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <AuthField
                  label="Email"
                  icon={Mail}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  enterKeyHint="next"
                  placeholder="vous@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoFocus
                  required
                />
                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    className="w-[72px] shrink-0"
                    onClick={goBack}
                    aria-label="Retour"
                  >
                    <ChevronLeft size={22} strokeWidth={2.4} />
                  </Button>
                  <Button type="submit" size="lg" className="flex-1" disabled={!email.trim()}>
                    Continuer <ArrowRight />
                  </Button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <AuthField
                  label="Mot de passe"
                  icon={Lock}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  enterKeyHint="next"
                  placeholder="6 caractères minimum"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoFocus
                  required
                  trailing={
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors active:text-foreground"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  }
                />

                <div className="space-y-2 px-1" aria-live="polite">
                  <div className="flex gap-1.5">
                    {[1, 2, 3].map((i) => (
                      <span
                        key={i}
                        className={cn('h-1 flex-1 rounded-full transition-colors duration-300', strength < i && 'bg-[var(--fill)]')}
                        style={{ backgroundColor: strength >= i ? STRENGTH_COLOR[strength] : undefined }}
                      />
                    ))}
                  </div>
                  <p className="text-[13px] text-muted-foreground">
                    {password
                      ? `${STRENGTH_LABEL[strength]}${strength < 3 ? ' · ajoutez des chiffres, des majuscules ou des symboles' : ''}`
                      : `Au moins ${MIN_PASSWORD} caractères.`}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    className="w-[72px] shrink-0"
                    onClick={goBack}
                    aria-label="Retour"
                  >
                    <ChevronLeft size={22} strokeWidth={2.4} />
                  </Button>
                  <Button type="submit" size="lg" className="flex-1" disabled={!canAdvance}>
                    Continuer <ArrowRight />
                  </Button>
                </div>
              </>
            )}

            {step === 4 && (
              <>
                <AuthField
                  label="Définir un Code PIN"
                  icon={ShieldCheck}
                  type="password"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={4}
                  placeholder="4 chiffres"
                  value={pinCode}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setPinCode(val);
                    if (val.length === 4) haptic('selection');
                  }}
                  autoFocus
                  required
                />
                
                <p className="px-1 text-[13px] text-muted-foreground">
                  Ce code sera utilisé pour déverrouiller l'application rapidement.
                </p>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    className="w-[72px] shrink-0"
                    onClick={goBack}
                    aria-label="Retour"
                  >
                    <ChevronLeft size={22} strokeWidth={2.4} />
                  </Button>
                  <Button type="submit" size="lg" className="flex-1" disabled={!canAdvance}>
                    Continuer <ArrowRight />
                  </Button>
                </div>
              </>
            )}

            {step === 5 && (
              <>
                <div className="space-y-4">
                  <div className="flex items-center gap-3 px-1 text-primary">
                    <Wallet size={20} />
                    <span className="text-[17px] font-semibold">Devise principale</span>
                  </div>
                  
                  <SegmentedControl
                    label="Devise"
                    options={CURRENCIES}
                    value={currency}
                    onChange={(val) => {
                      haptic('selection');
                      setCurrency(val);
                    }}
                  />
                  
                  <p className="px-1 text-[13px] text-muted-foreground">
                    C'est dans cette devise que sera affiché votre patrimoine total. Vous pourrez la changer plus tard dans les réglages.
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    className="w-[72px] shrink-0"
                    onClick={goBack}
                    aria-label="Retour"
                  >
                    <ChevronLeft size={22} strokeWidth={2.4} />
                  </Button>
                  <Button type="submit" size="lg" className="flex-1" disabled={!canAdvance}>
                    Continuer <ArrowRight />
                  </Button>
                </div>
              </>
            )}

            {step === 6 && (
              <>
                <div className="space-y-6">
                  <div className="card-apple p-4 space-y-4">
                    <div className="flex items-start gap-3">
                      <Checkbox 
                        id="agreed" 
                        checked={agreed} 
                        onCheckedChange={(checked) => setAgreed(!!checked)}
                        className="mt-1"
                      />
                      <label htmlFor="agreed" className="text-[15px] leading-snug cursor-pointer">
                        J'accepte les conditions d'utilisation et je comprends que mes données sont protégées par le système Elite Financial.
                      </label>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 px-1 text-emerald-500">
                    <CheckCircle2 size={20} />
                    <span className="text-[15px] font-medium">Tout est prêt pour vous</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    className="w-[72px] shrink-0"
                    onClick={goBack}
                    aria-label="Retour"
                  >
                    <ChevronLeft size={22} strokeWidth={2.4} />
                  </Button>
                  <Button type="submit" size="lg" className="flex-1" disabled={!canAdvance} loading={loading} hapticIntensity="medium">
                    Créer mon compte
                  </Button>
                </div>
              </>
            )}
          </StepPanel>
        </form>
      </AuthShell>
    </>
  );
}
