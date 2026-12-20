'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Sparkles,
  Briefcase,
  Heart,
  Home,
  Plane,
  Car,
  LifeBuoy,
  Calendar as CalendarIcon,
  Lock,
  Coins,
  Star,
  EyeOff,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals, type SavingsGoal } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';
import { IOS_FONT, haptic, Group, SettingsRow, IOSSwitch } from '@/components/ios-ui';

/* =========================================================
   NOUVEAU COFFRE — iOS 27
   ========================================================= */

const CATEGORIES = [
  { id: 'Perso', icon: Heart, color: '#FF3B30' },
  { id: 'Voyage', icon: Plane, color: '#5856D6' },
  { id: 'Immo', icon: Home, color: '#34C759' },
  { id: 'Auto', icon: Car, color: '#5AC8FA' },
  { id: 'Business', icon: Briefcase, color: '#FF9500' },
  { id: 'Urgence', icon: LifeBuoy, color: '#FF2D55' },
  { id: 'Autre', icon: Sparkles, color: '#AF52DE' },
];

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
  const [target, setTarget] = useState(''); // chiffres uniquement en interne
  const [category, setCategory] = useState('Perso');
  const [date, setDate] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [minDeposit, setMinDeposit] = useState('');
  const [isPriority, setIsPriority] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isLoaded) return null;

  const parsedTarget = Number(target);
  const parsedMin = Number(minDeposit);
  const minTooHigh = parsedMin > 0 && parsedTarget > 0 && parsedMin > parsedTarget;
  const isValid = name.trim().length > 0 && parsedTarget > 0 && !minTooHigh;

  const currentCat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];
  const CatIcon = currentCat.icon;

  const targetDisplay = target ? fmt(parsedTarget) : '';
  const dueTs = date ? new Date(`${date}T23:59:59`).getTime() : undefined;
  const unlockTs = unlockDate ? new Date(`${unlockDate}T00:00:00`).getTime() : undefined;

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
      // Firestore refuse les valeurs `undefined` : on n'ajoute que les champs renseignés.
      const payload: Partial<SavingsGoal> = {
        name: name.trim(),
        targetAmount: parsedTarget,
        category,
        color: currentCat.color,
        isPriority,
        isPrivate,
      };
      if (dueTs) payload.targetDate = dueTs;
      if (unlockTs) payload.unlockDate = unlockTs;
      if (parsedMin > 0) payload.minDeposit = parsedMin;

      await addGoal(payload);
      haptic('success');
      toast({ title: 'Coffre créé' });
      router.push('/projects');
    } catch {
      haptic('error');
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
      className="relative flex min-h-[100dvh] w-full flex-col bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <header className="glass-header fixed inset-x-0 top-0 z-40 pt-safe">
        <div className="relative mx-auto flex h-[52px] max-w-[640px] items-center justify-between px-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="-ml-1 px-1 py-2 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            Annuler
          </button>

          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-[-0.01em]">
            Nouveau coffre
          </h1>

          <button
            type="submit"
            form="create-goal-form"
            disabled={!isValid || isSubmitting}
            className={cn(
              '-mr-1 px-1 py-2 text-[17px] font-semibold transition-opacity',
              isValid && !isSubmitting ? 'text-primary active:opacity-40' : 'text-muted-foreground/50'
            )}
          >
            Ajouter
          </button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[640px] flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <form id="create-goal-form" onSubmit={handleSubmit} className="flex flex-1 flex-col">
          {/* ---------- NOM & OBJECTIF ---------- */}
          <section className="flex flex-col items-center py-5 text-center">
            <motion.div
              key={category}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 24 }}
              className="flex h-[84px] w-[84px] items-center justify-center rounded-[26px] text-white"
              style={{
                backgroundColor: currentCat.color,
                backgroundImage: 'linear-gradient(160deg, rgba(255,255,255,0.28), rgba(255,255,255,0) 55%)',
                boxShadow: `0 16px 30px -14px ${currentCat.color}AA`,
              }}
            >
              <CatIcon size={40} strokeWidth={2} />
            </motion.div>

            <input
              type="text"
              placeholder="Nom du coffre"
              aria-label="Nom du coffre"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              autoComplete="off"
              autoCapitalize="sentences"
              enterKeyHint="next"
              autoFocus
              className="mt-6 w-full max-w-[320px] border-none bg-transparent text-center text-[28px] font-bold tracking-[-0.02em] outline-none placeholder:text-muted-foreground/40 focus:ring-0"
            />

            <div className="mt-5 flex items-baseline justify-center gap-2">
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                aria-label="Objectif de capital"
                required
                value={targetDisplay}
                onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 12))}
                style={{ width: `${Math.max(targetDisplay.length, 1)}ch`, maxWidth: '75vw' }}
                className="border-none bg-transparent text-center text-[60px] font-light leading-none tracking-[-0.045em] tabular-nums outline-none placeholder:text-muted-foreground/30 focus:ring-0"
              />
              <span className="text-[22px] font-medium text-muted-foreground">{currency}</span>
            </div>
            <p className="mt-2 text-[15px] text-muted-foreground">Objectif de capital</p>
          </section>

          {/* ---------- CATÉGORIE ---------- */}
          <section>
            <h3 className="px-1 pb-2 text-[13px] uppercase tracking-[0.02em] text-muted-foreground">Catégorie</h3>
            <div className="hide-scrollbar -mx-5 flex gap-2.5 overflow-x-auto px-5 pb-1">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      haptic('selection');
                      setCategory(cat.id);
                    }}
                    className={cn(
                      'press flex min-w-[84px] shrink-0 flex-col items-center gap-2 rounded-[20px] px-3 py-3.5 transition-[background-color,box-shadow] duration-200',
                      active ? 'bg-card shadow-apple-lg' : 'bg-[var(--fill-secondary)]'
                    )}
                  >
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-[12px] transition-colors duration-200"
                      style={{ backgroundColor: active ? `${cat.color}22` : 'transparent' }}
                    >
                      <Icon
                        size={22}
                        strokeWidth={2}
                        style={{ color: active ? cat.color : '#8E8E93' }}
                      />
                    </span>
                    <span
                      className={cn(
                        'text-[13px] font-medium tracking-[-0.01em]',
                        active ? 'text-foreground' : 'text-muted-foreground'
                      )}
                    >
                      {cat.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* ---------- DATES ---------- */}
          <div className="mt-6">
            <Group
              title="Dates"
              footer={
                perMonth
                  ? `Pour y arriver, il faudra épargner environ ${fmt(perMonth)} ${currency} par mois.`
                  : "L'échéance et le déblocage sont facultatifs. Avant la date de déblocage, les retraits sont impossibles."
              }
            >
              <SettingsRow
                icon={CalendarIcon}
                iconBg="#FF3B30"
                label="Échéance"
                right={
                  <span className="flex items-center gap-2">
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
                      className="border-none bg-transparent text-[17px] font-medium text-primary outline-none focus:ring-0"
                    />
                  </span>
                }
              />
              <SettingsRow
                icon={Lock}
                iconBg="#FF9500"
                label="Déblocage"
                isLast
                right={
                  <span className="flex items-center gap-2">
                    {unlockDate && (
                      <button
                        type="button"
                        onClick={() => setUnlockDate('')}
                        className="text-[15px] text-primary active:opacity-40"
                      >
                        Effacer
                      </button>
                    )}
                    <input
                      type="date"
                      aria-label="Date de déblocage"
                      value={unlockDate}
                      min={todayISO()}
                      onChange={(e) => setUnlockDate(e.target.value)}
                      className="border-none bg-transparent text-[17px] font-medium text-primary outline-none focus:ring-0"
                    />
                  </span>
                }
              />
            </Group>
          </div>

          {/* ---------- OPTIONS ---------- */}
          <div className="mt-6">
            <Group
              title="Options"
              footer={
                minTooHigh
                  ? "Le dépôt minimum ne peut pas dépasser l'objectif."
                  : 'Un coffre privé masque ses montants, même quand le mode discret est désactivé.'
              }
            >
              <SettingsRow
                icon={Coins}
                iconBg="#34C759"
                label="Dépôt minimum"
                right={
                  <span className="flex items-baseline gap-1.5">
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="Aucun"
                      aria-label="Dépôt minimum"
                      value={minDeposit ? fmt(parsedMin) : ''}
                      onChange={(e) => setMinDeposit(e.target.value.replace(/\D/g, '').slice(0, 12))}
                      className={cn(
                        'w-24 border-none bg-transparent text-right text-[17px] outline-none placeholder:text-muted-foreground/50 focus:ring-0',
                        minTooHigh && 'text-destructive'
                      )}
                    />
                    {minDeposit && <span className="text-[15px] text-muted-foreground">{currency}</span>}
                  </span>
                }
              />
              <SettingsRow
                icon={Star}
                iconBg="#FFCC00"
                label="Prioritaire"
                right={<IOSSwitch label="Prioritaire" checked={isPriority} onChange={setIsPriority} />}
              />
              <SettingsRow
                icon={EyeOff}
                iconBg="#5856D6"
                label="Privé"
                isLast
                right={<IOSSwitch label="Privé" checked={isPrivate} onChange={setIsPrivate} />}
              />
            </Group>
          </div>

          <div className="mt-auto pt-8">
            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={!isValid}
              loading={isSubmitting}
              hapticIntensity="medium"
            >
              {isSubmitting ? 'Création…' : 'Créer le coffre'}
            </Button>
          </div>
        </form>
      </main>
    </div>
  );
}