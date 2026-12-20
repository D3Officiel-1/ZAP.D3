'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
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
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { IOS_FONT, haptic, Group, SettingsRow, IOSSwitch } from '@/components/ios-ui';

/* =========================================================
   MODIFIER UN COFFRE — iOS 27
   Feuille plein format : nom, objectif, catégorie, dates, options.
   ========================================================= */

interface EditGoalDialogProps {
  goal: any;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, data: any) => Promise<void>;
  currency: string;
}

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
const toInputDate = (ts?: number | null) => (ts ? format(new Date(ts), 'yyyy-MM-dd') : '');

export function EditGoalDialog({ goal, isOpen, onClose, onUpdate, currency }: EditGoalDialogProps) {
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState('Perso');
  const [date, setDate] = useState('');
  const [unlockDate, setUnlockDate] = useState('');
  const [minDeposit, setMinDeposit] = useState('');
  const [isPriority, setIsPriority] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pré-remplit à chaque ouverture
  useEffect(() => {
    if (!goal || !isOpen) return;
    setName(goal.name ?? '');
    setTarget(String(Math.round(goal.targetAmount)));
    setCategory(goal.category || 'Perso');
    setDate(toInputDate(goal.targetDate));
    setUnlockDate(toInputDate(goal.unlockDate));
    setMinDeposit(goal.minDeposit > 0 ? String(Math.round(goal.minDeposit)) : '');
    setIsPriority(!!goal.isPriority);
    setIsPrivate(!!goal.isPrivate);
  }, [goal, isOpen]);

  // Échap + verrouillage du défilement du fond
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !isSubmitting && onClose();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!goal) return null;

  const parsedTarget = Number(target);
  const parsedMin = Number(minDeposit);
  const belowSaved = parsedTarget > 0 && parsedTarget < Math.floor(goal.currentAmount);
  const minTooHigh = parsedMin > 0 && parsedTarget > 0 && parsedMin > parsedTarget;
  const isValid = name.trim().length > 0 && parsedTarget > 0 && !belowSaved && !minTooHigh;

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onUpdate(goal.id, {
        name: name.trim(),
        targetAmount: parsedTarget,
        category,
        targetDate: date ? new Date(`${date}T23:59:59`).getTime() : null,
        unlockDate: unlockDate ? new Date(`${unlockDate}T00:00:00`).getTime() : null,
        minDeposit: parsedMin > 0 ? parsedMin : 0,
        isPriority,
        isPrivate,
      });
      haptic('success');
      toast({ title: 'Coffre mis à jour' });
      onClose();
    } catch {
      haptic('error');
      toast({ variant: 'destructive', title: 'Mise à jour impossible', description: 'Réessayez dans un instant.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const targetDisplay = target ? fmt(parsedTarget) : '';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !isSubmitting && onClose()}
            className="fixed inset-0 z-[500] bg-black/30"
          />

          <motion.form
            key="sheet"
            role="dialog"
            aria-modal="true"
            aria-label="Modifier le coffre"
            onSubmit={handleUpdate}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="fixed inset-x-0 bottom-0 z-[501] mx-auto flex h-[94dvh] w-full max-w-[640px] flex-col rounded-t-[28px] bg-background shadow-[0_-10px_40px_rgba(0,0,0,0.15)]"
            style={{ fontFamily: IOS_FONT }}
          >
            {/* En-tête */}
            <div className="px-5 pt-2">
              <span className="mx-auto mb-1 block h-[5px] w-9 rounded-full bg-[var(--label-tertiary)]" />
              <div className="relative flex h-11 items-center justify-between">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="text-[17px] text-primary transition-opacity active:opacity-40"
                >
                  Annuler
                </button>
                <h2 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-[-0.01em]">
                  Modifier le coffre
                </h2>
                <button
                  type="submit"
                  disabled={!isValid || isSubmitting}
                  className={cn(
                    'text-[17px] font-semibold transition-opacity',
                    isValid && !isSubmitting ? 'text-primary active:opacity-40' : 'text-muted-foreground/50'
                  )}
                >
                  {isSubmitting ? 'Envoi…' : 'Enregistrer'}
                </button>
              </div>
            </div>

            {/* Contenu */}
            <div className="hide-scrollbar flex-1 overflow-y-auto px-5 pb-[calc(env(safe-area-inset-bottom,0px)+24px)]">
              {/* Nom & objectif */}
              <section className="flex flex-col items-center py-5 text-center">
                <input
                  type="text"
                  aria-label="Nom du coffre"
                  placeholder="Nom du coffre"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={40}
                  autoComplete="off"
                  className="w-full max-w-[320px] border-none bg-transparent text-center text-[28px] font-bold tracking-[-0.02em] outline-none placeholder:text-muted-foreground/40 focus:ring-0"
                />

                <div className="mt-4 flex items-baseline justify-center gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    aria-label="Objectif de capital"
                    value={targetDisplay}
                    onChange={(e) => setTarget(e.target.value.replace(/\D/g, '').slice(0, 12))}
                    style={{ width: `${Math.max(targetDisplay.length, 1)}ch`, maxWidth: '70vw' }}
                    className="border-none bg-transparent text-center text-[52px] font-light leading-none tracking-[-0.04em] tabular-nums outline-none placeholder:text-muted-foreground/30 focus:ring-0"
                  />
                  <span className="text-[20px] font-medium text-muted-foreground">{currency}</span>
                </div>
                <p className={cn('mt-2 text-[14px]', belowSaved ? 'font-medium text-destructive' : 'text-muted-foreground')}>
                  {belowSaved
                    ? `L'objectif ne peut pas être inférieur au montant épargné (${fmt(goal.currentAmount)} ${currency}).`
                    : 'Objectif de capital'}
                </p>
              </section>

              {/* Catégorie */}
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
                          'press flex min-w-[80px] shrink-0 flex-col items-center gap-2 rounded-[20px] px-3 py-3 transition-[background-color,box-shadow] duration-200',
                          active ? 'bg-card shadow-apple-lg' : 'bg-[var(--fill-secondary)]'
                        )}
                      >
                        <span
                          className="flex h-10 w-10 items-center justify-center rounded-[12px]"
                          style={{ backgroundColor: active ? `${cat.color}22` : 'transparent' }}
                        >
                          <Icon size={22} strokeWidth={2} style={{ color: active ? cat.color : '#8E8E93' }} />
                        </span>
                        <span
                          className={cn(
                            'text-[13px] font-medium',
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

              {/* Dates */}
              <div className="mt-6">
                <Group
                  title="Dates"
                  footer="Avant la date de déblocage, les retraits sont impossibles. Effacez-la pour déverrouiller le coffre."
                >
                  <SettingsRow
                    icon={CalendarIcon}
                    iconBg="#FF3B30"
                    label="Échéance"
                    right={
                      <span className="flex items-center gap-2">
                        {date && (
                          <button type="button" onClick={() => setDate('')} className="text-[15px] text-primary active:opacity-40">
                            Effacer
                          </button>
                        )}
                        <input
                          type="date"
                          aria-label="Échéance"
                          value={date}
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
                          <button type="button" onClick={() => setUnlockDate('')} className="text-[15px] text-primary active:opacity-40">
                            Effacer
                          </button>
                        )}
                        <input
                          type="date"
                          aria-label="Date de déblocage"
                          value={unlockDate}
                          onChange={(e) => setUnlockDate(e.target.value)}
                          className="border-none bg-transparent text-[17px] font-medium text-primary outline-none focus:ring-0"
                        />
                      </span>
                    }
                  />
                </Group>
              </div>

              {/* Options */}
              <div className="mt-6">
                <Group
                  title="Options"
                  footer={minTooHigh ? "Le dépôt minimum ne peut pas dépasser l'objectif." : undefined}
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

              <div className="pt-8">
                <Button type="submit" size="lg" className="w-full" disabled={!isValid} loading={isSubmitting}>
                  Mettre à jour
                </Button>
              </div>
            </div>
          </motion.form>
        </>
      )}
    </AnimatePresence>
  );
}