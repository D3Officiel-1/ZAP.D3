'use client';

import React, { useState, useEffect } from 'react';
import { Mail, Lock, Eye, EyeOff, ArrowRight, ChevronLeft } from 'lucide-react';
import { signInWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '@/firebase/config';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { SuccessCelebration } from '@/components/SuccessCelebration';
import { useUser } from '@/firebase/auth/use-user';
import { haptic } from '@/components/ios-ui';
import { AuthShell, StepPanel, AuthField } from '@/components/AuthShell';

/* =========================================================
   CONNEXION — iOS 27
   Étape 1 : email · Étape 2 : mot de passe.
   ========================================================= */

const EMAIL_RE = /^\S+@\S+\.\S+$/;

const errorMessage = (code?: string) => {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Email ou mot de passe incorrect.';
    case 'auth/too-many-requests':
      return 'Trop de tentatives. Réessayez dans quelques minutes.';
    case 'auth/network-request-failed':
      return 'Problème de réseau. Vérifiez votre connexion.';
    case 'auth/user-disabled':
      return 'Ce compte a été désactivé.';
    default:
      return 'Connexion impossible. Réessayez.';
  }
};

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, loading: authLoading } = useUser();

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const emailValid = EMAIL_RE.test(email.trim());

  // Déjà connecté (hors connexion en cours) → on file à l'accueil
  useEffect(() => {
    if (!authLoading && user && !isSuccess && !loading) {
      router.replace('/home');
    }
  }, [user, authLoading, isSuccess, loading, router]);

  // Laisse la célébration se jouer avant de naviguer
  useEffect(() => {
    if (!isSuccess) return;
    const t = setTimeout(() => router.replace('/home'), 2200);
    return () => clearTimeout(t);
  }, [isSuccess, router]);

  const goNext = () => {
    if (!emailValid) {
      haptic('error');
      toast({ variant: 'destructive', title: 'Email invalide', description: 'Vérifiez votre adresse email.' });
      return;
    }
    haptic('light');
    setDirection(1);
    setStep(2);
  };

  const goBack = () => {
    haptic('light');
    setDirection(-1);
    setStep(1);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) return goNext();
    if (!password || loading) return;

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      haptic('success');
      setIsSuccess(true);
    } catch (error: any) {
      setLoading(false);
      haptic('error');
      toast({ variant: 'destructive', title: 'Connexion impossible', description: errorMessage(error?.code) });
    }
  };

  if (authLoading || (user && !isSuccess && !loading)) return null;

  return (
    <>
      <SuccessCelebration show={isSuccess} />

      <AuthShell
        title={step === 1 ? 'Bon retour' : 'Mot de passe'}
        subtitle={step === 1 ? 'Connectez-vous pour retrouver vos coffres.' : undefined}
        step={step}
        totalSteps={2}
        footer={
          <p className="text-[15px] text-muted-foreground">
            Nouveau ici ?{' '}
            <button
              type="button"
              onClick={() => router.replace('/auth/register')}
              className="font-semibold text-primary transition-opacity active:opacity-50"
            >
              Créer un compte
            </button>
          </p>
        }
      >
        <form onSubmit={handleLogin}>
          <StepPanel stepKey={step} direction={direction}>
            {step === 1 ? (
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
                <Button type="submit" size="lg" className="w-full" disabled={!email.trim()}>
                  Continuer <ArrowRight />
                </Button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={goBack}
                  className="press flex w-full items-center gap-3 rounded-2xl bg-[var(--fill-secondary)] px-4 py-3 text-left"
                >
                  <Mail size={18} className="shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate text-[15px]">{email.trim()}</span>
                  <span className="text-[15px] text-primary">Modifier</span>
                </button>

                <AuthField
                  label="Mot de passe"
                  icon={Lock}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  enterKeyHint="go"
                  placeholder="••••••••"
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

                <div className="-mt-2 text-right">
                  <button
                    type="button"
                    onClick={async () => {
                      if (!emailValid || resetting) return;
                      setResetting(true);
                      try {
                        await sendPasswordResetEmail(auth, email.trim());
                        haptic('success');
                        toast({ title: 'Email envoyé', description: 'Vérifiez vos messages.' });
                      } catch {
                        haptic('error');
                      } finally {
                        setResetting(false);
                      }
                    }}
                    disabled={resetting}
                    className="text-[15px] font-medium text-primary transition-opacity active:opacity-50 disabled:opacity-40"
                  >
                    {resetting ? 'Envoi…' : 'Mot de passe oublié ?'}
                  </button>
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
                  <Button type="submit" size="lg" className="w-full" disabled={!password} loading={loading} hapticIntensity="medium">
                    Se connecter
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
