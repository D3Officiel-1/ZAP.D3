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
  Archive,
  Star,
  Shield,
  MoreVertical,
  Lock,
  Unlock
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { format, differenceInDays, isBefore } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { ActionSheet, useScrolled } from '@/components/ios-ui';
import { NavigationDock } from '@/components/NavigationDock';
import { EditGoalDialog } from '@/components/EditGoalDialog';
import { Button } from '@/components/ui/button';

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const RED = '#FF3B30';

const CARD = 'rounded-[28px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.05)]';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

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

  if (!goal) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F2F2F7] px-8 text-center antialiased" style={{ fontFamily: SF_FONT }}>
        <Target size={44} strokeWidth={1.2} style={{ color: '#C7C7CC' }} />
        <h1 className="mt-4 text-[22px] font-bold tracking-[-0.02em]">Coffre introuvable</h1>
        <p className="mt-1 text-[15px]" style={{ color: SECONDARY }}>Ce coffre a peut-être été supprimé ou archivé.</p>
        <button onClick={() => router.replace('/projects')} className="mt-6 text-[17px] text-primary transition-opacity active:opacity-40">Voir mes coffres</button>
      </div>
    );
  }

  const mask = (v: string) => (isPrivacyActive || goal.isPrivate ? '••••' : v);
  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const isComplete = progress >= 100;
  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);

  // Sécurité: coffre verrouillé
  const isLocked = goal.unlockDate ? isBefore(new Date(), new Date(goal.unlockDate)) : false;

  const daysLeft = goal.targetDate ? differenceInDays(new Date(goal.targetDate), new Date()) : null;
  const dailyTarget = daysLeft && daysLeft > 0 && remainingAmount > 0 ? Math.ceil(remainingAmount / daysLeft) : null;

  const val = Number(amountDigits) || 0;
  const amountDisplay = amountDigits ? fmt(val) : '';
  
  const minDepositError = goal.minDeposit && val > 0 && val < goal.minDeposit;
  const depositBlocked = (val > 0 && goal.targetAmount > 0 && val > remainingAmount) || minDepositError;
  const withdrawBlocked = val > goal.currentAmount || isLocked;

  let caption = isLocked 
    ? `Verrouillé jusqu'au ${format(new Date(goal.unlockDate!), 'd MMMM yyyy', { locale: fr })}`
    : `Disponible ${mask(fmt(goal.currentAmount))} · reste ${mask(fmt(remainingAmount))} ${currency}`;
  
  let captionIsError = false;
  if (val > 0 && minDepositError) {
    caption = `Le versement minimum est de ${fmt(goal.minDeposit || 0)} ${currency}`;
    captionIsError = true;
  } else if (val > 0 && depositBlocked && withdrawBlocked) {
    caption = isLocked ? "Coffre verrouillé pour les retraits." : 'Ce montant dépasse le solde et la cible.';
    captionIsError = true;
  } else if (val > 0 && depositBlocked) {
    caption = `Dépasse la cible · maximum : ${fmt(remainingAmount)} ${currency}`;
    captionIsError = true;
  } else if (val > 0 && withdrawBlocked) {
    caption = isLocked ? "Coffre verrouillé temporairement." : `Solde insuffisant · maximum : ${fmt(goal.currentAmount)} ${currency}`;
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
    } catch (e: any) {
      toast({ variant: 'destructive', title: e.message || 'Opération impossible' });
    } finally {
      setIsBusy(false);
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
      toast({ title: "Coffre archivé" });
      router.replace('/projects');
    } catch {
      setIsActionBusy(false);
      setArchiveOpen(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-40 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: SF_FONT }}>
      {/* ---------- HEADER ---------- */}
      <header className={cn(
          'fixed inset-x-0 top-0 z-40 pt-safe transition-all duration-300',
          scrolled ? 'bg-white/80 shadow-[0_0.5px_0_rgba(0,0,0,0.1)] backdrop-blur-2xl' : 'bg-transparent'
        )}>
        <div className="relative mx-auto flex h-11 w-full max-w-[640px] items-center px-3 justify-between">
          <button onClick={() => router.back()} className="flex items-center py-1 pr-2 text-[17px] text-primary active:opacity-40 transition-opacity">
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1" />
            Retour
          </button>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <AnimatePresence>
              {scrolled && (
                <motion.h1 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} className="max-w-[180px] truncate text-[17px] font-semibold tracking-[-0.01em]">
                  {goal.name}
                </motion.h1>
              )}
            </AnimatePresence>
          </div>
          <button onClick={() => setIsEditOpen(true)} className="px-2 py-1 text-[17px] font-semibold text-primary active:opacity-40">Modifier</button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        
        {/* ---------- HERO SECTION ---------- */}
        <section className="relative mt-4 flex flex-col items-center text-center">
          {goal.image && (
             <div className="absolute inset-x-0 -top-4 -z-10 h-64 overflow-hidden rounded-[40px] opacity-20 blur-2xl">
                <img src={goal.image} alt="" className="w-full h-full object-cover" />
             </div>
          )}

          <div className="flex items-center gap-2 mb-2">
            {goal.isPriority && (
              <span className="flex items-center gap-1 bg-amber-100 text-amber-600 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                <Star size={10} fill="currentColor" /> Priorité
              </span>
            )}
            {goal.isPrivate && (
              <span className="flex items-center gap-1 bg-indigo-100 text-indigo-600 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                <Shield size={10} /> Privé
              </span>
            )}
            {isLocked && (
              <span className="flex items-center gap-1 bg-amber-100 text-amber-600 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider">
                <Lock size={10} /> Verrouillé
              </span>
            )}
            <span className="text-[11px] font-black uppercase tracking-[0.1em] text-neutral-400">
               {goal.category}
            </span>
          </div>

          <h1 className="mt-1 max-w-full break-words px-2 text-[36px] font-[1000] leading-[1.1] tracking-[-0.035em]">
            {goal.name}
          </h1>

          {/* Anneau Dynamique */}
          <div className="relative mt-8 h-[200px] w-[200px] shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke={goal.color || '#007AFF'} strokeOpacity="0.1" strokeWidth="11" />
              <motion.circle
                cx="50" cy="50" r="42" fill="none"
                stroke={goal.color || '#007AFF'}
                strokeWidth="11" strokeLinecap="round"
                pathLength={1} initial={{ pathLength: 0 }}
                animate={{ pathLength: Math.max(0.001, clampedProgress / 100) }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                {isComplete ? (
                  <motion.div key="complete" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex h-14 w-14 items-center justify-center rounded-full text-white" style={{ backgroundColor: GREEN }}>
                    <Check size={32} strokeWidth={4} />
                  </motion.div>
                ) : (
                  <motion.div key="progress" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center">
                    <span className="text-[48px] font-black leading-none tracking-[-0.04em] tabular-nums">
                      {Math.round(progress)}
                      <span className="ml-0.5 text-[20px] font-bold text-neutral-400">%</span>
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="mt-8 space-y-1">
            <p className="flex items-baseline justify-center gap-2">
              <span className="text-[48px] font-[1000] leading-none tracking-[-0.04em] tabular-nums">
                {mask(fmt(goal.currentAmount))}
              </span>
              <span className="text-[20px] font-bold text-neutral-400 uppercase">{currency}</span>
            </p>
            <p className="text-[15px] font-medium text-neutral-400">
              sur {mask(fmt(goal.targetAmount))} {currency}
            </p>
          </div>
        </section>

        {/* ---------- STATS GRID ---------- */}
        <section className="mt-10 grid grid-cols-2 gap-3">
          <div className={cn(CARD, 'flex flex-col justify-between p-5 min-h-[120px]')}>
            <div className="flex items-center gap-2 text-neutral-400">
              <TrendingUp size={16} strokeWidth={2.5} />
              <span className="text-[11px] font-black uppercase tracking-widest">Effort</span>
            </div>
            <div>
              <p className="text-[26px] font-black tabular-nums tracking-tighter">
                {dailyTarget ? mask(fmt(dailyTarget)) : '—'}
              </p>
              <p className="text-[10px] font-bold uppercase text-neutral-400 mt-1">
                {currency} / jour
              </p>
            </div>
          </div>

          <div className={cn(CARD, 'flex flex-col justify-between p-5 min-h-[120px]')}>
            <div className="flex items-center gap-2 text-neutral-400">
              <CalendarIcon size={16} strokeWidth={2.5} />
              <span className="text-[11px] font-black uppercase tracking-widest">Horizon</span>
            </div>
            <div>
              <p className="text-[22px] font-black leading-tight tracking-tight tabular-nums">
                {daysLeft === null ? '∞' : daysLeft < 0 ? 'Échu' : daysLeft === 0 ? 'Fin' : `${daysLeft} j`}
              </p>
              <p className="text-[10px] font-bold uppercase text-neutral-400 mt-1">
                {goal.targetDate ? format(new Date(goal.targetDate), 'd MMM yyyy', { locale: fr }) : 'Aucune limite'}
              </p>
            </div>
          </div>
        </section>

        {/* ---------- ACTION PAD ---------- */}
        <section className={cn(CARD, 'mt-3 p-7 space-y-6')}>
          <div className="flex items-baseline justify-center gap-2">
            <input
              type="text" inputMode="numeric" pattern="[0-9]*" placeholder="0"
              value={amountDisplay} onChange={(e) => setAmountDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
              style={{ width: `${Math.max(amountDisplay.length, 1)}ch`, maxWidth: '70vw' }}
              className="bg-transparent text-center text-[56px] font-light leading-none tracking-[-0.04em] tabular-nums outline-none placeholder:text-neutral-200"
            />
            <span className="text-[24px] font-bold text-neutral-300 uppercase">{currency}</span>
          </div>

          <p className={cn("text-center text-[13px] font-bold px-4", captionIsError ? "text-rose-500" : "text-neutral-400")}>
            {caption}
          </p>

          <div className="grid grid-cols-2 gap-4">
            <Button onClick={() => handleAction('deposit')} disabled={!canDeposit} className="h-16 rounded-[24px] bg-primary shadow-xl shadow-primary/20">
              <ArrowUpRight size={22} strokeWidth={3} /> Verser
            </Button>
            <Button variant="secondary" onClick={() => handleAction('withdraw')} disabled={!canWithdraw} className="h-16 rounded-[24px]">
              {isLocked ? <Lock size={20} className="mr-1" /> : <ArrowDownRight size={22} strokeWidth={3} />} Retirer
            </Button>
          </div>
        </section>

        {/* ---------- ACTIVITÉ ---------- */}
        <section className="mt-12 space-y-4">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-2xl font-black uppercase tracking-tight text-neutral-900">Activité du Coffre</h2>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{goalTransactions.length} mouvements</span>
          </div>

          <div className={cn(CARD, 'overflow-hidden divide-y divide-neutral-50')}>
            {goalTransactions.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <Target size={32} className="mx-auto text-neutral-200" />
                <p className="text-xs font-bold text-neutral-300 uppercase tracking-widest">Aucun mouvement</p>
              </div>
            ) : (
              goalTransactions.map((t) => {
                const isPos = t.amount > 0;
                return (
                  <div key={t.id} className="flex items-center gap-4 p-4">
                    <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0", t.type === 'transfer' ? "bg-primary" : isPos ? "bg-emerald-500" : "bg-rose-500")}>
                      {t.type === 'transfer' ? <ArrowLeftRight size={18} /> : isPos ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[15px] font-bold truncate">
                        {t.type === 'transfer' ? (isPos ? `Reçu de ${t.otherGoalName}` : `Vers ${t.otherGoalName}`) : (isPos ? 'Versement' : 'Retrait')}
                      </p>
                      <p className="text-[10px] font-black text-neutral-300 uppercase mt-0.5">{format(t.timestamp, "d MMM 'à' HH:mm", { locale: fr })}</p>
                    </div>
                    <p className={cn("text-[15px] font-black tabular-nums", isPos ? "text-emerald-500" : "text-neutral-900")}>
                      {mask(`${isPos ? '+' : ''}${fmt(t.amount)}`)}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ---------- DANGER ZONE ---------- */}
        <section className="mt-12 space-y-3">
          <Button variant="secondary" onClick={() => setArchiveOpen(true)} className="w-full h-14 rounded-[22px] text-neutral-500 border-none bg-neutral-100 hover:bg-neutral-200">
             <Archive size={18} className="mr-2" /> Archiver le coffre
          </Button>
          <Button variant="ghost" onClick={() => setDeleteOpen(true)} className="w-full h-14 rounded-[22px] text-rose-500 font-bold">
             Supprimer définitivement
          </Button>
        </section>
      </main>

      <ActionSheet open={deleteOpen} onClose={() => setDeleteOpen(false)} message={`Supprimer définitivement le coffre « ${goal.name} » ?`} confirmLabel="Supprimer" busy={isActionBusy} onConfirm={handleDelete} />
      <ActionSheet open={archiveOpen} onClose={() => setArchiveOpen(false)} message={`Voulez-vous archiver ce coffre ? Il ne sera plus visible dans vos projets actifs.`} confirmLabel="Archiver" destructive={false} busy={isActionBusy} onConfirm={handleArchive} />

      <EditGoalDialog goal={goal} isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} onUpdate={updateGoal} currency={currency} />
      <NavigationDock />
    </div>
  );
}
