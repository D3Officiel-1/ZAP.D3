'use client';

import React, { use, useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ChevronLeft,
  Calendar as CalendarIcon,
  TrendingUp,
  Target,
  Check,
  Edit2,
  X,
  Sparkles,
  Briefcase,
  Heart,
  Home,
  Plane,
  ChevronRight
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ActionSheet, useScrolled } from '@/components/ios-ui';
import { NavigationDock } from '@/components/NavigationDock';
import { Dialog, DialogContent, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const SF_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const RED = '#FF3B30';

const CATEGORIES = [
  { id: 'Perso', icon: Heart },
  { id: 'Voyage', icon: Plane },
  { id: 'Immo', icon: Home },
  { id: 'Business', icon: Briefcase },
  { id: 'Autre', icon: Sparkles },
];

const CARD = 'rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export default function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useScrolled();

  const [amountDigits, setAmountDigits] = useState('');
  const [isBusy, setIsBusy] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const { goals, transactions, currency, updateAmount, deleteGoal, updateGoal, isLoaded } = useSavingsGoals();

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const goal = useMemo(() => goals.find((g) => g.id === id), [goals, id]);
  const goalTransactions = useMemo(
    () => transactions.filter((t) => t.goalId === id).sort((a, b) => b.timestamp - a.timestamp),
    [transactions, id]
  );

  if (!isLoaded) return null;

  /* ---------- Coffre introuvable ---------- */
  if (!goal) {
    return (
      <div
        className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F2F2F7] px-8 text-center antialiased"
        style={{ fontFamily: SF_FONT }}
      >
        <Target size={44} strokeWidth={1.2} style={{ color: '#C7C7CC' }} />
        <h1 className="mt-4 text-[22px] font-bold tracking-[-0.02em]">Coffre introuvable</h1>
        <p className="mt-1 text-[15px]" style={{ color: SECONDARY }}>
          Ce coffre a peut-être été supprimé.
        </p>
        <button
          onClick={() => router.replace('/projects')}
          className="mt-6 text-[17px] text-primary transition-opacity active:opacity-40"
        >
          Voir mes coffres
        </button>
      </div>
    );
  }

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const isComplete = progress >= 100;
  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);

  const daysLeft = goal.targetDate ? differenceInDays(new Date(goal.targetDate), new Date()) : null;
  const dailyTarget = daysLeft && daysLeft > 0 && remainingAmount > 0 ? Math.ceil(remainingAmount / daysLeft) : null;

  /* ---------- Saisie ---------- */
  const val = Number(amountDigits) || 0;
  const amountDisplay = amountDigits ? fmt(val) : '';
  const depositBlocked = val > 0 && goal.targetAmount > 0 && val > remainingAmount;
  const withdrawBlocked = val > goal.currentAmount;

  let caption = `Disponible ${mask(fmt(goal.currentAmount))} · reste ${mask(fmt(remainingAmount))} ${currency}`;
  let captionIsError = false;
  if (val > 0 && depositBlocked && withdrawBlocked) {
    caption = 'Ce montant dépasse le solde et la cible.';
    captionIsError = true;
  } else if (val > 0 && depositBlocked) {
    caption = `Dépasse la cible · maximum : ${fmt(remainingAmount)} ${currency}`;
    captionIsError = true;
  } else if (val > 0 && withdrawBlocked) {
    caption = `Solde insuffisant · maximum : ${fmt(goal.currentAmount)} ${currency}`;
    captionIsError = true;
  }

  const canDeposit = val > 0 && !depositBlocked && !isBusy;
  const canWithdraw = val > 0 && !withdrawBlocked && !isBusy;

  const handleAction = async (type: 'deposit' | 'withdraw') => {
    if (type === 'deposit' ? !canDeposit : !canWithdraw) return;

    setIsBusy(true);
    try {
      await updateAmount(goal.id, type === 'deposit' ? val : -val);
      setAmountDigits('');
      toast({ title: type === 'deposit' ? 'Versement effectué' : 'Retrait effectué' });
    } catch {
      toast({ variant: 'destructive', title: 'Opération impossible' });
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteGoal(goal.id);
      router.replace('/projects');
    } catch {
      setIsDeleting(false);
      setDeleteOpen(false);
      toast({ variant: 'destructive', title: 'Suppression impossible' });
    }
  };

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-40 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: SF_FONT }}
    >
      {/* ---------- BARRE DE NAVIGATION ---------- */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 pt-safe transition-[background-color,box-shadow] duration-300',
          scrolled
            ? 'bg-[#F2F2F7]/70 shadow-[0_0.5px_0_rgba(0,0,0,0.12)] backdrop-blur-2xl backdrop-saturate-[180%]'
            : 'bg-transparent'
        )}
      >
        <div className="relative mx-auto flex h-11 w-full max-w-[640px] items-center px-3 justify-between">
          <button
            onClick={() => router.back()}
            className="flex items-center py-1 pr-2 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1" />
            Retour
          </button>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <AnimatePresence>
              {scrolled && (
                <motion.h1
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2 }}
                  className="max-w-[180px] truncate text-[17px] font-semibold tracking-[-0.01em]"
                >
                  {goal.name}
                </motion.h1>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={() => setIsEditOpen(true)}
            className="px-2 py-1 text-[17px] font-semibold text-primary transition-opacity active:opacity-40"
          >
            Modifier
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        {/* ---------- HERO ---------- */}
        <section className="flex flex-col items-center pt-4 text-center">
          <p className="text-[13px] font-medium uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>
            {goal.category || 'Coffre'}
          </p>
          <h1 className="mt-1 max-w-full break-words px-2 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">
            {goal.name}
          </h1>

          {/* Anneau Dynamique */}
          <div className="relative mt-7 h-[196px] w-[196px] shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <defs>
                <linearGradient id="goalRing" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor={isComplete ? '#7BE495' : '#5AC8FA'} />
                  <stop offset="100%" stopColor={isComplete ? GREEN : '#168FFF'} />
                </linearGradient>
              </defs>
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke={isComplete ? GREEN : '#168FFF'}
                strokeOpacity="0.14"
                strokeWidth="11"
              />
              <motion.circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="url(#goalRing)"
                strokeWidth="11"
                strokeLinecap="round"
                pathLength={1}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: Math.max(0.001, clampedProgress / 100) }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                {isComplete ? (
                  <motion.div
                    key="complete"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 18 }}
                    className="flex h-12 w-12 items-center justify-center rounded-full text-white"
                    style={{ backgroundColor: GREEN }}
                  >
                    <Check size={28} strokeWidth={3} />
                  </motion.div>
                ) : (
                  <motion.div key="progress" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
                    <span className="text-[46px] font-semibold leading-none tracking-[-0.04em] tabular-nums">
                      {Math.round(progress)}
                      <span className="ml-0.5 text-[20px] font-medium" style={{ color: SECONDARY }}>%</span>
                    </span>
                    <span className="mt-1 text-[13px] font-medium" style={{ color: SECONDARY }}>
                      de l’objectif
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-7">
            <p className="text-[15px] font-medium" style={{ color: SECONDARY }}>Fonds actuels</p>
            <p className="mt-1 flex items-baseline justify-center gap-2">
              <span className="text-[44px] font-semibold leading-none tracking-[-0.035em] tabular-nums">
                {isPrivacyActive ? '••••••' : fmt(goal.currentAmount)}
              </span>
              <span className="text-[18px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
            </p>
            <p className="mt-2 text-[15px]" style={{ color: SECONDARY }}>
              sur {mask(fmt(goal.targetAmount))} {currency}
            </p>
          </div>
        </section>

        {/* ---------- STATS BENTO ---------- */}
        <section className="mt-8 grid grid-cols-2 gap-3">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className={cn(CARD, 'flex min-h-[116px] flex-col justify-between p-4')}
          >
            <div className="flex items-center gap-1.5" style={{ color: SECONDARY }}>
              <TrendingUp size={15} strokeWidth={2.4} />
              <span className="text-[13px] font-medium">Effort estimé</span>
            </div>
            <div>
              <p className="text-[24px] font-semibold leading-none tracking-tight tabular-nums">
                {dailyTarget ? mask(fmt(dailyTarget)) : '—'}
              </p>
              <p className="mt-1 text-[13px]" style={{ color: SECONDARY }}>
                {dailyTarget ? `${currency} par jour` : isComplete ? 'Objectif atteint' : 'Pas d’échéance'}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={cn(CARD, 'flex min-h-[116px] flex-col justify-between p-4')}
          >
            <div className="flex items-center gap-1.5" style={{ color: SECONDARY }}>
              <CalendarIcon size={15} strokeWidth={2.4} />
              <span className="text-[13px] font-medium">Échéance</span>
            </div>
            <div>
              <p
                className="text-[24px] font-semibold leading-none tracking-tight tabular-nums"
                style={{ color: daysLeft !== null && daysLeft < 0 ? RED : undefined }}
              >
                {daysLeft === null ? '∞' : daysLeft < 0 ? 'Échue' : daysLeft === 0 ? 'Aujourd’hui' : daysLeft}
              </p>
              <p className="mt-1 text-[13px]" style={{ color: SECONDARY }}>
                {daysLeft === null
                  ? 'Sans limite'
                  : daysLeft > 0
                  ? `jour${daysLeft > 1 ? 's' : ''} · ${format(new Date(goal.targetDate!), 'd MMM', { locale: fr })}`
                  : format(new Date(goal.targetDate!), 'd MMM yyyy', { locale: fr })}
              </p>
            </div>
          </motion.div>
        </section>

        {/* ---------- CENTRE D'ACTION ---------- */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className={cn(CARD, 'mt-3 p-6')}
        >
          <p className="text-center text-[13px] font-medium" style={{ color: SECONDARY }}>
            Saisir un montant
          </p>

          <div className="mt-3 flex items-baseline justify-center gap-2">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="0"
              aria-label="Montant"
              value={amountDisplay}
              onChange={(e) => setAmountDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
              style={{ width: `${Math.max(amountDisplay.length, 1)}ch`, maxWidth: '70vw' }}
              className="bg-transparent text-center text-[52px] font-light leading-none tracking-[-0.04em] tabular-nums outline-none placeholder:text-[#D1D1D6]"
            />
            <span className="text-[22px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
          </div>

          <div className="mt-4 min-h-[18px]">
            <p
              className="text-center text-[13px] font-medium leading-snug transition-colors duration-200"
              style={{ color: captionIsError ? RED : SECONDARY }}
            >
              {caption}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              onClick={() => handleAction('deposit')}
              disabled={!canDeposit}
              className={cn(
                'flex h-[54px] items-center justify-center gap-2 rounded-full text-[17px] font-bold tracking-[-0.01em] transition-all duration-300',
                canDeposit
                  ? 'bg-primary text-white shadow-[0_12px_28px_-8px_rgba(22,143,255,0.7),inset_0_1px_0_rgba(255,255,255,0.3)] active:scale-[0.98]'
                  : 'bg-black/[0.06] text-black/25'
              )}
            >
              <ArrowUpRight size={20} strokeWidth={2.5} />
              Verser
            </button>
            <button
              onClick={() => handleAction('withdraw')}
              disabled={!canWithdraw}
              className={cn(
                'flex h-[54px] items-center justify-center gap-2 rounded-full text-[17px] font-bold tracking-[-0.01em] transition-all duration-300',
                canWithdraw ? 'bg-black/[0.08] text-[#1C1C1E] active:scale-[0.98]' : 'bg-black/[0.04] text-black/25'
              )}
            >
              <ArrowDownRight size={20} strokeWidth={2.5} />
              Retirer
            </button>
          </div>
        </motion.section>

        {/* ---------- HISTORIQUE ---------- */}
        <section className="mt-10">
          <div className="flex items-baseline justify-between px-1 pb-3">
            <h2 className="text-[22px] font-bold tracking-[-0.02em]">Activité</h2>
            <span className="text-[15px] font-medium" style={{ color: SECONDARY }}>
              {goalTransactions.length} mouvements
            </span>
          </div>

          <div className={cn(CARD, 'overflow-hidden')}>
            {goalTransactions.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-14 text-center">
                <Target size={32} strokeWidth={1.2} style={{ color: '#C7C7CC' }} />
                <p className="text-[15px] font-medium" style={{ color: SECONDARY }}>Aucun mouvement pour ce coffre</p>
              </div>
            ) : (
              goalTransactions.map((t, idx, arr) => {
                const isPositive = t.amount > 0;
                const isTransfer = t.type === 'transfer';
                const isLast = idx === arr.length - 1;

                return (
                  <div key={t.id} className="relative flex items-center gap-3 py-3 pl-4 pr-3">
                    <div
                      className={cn(
                        'flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-[10px] text-white',
                        isTransfer && 'bg-primary'
                      )}
                      style={isTransfer ? undefined : { backgroundColor: isPositive ? GREEN : RED }}
                    >
                      {isTransfer ? (
                        <ArrowLeftRight size={17} strokeWidth={2.5} />
                      ) : isPositive ? (
                        <ArrowUpRight size={18} strokeWidth={2.5} />
                      ) : (
                        <ArrowDownRight size={18} strokeWidth={2.5} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-semibold leading-tight tracking-[-0.01em]">
                        {isTransfer
                          ? isPositive
                            ? `Reçu de ${t.otherGoalName}`
                            : `Envoyé vers ${t.otherGoalName}`
                          : isPositive
                          ? 'Versement'
                          : 'Retrait'}
                      </p>
                      <p className="text-[13px] font-medium" style={{ color: SECONDARY }}>
                        {format(t.timestamp, "d MMM 'à' HH:mm", { locale: fr })}
                      </p>
                    </div>

                    <p
                      className="shrink-0 text-[16px] font-bold tabular-nums tracking-[-0.01em]"
                      style={{ color: !isTransfer && isPositive ? GREEN : '#1C1C1E' }}
                    >
                      {mask(`${isTransfer ? '' : isPositive ? '+' : '−'}${fmt(Math.abs(t.amount))}`)}
                    </p>

                    {!isLast && <span className="absolute bottom-0 left-[64px] right-0 h-[0.5px] bg-black/[0.08]" />}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ---------- DANGER ZONE ---------- */}
        <section className="mt-12">
          <div className={cn(CARD, 'overflow-hidden border border-red-500/10')}>
            <button
              onClick={() => setDeleteOpen(true)}
              className="flex w-full items-center justify-center py-4 text-[17px] font-bold transition-colors duration-150 active:bg-red-500/[0.04]"
              style={{ color: RED }}
            >
              Supprimer le coffre
            </button>
          </div>
          <p className="px-5 pt-2 text-[13px] leading-snug" style={{ color: SECONDARY }}>
            Cette action supprimera définitivement le coffre et tout son historique.
          </p>
        </section>
      </main>

      <ActionSheet
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        message={`Supprimer définitivement le coffre « ${goal.name} » ?`}
        confirmLabel="Supprimer le coffre"
        busyLabel="Suppression…"
        busy={isDeleting}
        onConfirm={handleDelete}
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

function EditGoalDialog({ goal, isOpen, onClose, onUpdate, currency }: { 
  goal: any, 
  isOpen: boolean, 
  onClose: () => void, 
  onUpdate: any,
  currency: string
}) {
  const [name, setName] = useState(goal.name);
  const [target, setTarget] = useState(String(Math.round(goal.targetAmount)));
  const [category, setCategory] = useState(goal.category);
  const [date, setDate] = useState(goal.targetDate ? format(new Date(goal.targetDate), 'yyyy-MM-dd') : '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setName(goal.name);
    setTarget(String(Math.round(goal.targetAmount)));
    setCategory(goal.category);
    setDate(goal.targetDate ? format(new Date(goal.targetDate), 'yyyy-MM-dd') : '');
  }, [goal, isOpen]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !target || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onUpdate(goal.id, {
        name: name.trim(),
        targetAmount: Number(target),
        category,
        targetDate: date ? new Date(`${date}T23:59:59`).getTime() : null
      });
      onClose();
    } catch {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="p-0 border-none bg-white max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden z-[200]">
        <form onSubmit={handleUpdate} className="flex-1 flex flex-col pt-[calc(env(safe-area-inset-top)+1rem)] px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          <div className="flex justify-between items-center mb-6">
            <div className="space-y-0.5">
              <h2 className="text-2xl font-[1000] tracking-tighter text-neutral-900">Modifier le Coffre</h2>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300">Ajustement des paramètres</p>
            </div>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 bg-neutral-50 active:scale-90">
                <X size={16} className="text-neutral-400" />
              </Button>
            </DialogClose>
          </div>

          <div className="space-y-6 flex-1 overflow-y-auto hide-scrollbar">
            <div className="space-y-3">
              <label className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Catégorie</label>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-2 -mx-1 px-1 hide-scrollbar">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button 
                      key={cat.id} 
                      type="button" 
                      onClick={() => setCategory(cat.id)} 
                      className={cn(
                        "flex flex-col items-center gap-1.5 shrink-0 p-2.5 rounded-[20px] transition-all min-w-[70px]",
                        isActive ? "bg-primary text-white shadow-xl shadow-primary/10" : "bg-neutral-50 text-neutral-400"
                      )}
                    >
                      <Icon size={20} />
                      <span className={cn(
                        "text-[8px] font-black uppercase tracking-widest",
                        isActive ? "text-white" : "text-neutral-300"
                      )}>{cat.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Nom du projet</label>
              <Input 
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="h-14 text-lg font-bold bg-neutral-50 border-none rounded-[20px] px-5 focus:bg-neutral-100 transition-all placeholder:text-neutral-200"
              />
            </div>

            <div className="grid grid-cols-1 gap-5">
              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Montant Cible ({currency})</label>
                <div className="relative">
                  <Input 
                    type="text"
                    inputMode="numeric"
                    value={target}
                    onChange={e => setTarget(e.target.value.replace(/\D/g, ''))}
                    required
                    className="h-14 text-3xl font-[1000] tracking-tighter bg-neutral-50 border-none rounded-[20px] px-5 tabular-nums placeholder:text-neutral-200"
                  />
                  <div className="absolute right-5 top-1/2 -translate-y-1/2 text-xs font-black text-neutral-300 uppercase">{currency}</div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Nouvelle échéance</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300 pointer-events-none" />
                  <Input 
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="h-14 pl-12 bg-neutral-50 border-none rounded-[20px] pr-5 font-bold text-neutral-900"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full h-14 rounded-[24px] text-[11px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-primary/20 bg-primary text-white active:scale-95 transition-transform"
            >
              {isSubmitting ? 'Enregistrement...' : 'Mettre à jour'} <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
