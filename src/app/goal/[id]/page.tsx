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
  Star,
  Shield,
  Lock,
  Zap,
  Clock,
  PieChart,
  Copy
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
const CARD = 'rounded-[32px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.05)]';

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

  const { goals, transactions, currency, updateAmount, deleteGoal, updateGoal, duplicateGoal, isLoaded } = useSavingsGoals();

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const goal = useMemo(() => goals.find((g) => g.id === id), [goals, id]);
  const goalTransactions = useMemo(
    () => transactions.filter((t) => t.goalId === id).sort((a, b) => b.timestamp - a.timestamp),
    [transactions, id]
  );

  const daysLeft = useMemo(() => {
    if (!goal?.targetDate) return null;
    return Math.max(1, differenceInDays(new Date(goal.targetDate), new Date()));
  }, [goal?.targetDate]);

  const remainingAmount = useMemo(() => {
    if (!goal) return 0;
    return Math.max(0, goal.targetAmount - goal.currentAmount);
  }, [goal?.targetAmount, goal?.currentAmount]);
  
  const effort = useMemo(() => {
    if (!daysLeft || remainingAmount <= 0) return null;
    return {
      daily: Math.ceil(remainingAmount / daysLeft),
      weekly: Math.ceil((remainingAmount / daysLeft) * 7),
      monthly: Math.ceil((remainingAmount / daysLeft) * 30),
    };
  }, [daysLeft, remainingAmount]);

  if (!isLoaded) return null;

  if (!goal) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#F2F2F7] px-8 text-center antialiased" style={{ fontFamily: SF_FONT }}>
        <Target size={44} strokeWidth={1.2} style={{ color: '#C7C7CC' }} />
        <h1 className="mt-4 text-[22px] font-bold tracking-tight">Coffre introuvable</h1>
        <p className="mt-1 text-[15px]" style={{ color: SECONDARY }}>Ce coffre a peut-être été supprimé ou archivé.</p>
        <button onClick={() => router.replace('/projects')} className="mt-6 text-[17px] text-primary font-bold">Voir mes coffres</button>
      </div>
    );
  }

  const mask = (v: string) => (isPrivacyActive || goal.isPrivate ? '••••' : v);
  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const isComplete = progress >= 100;
  const isLocked = goal.unlockDate ? isBefore(new Date(), new Date(goal.unlockDate)) : false;

  const val = Number(amountDigits) || 0;
  const amountDisplay = amountDigits ? fmt(val) : '';
  
  const minDepositError = goal.minDeposit && val > 0 && val < goal.minDeposit;
  const depositBlocked = (val > 0 && goal.targetAmount > 0 && val > remainingAmount) || minDepositError;
  const withdrawBlocked = val > goal.currentAmount || isLocked;

  const handleAction = async (type: 'deposit' | 'withdraw') => {
    if (type === 'deposit' ? depositBlocked : withdrawBlocked) return;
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

  const handleDuplicate = async () => {
    setIsActionBusy(true);
    await duplicateGoal(goal.id);
    setIsActionBusy(false);
    toast({ title: "Coffre dupliqué" });
    router.push('/projects');
  };

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-40 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: SF_FONT }}>
      <header className={cn(
          'fixed inset-x-0 top-0 z-40 pt-safe transition-all duration-300',
          scrolled ? 'bg-[#F2F2F7]/80 shadow-[0_0.5px_0_rgba(0,0,0,0.1)] backdrop-blur-2xl' : 'bg-transparent'
        )}>
        <div className="relative mx-auto flex h-11 w-full max-w-[640px] items-center px-3 justify-between">
          <button onClick={() => router.back()} className="flex items-center py-1 pr-2 text-[17px] text-primary font-semibold">
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1" />
            Retour
          </button>
          <div className="flex gap-4">
             <button onClick={handleDuplicate} className="p-1 text-primary active:scale-90 transition-transform"><Copy size={20} /></button>
             <button onClick={() => setIsEditOpen(true)} className="px-2 py-1 text-[17px] font-bold text-primary active:opacity-40">Modifier</button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        
        {/* HERO */}
        <section className="relative mt-4 flex flex-col items-center text-center">
          <div className="flex items-center gap-2 mb-2">
            {goal.isPriority && <span className="bg-amber-100 text-amber-600 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1"><Star size={10} fill="currentColor" /> Priorité</span>}
            {isLocked && <span className="bg-rose-100 text-rose-600 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1"><Lock size={10} /> Verrouillé</span>}
            <span className="text-[11px] font-black uppercase tracking-widest text-neutral-400">{goal.category}</span>
          </div>

          <h1 className="mt-1 max-w-full break-words px-2 text-[36px] font-[1000] leading-[1.1] tracking-tighter">
            {goal.name}
          </h1>

          <div className="relative mt-8 h-[200px] w-[200px]">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke={goal.color || '#007AFF'} strokeOpacity="0.1" strokeWidth="11" />
              <motion.circle
                cx="50" cy="50" r="42" fill="none" stroke={goal.color || '#007AFF'} strokeWidth="11" strokeLinecap="round"
                pathLength={1} initial={{ pathLength: 0 }} animate={{ pathLength: Math.min(1, progress / 100) }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              {isComplete ? <div className="h-14 w-14 rounded-full bg-emerald-500 text-white flex items-center justify-center"><Check size={32} strokeWidth={4} /></div> :
                <span className="text-[44px] font-black tabular-nums">{Math.round(progress)}<span className="text-[18px] text-neutral-300">%</span></span>}
            </div>
          </div>

          <div className="mt-8 space-y-1">
            <p className="flex items-baseline justify-center gap-2">
              <span className="text-[48px] font-[1000] leading-none tracking-tighter tabular-nums">{mask(fmt(goal.currentAmount))}</span>
              <span className="text-[20px] font-bold text-neutral-300 uppercase">{currency}</span>
            </p>
            <p className="text-[15px] font-bold text-neutral-400 uppercase tracking-widest">sur {mask(fmt(goal.targetAmount))} {currency}</p>
          </div>
        </section>

        {/* INTELLIGENCE: EFFORT BREAKDOWN */}
        {effort && (
          <section className="mt-10 grid grid-cols-3 gap-3">
             {[
               { label: 'Quotidien', val: effort.daily, icon: Zap, color: 'text-amber-500' },
               { label: 'Hebdo', val: effort.weekly, icon: TrendingUp, color: 'text-primary' },
               { label: 'Mensuel', val: effort.monthly, icon: PieChart, color: 'text-emerald-500' }
             ].map((e, i) => (
               <div key={i} className={cn(CARD, 'p-4 flex flex-col items-center gap-1')}>
                  <div className={cn("h-8 w-8 rounded-full bg-neutral-50 flex items-center justify-center mb-1", e.color)}>
                     <e.icon size={16} strokeWidth={2.5} />
                  </div>
                  <p className="text-[14px] font-black tabular-nums tracking-tight">{mask(fmt(e.val))}</p>
                  <p className="text-[8px] font-black uppercase text-neutral-400 tracking-widest">{e.label}</p>
               </div>
             ))}
          </section>
        )}

        {/* ACTION PAD */}
        <section className={cn(CARD, 'mt-4 p-8 space-y-6')}>
          <div className="flex items-baseline justify-center gap-2">
            <input
              type="text" inputMode="numeric" pattern="[0-9]*" placeholder="0"
              value={amountDisplay} onChange={(e) => setAmountDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
              style={{ width: `${Math.max(amountDisplay.length, 1)}ch`, maxWidth: '70vw' }}
              className="bg-transparent text-center text-[56px] font-light leading-none tracking-tighter tabular-nums outline-none placeholder:text-neutral-200"
            />
            <span className="text-[24px] font-bold text-neutral-300 uppercase">{currency}</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button onClick={() => handleAction('deposit')} disabled={isBusy || val <= 0 || depositBlocked} className="h-16 rounded-[24px] bg-primary shadow-xl">
              <ArrowUpRight size={22} strokeWidth={3} /> Verser
            </Button>
            <Button variant="secondary" onClick={() => handleAction('withdraw')} disabled={isBusy || val <= 0 || withdrawBlocked} className="h-16 rounded-[24px]">
              {isLocked ? <Lock size={20} className="mr-1" /> : <ArrowDownRight size={22} strokeWidth={3} />} Retirer
            </Button>
          </div>
        </section>

        {/* ACTIVITY */}
        <section className="mt-12 space-y-4">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-2xl font-black uppercase tracking-tight">Activité</h2>
            <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest">{goalTransactions.length} mouvements</span>
          </div>
          <div className={cn(CARD, 'overflow-hidden divide-y divide-neutral-50')}>
            {goalTransactions.length === 0 ? (
              <div className="py-16 text-center text-neutral-300 text-xs font-black uppercase tracking-widest">Aucun mouvement</div>
            ) : (
              goalTransactions.map((t) => (
                <div key={t.id} className="flex items-center gap-4 p-4">
                  <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center text-white", t.amount > 0 ? "bg-emerald-500" : "bg-rose-500")}>
                    {t.amount > 0 ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[15px] font-bold truncate">{t.amount > 0 ? 'Versement' : 'Retrait'}</p>
                    <p className="text-[10px] font-black text-neutral-300 uppercase">{format(t.timestamp, "d MMM, HH:mm", { locale: fr })}</p>
                  </div>
                  <p className={cn("text-[15px] font-black tabular-nums", t.amount > 0 ? "text-emerald-500" : "text-neutral-900")}>
                    {mask(`${t.amount > 0 ? '+' : ''}${fmt(t.amount)}`)}
                  </p>
                </div>
              ))
            )}
          </div>
        </section>

        {/* DANGER ZONE */}
        <section className="mt-12 space-y-3 pb-10">
          <Button variant="ghost" onClick={() => setArchiveOpen(true)} className="w-full h-14 rounded-[22px] text-neutral-500">Archiver le coffre</Button>
          <Button variant="ghost" onClick={() => setDeleteOpen(true)} className="w-full h-14 rounded-[22px] text-rose-500 font-bold">Supprimer définitivement</Button>
        </section>
      </main>

      <ActionSheet open={deleteOpen} onClose={() => setDeleteOpen(false)} message={`Supprimer le coffre « ${goal.name} » ?`} confirmLabel="Supprimer" busy={isActionBusy} onConfirm={async () => { await deleteGoal(goal.id); router.replace('/projects'); }} />
      <ActionSheet open={archiveOpen} onClose={() => setArchiveOpen(false)} message={`Archiver ce coffre ?`} confirmLabel="Archiver" destructive={false} onConfirm={async () => { await updateGoal(goal.id, { isArchived: true }); router.replace('/projects'); }} />

      <EditGoalDialog goal={goal} isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} onUpdate={updateGoal} currency={currency} />
      <NavigationDock />
    </div>
  );
}
