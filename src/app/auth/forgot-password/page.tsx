'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { sendPasswordResetEmail } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { UserCircle, Loader2, ArrowLeft, CheckCircle2, ChevronLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

const AUTH_DOMAIN = "@leadersclub.ci";

export default function ForgotPasswordPage() {
  const [matricule, setMatricule] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const authInstance = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const handleResult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matricule) {
      toast({ variant: 'destructive', title: 'Erreur', description: 'Veuillez saisir votre matricule.' });
      return;
    }

    setLoading(true);
    try {
      const technicalEmail = `${matricule.trim().toLowerCase()}${AUTH_DOMAIN}`;
      await sendPasswordResetEmail(authInstance, technicalEmail);
      setSuccess(true);
      toast({
        title: 'Requête envoyée',
        description: 'Veuillez contacter l\'administrateur si vous ne recevez rien.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Matricule introuvable ou erreur réseau.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[100dvh] w-full bg-[#F9F9FC] text-neutral-900 relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        <div 
          className="absolute top-[-10%] right-[-10%] w-[70vw] h-[70vw] rounded-full blur-[100px]"
          style={{ background: 'radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 60%)' }}
        />
      </div>

      <header className="fixed top-0 inset-x-0 h-16 flex items-center px-4 z-50 md:px-8">
        <button onClick={() => router.back()} className="p-2.5 rounded-2xl bg-white border border-neutral-200 text-neutral-600 active:scale-90 transition-all shadow-sm">
          <ChevronLeft className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-6 z-10 overflow-y-auto no-scrollbar">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <Card className="border-neutral-200/60 shadow-xl bg-white/80 backdrop-blur-sm rounded-[3rem] overflow-hidden md:bg-white">
            <CardHeader className="pt-10 pb-6 text-center">
              <CardTitle className="text-2xl font-black tracking-tight">Récupération</CardTitle>
              <CardDescription className="text-xs font-bold uppercase tracking-widest opacity-60">
                Saisissez votre matricule
              </CardDescription>
            </CardHeader>
            {!success ? (
              <form onSubmit={handleResult}>
                <CardContent className="space-y-6 px-8">
                  <div className="space-y-2">
                    <Label htmlFor="matricule" className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Matricule</Label>
                    <div className="relative">
                      <UserCircle className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
                      <Input
                        id="matricule"
                        placeholder="Ex: 20492945R"
                        value={matricule}
                        onChange={(e) => setMatricule(e.target.value)}
                        className="pl-12 h-14 bg-white border-neutral-200 rounded-2xl text-base font-bold"
                        disabled={loading}
                      />
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="flex flex-col space-y-6 px-8 pb-10 pt-4">
                  <Button type="submit" className="w-full rounded-2xl h-14 bg-neutral-900 text-white font-black text-sm tracking-tight shadow-md" disabled={loading}>
                    {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Réinitialiser'}
                  </Button>
                  <Link
                    href="/auth/login"
                    className="flex items-center gap-2 text-xs font-black text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest"
                  >
                    <ArrowLeft className="w-4 h-4" /> Retour à la connexion
                  </Link>
                </CardFooter>
              </form>
            ) : (
              <CardContent className="space-y-8 p-10 text-center">
                <div className="flex justify-center text-emerald-500">
                  <CheckCircle2 className="w-20 h-20 animate-bounce" />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-bold text-neutral-900">
                    Instructions envoyées !
                  </p>
                  <p className="text-xs text-muted-foreground font-medium">
                    Vérifie tes canaux pour le matricule <strong>{matricule}</strong>.
                  </p>
                </div>
                <Link href="/auth/login" className="block w-full pt-4">
                  <Button variant="outline" className="w-full rounded-2xl h-14 font-black">Retour connexion</Button>
                </Link>
              </CardContent>
            )}
          </Card>
        </motion.div>
      </main>
    </div>
  );
}
