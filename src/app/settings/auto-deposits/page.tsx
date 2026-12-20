'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Calendar, Target, Clock, Check } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals, type AutoDeposit } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import {
  IOS_FONT,
  haptic,
  NavBar,
  LargeTitle,
  IOSSwitch,
  EmptyState,
  ActionSheet,
  SegmentedControl,
  useScrolled,
} from '@/components/ios-ui';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

/* =========================================================
   VERSEMENTS PROGRAMMÉS — iOS 27
   ========================================================= */

type Frequency = 'daily' | 'weekly' | 'monthly';

const FREQ_OPTIONS = [
  { value: 'daily', label: 'Jour' },
  { value: 'weekly', label: 'Semaine' },
  { value: 'monthly', label: 'Mois' },
] as const;

const FREQ_LABEL: Record<Frequency, string> = {
  daily: 'Chaque jour',
  weekly: 'Chaque semaine',
  monthly: 'Chaque mois',
};

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

/** Équivalent mensuel d'un versement récurrent. */
const perMonth = (amount: number, frequency: Frequency) =>
  frequency === 'daily' ? amount * 30 : frequency === 'weekly' ? (amount * 52) / 12 : amount;

export default function AutoDepositsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useScrolled();
  const { goals, autoDeposits, addAutoDeposit, toggleAutoDeposit, deleteAutoDeposit, currency, isLoaded } =
    useSavingsGoals();

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [toDelete, setToDelete] = useState<AutoDeposit | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (!isLoaded) return null;

  const activeMonthly = autoDeposits
    .filter((ad) => ad.isActive)
    .reduce((sum, ad) => sum + perMonth(ad.amount, ad.frequency), 0);

  const handleToggle = async (id: string, value: boolean) => {
    haptic('light');
    try {
      await toggleAutoDeposit(id, value);
    } catch {
      toast({ variant: 'destructive', title: 'Modification impossible' });
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setIsDeleting(true);
    try {
      await deleteAutoDeposit(toDelete.id);
      haptic('success');
      toast({ title: 'Programme supprimé' });
      setToDelete(null);
    } catch {
      haptic('error');
      toast({ variant: 'destructive', title: 'Suppression impossible' });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      className="relative min-h-[100dvh] w-full bg-background pb-16 text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar
        title="Programmés"
        backLabel="Profil"
        onBack={() => router.back()}
        scrolled={scrolled}
        rightItem={
          <button
            type="button"
            onClick={() => {
              haptic('light');
              setIsAddOpen(true);
            }}
            aria-label="Nouveau versement programmé"
            className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary"
          >
            <Plus size={19} strokeWidth={2.4} />
          </button>
        }
      />

      <main className="stagger mx-auto w-full max-w-[640px] space-y-6 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle subtitle="Épargnez sans y penser">Programmés</LargeTitle>

        {autoDeposits.length === 0 ? (
          <div className="card-apple">
            <EmptyState
              icon={Clock}
              title="Aucun versement programmé"
              description="Automatisez votre épargne pour atteindre vos objectifs sans y penser."
              action={
                <Button onClick={() => setIsAddOpen(true)} disabled={goals.length === 0}>
                  Créer un programme
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <section className="card-apple flex items-center justify-between p-5">
              <div>
                <p className="text-[13px] text-muted-foreground">Épargne automatique</p>
                <p className="mt-1 text-[28px] font-bold leading-none tracking-[-0.025em] tabular-nums">
                  {fmt(activeMonthly)}{' '}
                  <span className="text-[15px] font-medium text-muted-foreground">{currency} / mois</span>
                </p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-[14px] bg-[#34C759] text-white">
                <Calendar size={22} strokeWidth={2.2} />
              </span>
            </section>

            <section className="space-y-2">
              <h2 className="px-4 text-[13px] uppercase tracking-[0.02em] text-muted-foreground">
                Mes programmes
              </h2>
              <div className="card-apple">
                {autoDeposits.map((ad, i) => {
                  const overdue = ad.isActive && ad.nextRun < Date.now();
                  return (
                    <div key={ad.id} className="relative flex items-center gap-3 px-4 py-3">
                      <button
                        type="button"
                        onClick={() => {
                          haptic('light');
                          setToDelete(ad);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        aria-label={`Options du programme vers ${ad.goalName}`}
                      >
                        <span
                          className={cn(
                            'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] text-white transition-colors',
                            ad.isActive ? 'bg-[#34C759]' : 'bg-[var(--label-tertiary)]'
                          )}
                          style={!ad.isActive ? { backgroundColor: '#C7C7CC' } : undefined}
                        >
                          <Calendar size={17} strokeWidth={2.2} />
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-1.5">
                            <span className="text-[17px] font-semibold tabular-nums tracking-[-0.01em]">
                              {fmt(ad.amount)} {currency}
                            </span>
                            <span className="truncate text-[13px] text-muted-foreground">
                              {FREQ_LABEL[ad.frequency]}
                            </span>
                          </span>
                          <span className="block truncate text-[14px] text-muted-foreground">
                            Vers « {ad.goalName} »
                          </span>
                          <span className="block text-[12px] text-muted-foreground/80">
                            {!ad.isActive
                              ? 'En pause'
                              : overdue
                              ? "En attente d'exécution"
                              : `Prochain : ${format(ad.nextRun, 'd MMM', { locale: fr })}`}
                          </span>
                        </span>
                      </button>

                      <IOSSwitch
                        checked={ad.isActive}
                        onChange={(v) => handleToggle(ad.id, v)}
                        label={`Activer le programme vers ${ad.goalName}`}
                      />

                      {i < autoDeposits.length - 1 && (
                        <span
                          aria-hidden
                          className="absolute bottom-0 left-[62px] right-0 h-[0.5px] bg-[var(--separator)]"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <p className="px-4 text-[13px] leading-snug text-muted-foreground">
                Les versements s'exécutent à l'ouverture de l'application lorsque l'échéance est passée. Touchez un
                programme pour le supprimer.
              </p>
            </section>
          </>
        )}
      </main>

      <AddSheet
        open={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        goals={goals}
        currency={currency}
        onAdd={addAutoDeposit}
      />

      <ActionSheet
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        message={
          toDelete
            ? `Supprimer le versement de ${fmt(toDelete.amount)} ${currency} vers « ${toDelete.goalName} » ?`
            : 'Supprimer ce programme ?'
        }
        confirmLabel="Supprimer le programme"
        busy={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}

/* =========================================================
   FEUILLE DE CRÉATION
   ========================================================= */

function AddSheet({
  open,
  onClose,
  goals,
  currency,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  goals: { id: string; name: string }[];
  currency: string;
  onAdd: (goalId: string, amount: number, frequency: Frequency) => Promise<unknown>;
}) {
  const { toast } = useToast();
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<Frequency>('monthly');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Réinitialise à chaque ouverture et présélectionne le premier coffre
  useEffect(() => {
    if (!open) return;
    setAmount('');
    setFrequency('monthly');
    setSelectedGoalId((prev) => prev || goals[0]?.id || '');
  }, [open, goals]);

  // Échap + verrouillage du défilement du fond
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !isSubmitting && onClose();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, isSubmitting, onClose]);

  const value = Number(amount);
  const canSubmit = !!selectedGoalId && value > 0 && !isSubmitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    setIsSubmitting(true);
    try {
      await onAdd(selectedGoalId, value, frequency);
      haptic('success');
      toast({ title: 'Programme activé' });
      onClose();
    } catch {
      haptic('error');
      toast({ variant: 'destructive', title: 'Activation impossible' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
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
            aria-label="Nouveau versement programmé"
            onSubmit={handleSubmit}
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 36 }}
            className="fixed inset-x-0 bottom-0 z-[501] mx-auto flex max-h-[92dvh] w-full max-w-[640px] flex-col rounded-t-[28px] bg-background px-5 pb-[calc(env(safe-area-inset-bottom,0px)+20px)] pt-2 shadow-[0_-10px_40px_rgba(0,0,0,0.15)]"
          >
            <span className="mx-auto mb-3 h-[5px] w-9 rounded-full bg-[var(--label-tertiary)]" />

            <div className="relative flex h-10 items-center justify-center">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="absolute left-0 text-[17px] text-primary active:opacity-40"
              >
                Annuler
              </button>
              <h2 className="text-[17px] font-semibold tracking-[-0.01em]">Programmer</h2>
            </div>

            <div className="hide-scrollbar flex-1 space-y-6 overflow-y-auto pb-4 pt-3">
              {/* Montant */}
              <div className="flex items-baseline justify-center gap-2 py-2">
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  aria-label={`Montant en ${currency}`}
                  value={amount ? fmt(value) : ''}
                  onChange={(e) => setAmount(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  style={{ width: `${Math.max((amount ? fmt(value) : '').length, 1)}ch`, maxWidth: '65vw' }}
                  className="border-none bg-transparent text-center text-[52px] font-light leading-none tracking-[-0.04em] tabular-nums caret-primary outline-none placeholder:text-muted-foreground/30 focus:ring-0"
                />
                <span className="text-[22px] font-semibold text-muted-foreground">{currency}</span>
              </div>

              {/* Fréquence */}
              <div className="space-y-2">
                <p className="px-1 text-[13px] uppercase tracking-[0.02em] text-muted-foreground">Fréquence</p>
                <SegmentedControl
                  label="Fréquence"
                  options={FREQ_OPTIONS}
                  value={frequency}
                  onChange={setFrequency}
                />
                {value > 0 && (
                  <p className="px-1 text-[13px] text-muted-foreground">
                    Soit environ {fmt(perMonth(value, frequency))} {currency} par mois.
                  </p>
                )}
              </div>

              {/* Coffre */}
              <div className="space-y-2">
                <p className="px-1 text-[13px] uppercase tracking-[0.02em] text-muted-foreground">
                  Coffre de destination
                </p>
                {goals.length === 0 ? (
                  <p className="card-apple p-4 text-center text-[15px] text-muted-foreground">
                    Créez d'abord un coffre pour programmer un versement.
                  </p>
                ) : (
                  <div className="card-apple">
                    {goals.map((goal, i) => {
                      const selected = selectedGoalId === goal.id;
                      return (
                        <button
                          key={goal.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() => {
                            haptic('selection');
                            setSelectedGoalId(goal.id);
                          }}
                          className="row-press relative flex w-full items-center gap-3 px-4 py-3 text-left"
                        >
                          <span
                            className={cn(
                              'flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-[9px] transition-colors',
                              selected ? 'bg-primary text-primary-foreground' : 'bg-[var(--fill)] text-muted-foreground'
                            )}
                          >
                            <Target size={16} strokeWidth={2.2} />
                          </span>
                          <span className="flex-1 truncate text-[17px] tracking-[-0.01em]">{goal.name}</span>
                          {selected && <Check size={18} strokeWidth={2.8} className="text-primary" />}
                          {i < goals.length - 1 && (
                            <span
                              aria-hidden
                              className="absolute bottom-0 left-[58px] right-0 h-[0.5px] bg-[var(--separator)]"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <Button type="submit" size="lg" className="w-full" disabled={!canSubmit} loading={isSubmitting}>
              {isSubmitting ? 'Activation…' : 'Activer le programme'}
            </Button>
          </motion.form>
        </>
      )}
    </AnimatePresence>
  );
}