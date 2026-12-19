'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sparkles, Briefcase, Heart, Home, Plane, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';

const CATEGORIES = [
  { id: 'Perso', icon: Heart, color: '#FF3B30', bg: 'rgba(255, 59, 48, 0.12)' },
  { id: 'Voyage', icon: Plane, color: '#5856D6', bg: 'rgba(88, 86, 214, 0.12)' },
  { id: 'Immo', icon: Home, color: '#34C759', bg: 'rgba(52, 199, 89, 0.14)' },
  { id: 'Business', icon: Briefcase, color: '#FF9500', bg: 'rgba(255, 149, 0, 0.14)' },
  { id: 'Autre', icon: Sparkles, color: '#AF52DE', bg: 'rgba(175, 82, 222, 0.12)' },
];

const SF_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const SECONDARY = '#8E8E93';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function CreateGoalPage() {
  const router = useRouter();
  const { addGoal, currency, isLoaded } = useSavingsGoals();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [target, setTarget] = useState(''); // chiffres uniquement
  const [category, setCategory] = useState('Perso');
  const [date, setDate] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoaded) return null;

  const parsedTarget = Number(target);
  const isValid = name.trim().length > 0 && parsedTarget > 0;
  const currentCat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];
  const CatIcon = currentCat.icon;

  const targetDisplay = target ? fmt(parsedTarget) : '';
  const dueTs = date ? new Date(`${date}T23:59:59`).getTime() : undefined;

  // Estimation de l'effort mensuel quand une échéance est choisie
  let perMonth: number | null = null;
  if (parsedTarget > 0 && dueTs && dueTs > Date.now()) {
    const months = Math.max(1, Math.ceil((dueTs - Date.now()) / (1000 * 60 * 60 * 24 * 30)));
    perMonth = Math.ceil(parsedTarget / months);
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await addGoal(name.trim(), parsedTarget, category, dueTs);
      toast({ title: 'Projet créé' });
      router.push('/projects');
    } catch {
      setIsSubmitting(false);
      toast({
        variant: 'destructive',
        title: 'Création impossible',
        description: 'Vérifiez votre connexion et réessayez.',
      });
    }
  };

  return (
    <div
      className="relative flex min-h-[100dvh] w-full flex-col bg-[#F2F2F7] text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: SF_FONT }}
    >
      {/* ---------- BARRE DE NAVIGATION (modale) ---------- */}
      <header className="fixed inset-x-0 top-0 z-40 glass-header pt-safe">
        <div className="relative mx-auto flex h-12 max-w-[640px] items-center justify-between px-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="-ml-1 px-1 py-2 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            Annuler
          </button>

          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-[-0.01em]">
            Nouveau projet
          </h1>

          <button
            type="submit"
            form="create-goal-form"
            disabled={!isValid || isSubmitting}
            className={cn(
              '-mr-1 px-1 py-2 text-[17px] font-semibold transition-opacity',
              isValid && !isSubmitting ? 'text-primary active:opacity-40' : 'text-[#C7C7CC]'
            )}
          >
            Ajouter
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+20px)] pt-[calc(env(safe-area-inset-top)+56px)]">
        <form id="create-goal-form" onSubmit={handleSubmit} className="flex flex-1 flex-col">
          {/* ---------- IDENTITÉ & MONTANT ---------- */}
          <section className="flex flex-col items-center py-6 text-center">
            <motion.div
              key={category}
              initial={{ scale: 0.82, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 22 }}
              className="flex h-[84px] w-[84px] items-center justify-center rounded-[26px] text-white ring-1 ring-inset ring-white/25"
              style={{
                backgroundColor: currentCat.color,
                backgroundImage: 'linear-gradient(160deg, rgba(255,255,255,0.3), rgba(255,255,255,0) 55%)',
                boxShadow: `0 18px 34px -14px ${currentCat.color}AA`,
              }}
            >
              <CatIcon size={40} strokeWidth={2} />
            </motion.div>

            <input
              type="text"
              placeholder="Nom du projet"
              aria-label="Nom du projet"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              autoComplete="off"
              autoCapitalize="sentences"
              enterKeyHint="next"
              autoFocus
              className="mt-6 w-full max-w-[320px] bg-transparent text-center text-[28px] font-bold tracking-[-0.02em] outline-none placeholder:text-[#C7C7CC]"
            />

            <div className="mt-6 flex items-baseline justify-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                placeholder="0"
                aria-label="Objectif de capital"
                value={targetDisplay}
                onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 12))}
                style={{ width: `${Math.max(targetDisplay.length, 1)}ch`, maxWidth: '75vw' }}
                className="bg-transparent text-center text-[60px] font-light leading-none tracking-[-0.045em] tabular-nums outline-none placeholder:text-[#D1D1D6]"
              />
              <span className="text-[22px] font-medium" style={{ color: SECONDARY }}>
                {currency}
              </span>
            </div>
            <p className="mt-2 text-[15px]" style={{ color: SECONDARY }}>
              Objectif de capital
            </p>
          </section>

          {/* ---------- CATÉGORIE ---------- */}
          <section>
            <h3 className="px-1 pb-2 text-[13px] font-normal uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>
              Catégorie
            </h3>
            <div className="hide-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      'flex min-w-[88px] shrink-0 flex-col items-center gap-2 rounded-[20px] px-3 py-3.5 transition-all duration-200 active:scale-95',
                      active
                        ? 'bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.06),0_8px_20px_-8px_rgba(0,0,0,0.18)]'
                        : 'bg-black/[0.04]'
                    )}
                  >
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-[12px] transition-colors duration-200"
                      style={{ backgroundColor: active ? cat.bg : 'transparent' }}
                    >
                      <Icon size={22} strokeWidth={2} style={{ color: active ? cat.color : SECONDARY }} />
                    </div>
                    <span
                      className="text-[13px] font-medium tracking-[-0.01em]"
                      style={{ color: active ? '#1C1C1E' : SECONDARY }}
                    >
                      {cat.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ---------- DÉTAILS ---------- */}
          <section className="mt-6">
            <h3 className="px-1 pb-2 text-[13px] font-normal uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>
              Détails
            </h3>
            <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="relative flex min-h-[48px] items-center gap-3 px-4 py-2">
                <div className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[8px] bg-[#FF3B30] text-white">
                  <CalendarIcon size={17} strokeWidth={2.4} />
                </div>
                <span className="flex-1 text-[17px] tracking-[-0.01em]">Échéance</span>

                {date && (
                  <button
                    type="button"
                    onClick={() => setDate('')}
                    className="text-[15px] text-primary active:opacity-40"
                  >
                    Effacer
                  </button>
                )}
                <input
                  type="date"
                  aria-label="Échéance"
                  value={date}
                  min={todayISO()}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-transparent text-[17px] font-medium text-primary outline-none"
                />
              </div>
            </div>
            <p className="px-4 pt-2 text-[13px] leading-snug" style={{ color: SECONDARY }}>
              {perMonth
                ? `Pour y arriver, il faudra épargner environ ${fmt(perMonth)} ${currency} par mois.`
                : 'L’échéance est facultative.'}
            </p>
          </section>

          {/* ---------- ACTION ---------- */}
          <div className="mt-auto pt-8">
            <button
              type="submit"
              disabled={!isValid || isSubmitting}
              className={cn(
                'flex h-[54px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold tracking-[-0.01em] transition-all duration-300',
                isValid && !isSubmitting
                  ? 'bg-primary text-white shadow-[0_12px_28px_-8px_rgba(22,143,255,0.7),inset_0_1px_0_rgba(255,255,255,0.3)] active:scale-[0.98]'
                  : 'bg-black/[0.07] text-black/25'
              )}
            >
              {isSubmitting ? 'Création…' : 'Lancer le projet'}
              {!isSubmitting && <ArrowRight size={18} strokeWidth={2.5} />}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
