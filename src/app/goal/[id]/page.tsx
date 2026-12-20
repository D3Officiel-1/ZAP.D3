'use client';

import React, { use, useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Copy,
  Pencil,
  TrendingUp,
  Target,
  Check,
  Star,
  Lock,
  Zap,
  PieChart,
  Calendar as CalendarIcon,
  Archive,
  Trash2,
  EyeOff,
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { format, differenceInDays, isBefore } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  IOS_FONT,
  GREEN,
  haptic,
  ActionSheet,
  EmptyState,
  Group,
  NavBar,
  SettingsRow,
  useScrolled,
} from '@/components/ios-ui';
import { NavigationDock } from '@/components/NavigationDock';
import { EditGoalDialog } from '@/components/EditGoalDialog';
import { Button } from '@/components/ui/button';

/* =========================================================
   DÉTAIL D'UN COFFRE — iOS 27
   ========================================================= */

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

const QUICK_AMOUNTS = [1000, 5000, 10000] as const;

export default function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useScrolled();

  const [amountDigits, setAmountDigits] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [isActionBusy, setIsActionBusy] = useState(false);
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const {
    goals,
    transactions,
    currency,
    updateAmount,
    deleteGoal,
    updateGoal,
    duplicateGoal,
    isLoaded,
  } = useSavingsGoals();

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const goal = useMemo(() => goals.find((g) => g.id === id), [goals, id]);

  /** Mouvements du coffre, y compris les transferts sortants. */
  const goalTransactions = useMemo(() => {
    if (!goal) return [];
    return transactions
      .filter((t) => t.goalId === id || (t.type === 'transfer' && t.otherGoalName === goal.name))
      .map((t) => {
        const outgoing = t.goalId !== id;
        const signed = outgoing ? -t.amount : t.amount;
        const label =
          t.type === 'transfer'
            ? outgoing
              ? `Transfert vers ${t.goalName}`
              : `Transfert depuis ${t.otherGoalName ?? 'un coffre'}`
            : t.type === 'auto'
            ? 'Versement automatique'
            : signed > 0
            ? 'Versement'
            : 'Retrait';
        return { ...t, signed, label };
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [transactions, id, goal]);

  const daysLeft = useMemo(() => {
    if (!goal?.targetDate) return null;
    return differenceInDays(new Date(goal.targetDate), new Date());
  }, [goal?.targetDate]);

  const remainingAmount = useMemo(() => {
    if (!goal) return 0;
    return Math.max(0, goal.targetAmount - goal.currentAmount);
  }, [goal]);

  const effort = useMemo(() => {
    if (daysLeft === null || daysLeft < 0 || remainingAmount <= 0) return null;
    const d = Math.max(1, daysLeft);
    return {
      daily: Math.ceil(remainingAmount / d),
      weekly: Math.ceil((remainingAmount / d) * 7),
      monthly: Math.ceil((remainingAmount / d) * 30),
    };
  }, [daysLeft, remainingAmount]);

  if (!isLoaded) return null;

  if (!goal) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-background px-4" style={{ fontFamily: IOS_FONT }}>
        <EmptyState
          icon={Target}
          title="Coffre introuvable"
          description="Ce coffre a peut-être été supprimé ou archivé."
          action={
            <Button variant="tinted" size="sm" onClick={() => router.replace('/projects')}>
              Voir mes coffres
            </Button>
          }
        />
      </div>
    );
  }

  const hideAmounts = isPrivacyActive || goal.isPrivate;
  const mask = (v: string) => (hideAmounts ? '••••' : v);
  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const isComplete = progress >= 100;
  const unlockDate = goal.unlockDate ? new Date(goal.unlockDate) : null;
  const isLocked = unlockDate ? isBefore(new Date(), unlockDate) : false;
  const ringColor = goal.color || '#168FFF';

  const val = Number(amountDigits) || 0;
  const amountDisplay = amountDigits ? fmt(val) : '';

  const minDepositError = Boolean(goal.minDeposit && val > 0 && val < goal.minDeposit);
  const overTarget = val > 0 && goal.targetAmount > 0 && val > remainingAmount;
  const depositBlocked = overTarget || minDepositError;
  const withdrawBlocked = val > goal.currentAmount || isLocked;

  const depositMessage = minDepositError
    ? `Dépôt minimum : ${fmt(goal.minDeposit as number)} ${currency}`
    : overTarget
    ? `Versement maximum : ${fmt(remainingAmount)} ${currency}`
    : null;
  const withdrawMessage = isLocked
    ? `Verrouillé jusqu'au ${format(unlockDate as Date, 'd MMMM yyyy', { locale: fr })}`
    : val > goal.currentAmount
    ? 'Solde insuffisant pour ce retrait'
    : null;

  const addQuick = (n: number) => {
    haptic('selection');
    setAmountDigits(String(Math.min(9_999_999_999, val + n)));
  };

  const handleAction = async (type: 'deposit' | 'withdraw') => {
    if (type === 'deposit' ? depositBlocked : withdrawBlocked) return;
    setIsBusy(true);
    try {
      await updateAmount(goal.id, type === 'deposit' ? val : -val);
      haptic('success');
      setAmountDigits('');
      toast({ title: type === 'deposit' ? 'Versement effectué' : 'Retrait effectué' });
    } catch (e: any) {
      haptic('error');
      toast({ variant: 'destructive', title: e.message || 'Opération impossible' });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDuplicate = async () => {
    setIsActionBusy(true);
    try {
      await duplicateGoal(goal.id);
      toast({ title: 'Coffre dupliqué' });
      router.push('/projects');
    } catch {
      toast({ variant: 'destructive', title: 'Duplication impossible' });
    } finally {
      setIsActionBusy(false);
    }
  };

  const handleDelete = async () => {
    setIsActionBusy(true);
    try {
      await deleteGoal(goal.id);
      router.replace('/projects');
    } catch {
      setIsActionBusy(false);
      setDeleteOpen(false);
      toast({ variant: 'destructive', title: 'Suppression impossible' });
    }
  };

  const handleArchive = async () => {
    setIsActionBusy(true);
    try {
      await updateGoal(goal.id, { isArchived: true });
      router.replace('/projects');
    } catch {
      setIsActionBusy(false);
      setArchiveOpen(false);
      toast({ variant: 'destructive', title: 'Archivage impossible' });
    }
  };

  const badges = [
    goal.isPriority && { label: 'Priorité', icon: Star, color: '#FF9500' },
    isLocked && { label: 'Verrouillé', icon: Lock, color: '#FF3B30' },
    goal.isPrivate && { label: 'Privé', icon: EyeOff, color: '#8E8E93' },
  ].filter(Boolean) as { label: string; icon: React.ComponentType<{ size?: number }>; color: string }[];

  return (
    <div
      className="pb-tabbar relative min-h-[100dvh] w-full bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar
        title={goal.name}
        backLabel="Retour"
        onBack={() => router.back()}
        scrolled={scrolled}
        rightItem={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                haptic('light');
                handleDuplicate();
              }}
              disabled={isActionBusy}
              aria-label="Dupliquer le coffre"
              className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary disabled:opacity-40"
            >
              <Copy size={16} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={() => {
                haptic('light');
                setIsEditOpen(true);
              }}
              aria-label="Modifier le coffre"
              className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary"
            >
              <Pencil size={16} strokeWidth={2} />
            </button>
          </div>
        }
      />

      <main className="stagger mx-auto w-full max-w-[640px] space-y-6 px-4 pt-[calc(env(safe-area-inset-top,0px)+64px)]">
        {/* ---------- COUVERTURE ---------- */}
        {goal.image && (
          <div className="card-apple h-36 w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={goal.image} alt="" className="h-full w-full object-cover" />
          </div>
        )}

        {/* ---------- EN-TÊTE ---------- */}
        <section className="flex flex-col items-center text-center">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <span className="rounded-full bg-[var(--fill)] px-2.5 py-1 text-[12px] font-medium text-muted-foreground">
              {goal.category}
            </span>
            {badges.map(({ label, icon: Icon, color }) => (
              <span
                key={label}
                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium"
                style={{ backgroundColor: `${color}1F`, color }}
              >
                <Icon size={11} />
                {label}
              </span>
            ))}
          </div>

          <h1 className="mt-3 max-w-full break-words px-2 text-[30px] font-bold leading-[1.12] tracking-[-0.022em]">
            {goal.name}
          </h1>

          {/* Anneau de progression */}
          <div className="relative mt-7 h-[190px] w-[190px]">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" aria-hidden>
              <circle cx="50" cy="50" r="42" fill="none" stroke={ringColor} strokeOpacity="0.14" strokeWidth="9" />
              <motion.circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke={ringColor}
                strokeWidth="9"
                strokeLinecap="round"
                pathLength={1}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: Math.min(1, progress / 100) }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              {isComplete ? (
                <span
                  className="flex h-14 w-14 items-center justify-center rounded-full text-white"
                  style={{ backgroundColor: GREEN }}
                >
                  <Check size={30} strokeWidth={3.2} />
                </span>
              ) : (
                <span className="text-[44px] font-bold tabular-nums tracking-[-0.03em]">
                  {Math.round(progress)}
                  <span className="text-[20px] font-semibold text-muted-foreground">%</span>
                </span>
              )}
            </div>
          </div>

          <div className="mt-6">
            <p className="flex items-baseline justify-center gap-1.5">
              <span className="text-[40px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                {mask(fmt(goal.currentAmount))}
              </span>
              <span className="text-[17px] font-semibold text-muted-foreground">{currency}</span>
            </p>
            <p className="mt-1.5 text-[15px] text-muted-foreground">
              sur {mask(fmt(goal.targetAmount))} {currency}
            </p>
          </div>

          {(goal.targetDate || unlockDate) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
              {goal.targetDate && (
                <span className="flex items-center gap-1.5">
                  <CalendarIcon size={13} />
                  {daysLeft !== null && daysLeft < 0
                    ? 'Échéance dépassée'
                    : `${Math.max(0, daysLeft ?? 0)} j restants`}
                  {' · '}
                  {format(new Date(goal.targetDate), 'd MMM yyyy', { locale: fr })}
                </span>
              )}
              {unlockDate && (
                <span className="flex items-center gap-1.5">
                  <Lock size={13} />
                  {isLocked ? 'Déblocage' : 'Débloqué'} le {format(unlockDate, 'd MMM yyyy', { locale: fr })}
                </span>
              )}
            </div>
          )}
        </section>

        {/* ---------- EFFORT NÉCESSAIRE ---------- */}
        {effort && (
          <section className="card-apple grid grid-cols-3 py-4">
            {[
              { label: 'Par jour', value: effort.daily, icon: Zap, color: '#FF9500' },
              { label: 'Par semaine', value: effort.weekly, icon: TrendingUp, color: '#168FFF' },
              { label: 'Par mois', value: effort.monthly, icon: PieChart, color: '#34C759' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex flex-col items-center gap-1">
                <Icon size={18} strokeWidth={2.2} style={{ color }} />
                <p className="text-[17px] font-semibold tabular-nums tracking-[-0.01em]">
                  {mask(fmt(value))}
                </p>
                <p className="text-[12px] text-muted-foreground">{label}</p>
              </div>
            ))}
          </section>
        )}

        {/* ---------- SAISIE ---------- */}
        <section className="card-apple space-y-5 p-6">
          <div className="flex items-baseline justify-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              aria-label={`Montant en ${currency}`}
              value={amountDisplay}
              onChange={(e) => setAmountDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
              style={{ width: `${Math.max(amountDisplay.length, 1)}ch`, maxWidth: '65vw' }}
              className="bg-transparent text-center text-[52px] font-light leading-none tracking-[-0.03em] tabular-nums caret-primary outline-none placeholder:text-muted-foreground/30"
            />
            <span className="text-[22px] font-semibold text-muted-foreground">{currency}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {QUICK_AMOUNTS.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => addQuick(n)}
                className="press h-8 rounded-full bg-[var(--fill)] px-3.5 text-[14px] font-medium tabular-nums"
              >
                +{fmt(n)}
              </button>
            ))}
            {remainingAmount > 0 && goal.targetAmount > 0 && (
              <button
                type="button"
                onClick={() => {
                  haptic('selection');
                  setAmountDigits(String(Math.ceil(remainingAmount)));
                }}
                className="press h-8 rounded-full bg-primary/[0.12] px-3.5 text-[14px] font-medium text-primary"
              >
                Solder
              </button>
            )}
          </div>

          <div className="min-h-[18px] space-y-0.5 text-center text-[13px]">
            {val > 0 ? (
              <>
                {depositMessage && <p className="text-destructive">{depositMessage}</p>}
                {withdrawMessage && <p className="text-muted-foreground">{withdrawMessage}</p>}
              </>
            ) : (
              <p className="text-muted-foreground">
                Disponible : {mask(fmt(goal.currentAmount))} {currency}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Button
              size="lg"
              onClick={() => handleAction('deposit')}
              disabled={isBusy || val <= 0 || depositBlocked}
              hapticIntensity="medium"
            >
              <ArrowUpRight strokeWidth={2.4} /> Verser
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => handleAction('withdraw')}
              disabled={isBusy || val <= 0 || withdrawBlocked}
            >
              {isLocked ? <Lock strokeWidth={2.2} /> : <ArrowDownRight strokeWidth={2.4} />} Retirer
            </Button>
          </div>
        </section>

        {/* ---------- ACTIVITÉ ---------- */}
        <section className="space-y-2">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-[22px] font-bold tracking-[-0.018em]">Activité</h2>
            <span className="text-[13px] text-muted-foreground">
              {goalTransactions.length} mouvement{goalTransactions.length > 1 ? 's' : ''}
            </span>
          </div>

          <div className="card-apple">
            {goalTransactions.length === 0 ? (
              <EmptyState
                icon={ArrowLeftRight}
                title="Aucun mouvement"
                description="Les versements et retraits de ce coffre apparaîtront ici."
              />
            ) : (
              goalTransactions.map((t, i, arr) => {
                const pos = t.signed > 0;
                const isTransfer = t.type === 'transfer';

                return (
                  <div key={`${t.id}-${i}`} className="relative flex items-center gap-3 px-4 py-3">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white',
                        isTransfer ? 'bg-primary' : pos ? 'bg-[#34C759]' : 'bg-destructive'
                      )}
                    >
                      {isTransfer ? (
                        <ArrowLeftRight size={16} strokeWidth={2.2} />
                      ) : pos ? (
                        <ArrowUpRight size={16} strokeWidth={2.2} />
                      ) : (
                        <ArrowDownRight size={16} strokeWidth={2.2} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[17px] leading-tight tracking-[-0.01em]">{t.label}</p>
                      <p className="mt-0.5 text-[13px] text-muted-foreground">
                        {format(t.timestamp, 'd MMM, HH:mm', { locale: fr })}
                      </p>
                    </div>

                    <p
                      className={cn(
                        'text-[17px] font-semibold tabular-nums tracking-[-0.01em]',
                        pos && !isTransfer ? 'text-[#34C759]' : 'text-foreground'
                      )}
                    >
                      {mask(`${pos ? '+' : ''}${fmt(t.signed)}`)}
                    </p>

                    {i < arr.length - 1 && (
                      <span
                        aria-hidden
                        className="absolute bottom-0 left-[60px] right-0 h-[0.5px] bg-[var(--separator)]"
                      />
                    )}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ---------- GESTION ---------- */}
        <Group footer="Un coffre archivé reste consultable et peut être restauré. La suppression est définitive.">
          <SettingsRow
            icon={Archive}
            iconBg="#8E8E93"
            label="Archiver le coffre"
            onClick={() => setArchiveOpen(true)}
          />
          <SettingsRow
            icon={Trash2}
            label="Supprimer définitivement"
            destructive
            onClick={() => setDeleteOpen(true)}
            isLast
          />
        </Group>
      </main>

      <ActionSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        message={`Supprimer le coffre « ${goal.name} » ? Cette action est irréversible.`}
        confirmLabel="Supprimer"
        busy={isActionBusy}
        onConfirm={handleDelete}
      />
      <ActionSheet
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        message="Archiver ce coffre ? Il quittera votre liste active."
        confirmLabel="Archiver"
        destructive={false}
        busy={isActionBusy}
        onConfirm={handleArchive}
      />

      <EditGoalDialog
        goal={goal}
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        onUpdate={updateGoal}
        currency={currency}
      />
      <NavigationDock />
    </div>
  );
}