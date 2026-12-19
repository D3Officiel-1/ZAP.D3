'use client';

import React, { use, useRef, useState, useEffect, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Trash2,
  ChevronLeft,
  Calendar as CalendarIcon,
  TrendingUp,
  Target,
  MoreHorizontal,
  Info
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSavingsGoals } from '@/lib/savings-store';
import { format, differenceInDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const RED = '#FF3B30';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export default function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const [updateVal, setUpdateVal] = useState('');
  const [scrolled, setScrolled] = useState(false);
  
  const { 
    goals, 
    transactions, 
    currency,
    updateAmount, 
    deleteGoal, 
    deleteTransaction,
    isLoaded 
  } = useSavingsGoals();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const goal = useMemo(() => goals.find(g => g.id === id), [goals, id]);
  const goalTransactions = useMemo(() => 
    transactions.filter(t => t.goalId === id).sort((a, b) => b.timestamp - a.timestamp),
    [transactions, id]
  );

  if (!isLoaded) return null;

  if (!goal) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F2F2F7] px-6 text-center">
        <p className="text-[17px] font-semibold text-[#8E8E93]">Ce coffre semble avoir disparu.</p>
        <button 
          onClick={() => router.push('/home')} 
          className="mt-6 text-[17px] font-semibold text-primary active:opacity-40"
        >
          Retour à l'accueil
        </button>
      </div>
    );
  }

  const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const remainingAmount = Math.max(0, goal.targetAmount - goal.currentAmount);
  
  const daysLeft = goal.targetDate 
    ? differenceInDays(new Date(goal.targetDate), new Date()) 
    : null;

  const dailyTarget = (daysLeft && daysLeft > 0) ? Math.ceil(remainingAmount / daysLeft) : null;

  const handleAction = async (type: 'deposit' | 'withdraw') => {
    const val = parseFloat(updateVal);
    if (!val || val <= 0) return;

    if (type === 'deposit' && val > remainingAmount && goal.targetAmount > 0) {
      toast({ 
        variant: 'destructive',
        title: "Cible dépassée", 
        description: `Il ne reste que ${fmt(remainingAmount)} ${currency} pour remplir ce coffre.` 
      });
      return;
    }

    if (type === 'withdraw' && val > goal.currentAmount) {
      toast({ 
        variant: 'destructive',
        title: "Fonds insuffisants", 
        description: `Ce coffre ne contient que ${fmt(goal.currentAmount)} ${currency}.` 
      });
      return;
    }

    const amount = type === 'deposit' ? val : -val;
    await updateAmount(goal.id, amount);
    setUpdateVal('');
    toast({ title: type === 'deposit' ? "Versement effectué" : "Retrait effectué" });
  };

  return (
    <div 
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: SF_FONT }}
    >
      {/* ---------- HEADER TRANSLUCIDE ---------- */}
      <header className={cn(
        "fixed inset-x-0 top-0 z-50 pt-safe transition-all duration-300",
        scrolled ? "bg-[#F2F2F7]/70 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_0.5px_0_rgba(0,0,0,0.12)]" : "bg-transparent"
      )}>
        <div className="relative mx-auto flex h-11 w-full max-w-[640px] items-center justify-between px-3">
          <button 
            onClick={() => router.back()} 
            className="flex items-center text-[17px] text-primary transition-opacity active:opacity-40"
          >
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1" />
            Retour
          </button>

          <AnimatePresence>
            {scrolled && (
              <motion.h1 
                initial={{ opacity: 0, y: 6 }} 
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                className="text-[17px] font-semibold tracking-[-0.01em] truncate max-w-[180px]"
              >
                {goal.name}
              </motion.h1>
            )}
          </AnimatePresence>

          <button className="p-2 text-primary active:opacity-40 transition-opacity">
            <MoreHorizontal size={22} strokeWidth={2.2} />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        
        {/* ---------- HERO SECTION ---------- */}
        <section className="flex flex-col items-center pt-6 text-center">
          <p className="text-[13px] font-medium uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>
            {goal.category || 'Coffre'}
          </p>
          <h1 className="mt-1 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">
            {goal.name}
          </h1>

          <div className="relative mt-8 h-48 w-48 shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#E9E9EA" strokeWidth="9" />
              <motion.circle
                cx="50" cy="50" r="44" fill="none" 
                stroke={clampedProgress >= 100 ? GREEN : "var(--color-primary, #168FFF)"} 
                strokeWidth="9"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: Math.max(0.001, clampedProgress / 100) }}
                transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[44px] font-semibold tracking-[-0.04em] tabular-nums">
                {Math.round(progress)}<span className="text-[18px] opacity-40 font-medium">%</span>
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-col items-center">
            <p className="text-[15px] font-medium" style={{ color: SECONDARY }}>Fonds actuels</p>
            <div className="mt-1 flex items-baseline gap-2">
              <h2 className="text-[40px] font-semibold leading-none tracking-[-0.035em] tabular-nums">
                {fmt(goal.currentAmount)}
              </h2>
              <span className="text-[18px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
            </div>
            <p className="mt-2 text-[13px] font-medium" style={{ color: SECONDARY }}>
              Objectif : {fmt(goal.targetAmount)} {currency}
            </p>
          </div>
        </section>

        {/* ---------- BENTO STATS ---------- */}
        <section className="mt-9 grid grid-cols-2 gap-3">
          <motion.div 
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col justify-between rounded-[22px] bg-white p-4 shadow-apple"
          >
            <div className="flex items-center gap-2" style={{ color: SECONDARY }}>
              <TrendingUp size={16} strokeWidth={2.4} />
              <span className="text-[12px] font-semibold uppercase tracking-wider">Effort estimé</span>
            </div>
            <div className="mt-6">
              <p className="text-[20px] font-semibold tracking-tight tabular-nums">
                {dailyTarget ? fmt(dailyTarget) : 'N/A'}
              </p>
              <p className="text-[12px]" style={{ color: SECONDARY }}>{currency} / jour</p>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="flex flex-col justify-between rounded-[22px] bg-white p-4 shadow-apple"
          >
            <div className="flex items-center gap-2" style={{ color: SECONDARY }}>
              <CalendarIcon size={16} strokeWidth={2.4} />
              <span className="text-[12px] font-semibold uppercase tracking-wider">Temps restant</span>
            </div>
            <div className="mt-6">
              <p className="text-[20px] font-semibold tracking-tight tabular-nums">
                {daysLeft !== null ? (daysLeft > 0 ? daysLeft : 'Échu') : '∞'}
              </p>
              <p className="text-[12px]" style={{ color: SECONDARY }}>{daysLeft !== null ? 'jours' : 'Sans limite'}</p>
            </div>
          </motion.div>
        </section>

        {/* ---------- ACTION CENTER ---------- */}
        <section className="mt-8 space-y-6 rounded-[28px] bg-white p-6 shadow-apple">
          <div className="text-center">
            <p className="text-[13px] font-medium" style={{ color: SECONDARY }}>Saisir un montant</p>
            <div className="mt-1 flex items-center justify-center gap-2">
              <input 
                type="number" 
                placeholder="0"
                value={updateVal}
                onChange={e => setUpdateVal(e.target.value)}
                className="w-full bg-transparent text-center text-[48px] font-semibold tracking-tighter tabular-nums outline-none placeholder:text-[#E9E9EA]"
              />
              <span className="text-[20px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => handleAction('deposit')}
              className="flex h-[56px] items-center justify-center gap-2 rounded-2xl bg-primary text-white text-[17px] font-bold shadow-[0_12px_24px_-8px_rgba(22,143,255,0.5)] active:scale-[0.98] transition-transform"
            >
              <ArrowUpRight size={20} strokeWidth={2.5} />
              Verser
            </button>
            <button 
              onClick={() => handleAction('withdraw')}
              className="flex h-[56px] items-center justify-center gap-2 rounded-2xl bg-[#E9E9EA] text-[#1C1C1E] text-[17px] font-bold active:scale-[0.98] transition-transform"
            >
              <ArrowDownRight size={20} strokeWidth={2.5} />
              Retirer
            </button>
          </div>
        </section>

        {/* ---------- TIMELINE ---------- */}
        <section className="mt-10">
          <div className="flex items-baseline justify-between px-1 pb-3">
            <h2 className="text-[22px] font-bold tracking-[-0.02em]">Activité</h2>
            <span className="text-[15px] font-medium" style={{ color: SECONDARY }}>
              {goalTransactions.length} mouvements
            </span>
          </div>

          <div className="overflow-hidden rounded-[22px] bg-white shadow-apple">
            {goalTransactions.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-12 text-center" style={{ color: SECONDARY }}>
                <Target size={32} strokeWidth={1.2} className="opacity-20" />
                <p className="text-[15px] font-medium">Aucun mouvement pour ce coffre</p>
              </div>
            ) : (
              goalTransactions.map((t, idx, arr) => {
                const isPositive = t.amount > 0;
                const isTransfer = t.type === 'transfer';
                const isLast = idx === arr.length - 1;

                return (
                  <div 
                    key={t.id}
                    className="relative flex items-center gap-3 py-3 pl-4 pr-3"
                  >
                    <div 
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-white",
                        isTransfer ? "bg-primary" : isPositive ? "bg-[#34C759]" : "bg-[#FF3B30]"
                      )}
                    >
                      {isTransfer ? <ArrowLeftRight size={18} strokeWidth={2.5} /> : isPositive ? <ArrowUpRight size={19} strokeWidth={2.5} /> : <ArrowDownRight size={19} strokeWidth={2.5} />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] font-medium leading-tight tracking-[-0.01em]">
                        {isTransfer ? (isPositive ? `Reçu de ${t.otherGoalName}` : `Envoyé vers ${t.otherGoalName}`) : (isPositive ? 'Versement' : 'Retrait')}
                      </p>
                      <p className="text-[13px]" style={{ color: SECONDARY }}>
                        {format(t.timestamp, "d MMM 'à' HH:mm", { locale: fr })}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p 
                        className="text-[16px] font-semibold tabular-nums tracking-[-0.01em]"
                        style={{ color: !isTransfer && isPositive ? GREEN : '#1C1C1E' }}
                      >
                        {isTransfer ? '' : isPositive ? '+' : '−'}{fmt(Math.abs(t.amount))}
                      </p>
                      <p className="text-[12px] font-medium" style={{ color: SECONDARY }}>{currency}</p>
                    </div>

                    {!isLast && <span className="absolute bottom-0 left-[62px] right-0 h-[0.5px] bg-black/[0.08]" />}
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ---------- DANGER ZONE ---------- */}
        <section className="mt-12 pb-10">
          <button 
            onClick={() => {
              if (confirm("Voulez-vous vraiment supprimer ce coffre et tout son contenu ?")) {
                deleteGoal(goal.id);
                router.push('/projects');
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#FF3B30]/20 py-4 text-[17px] font-semibold text-[#FF3B30] transition-colors active:bg-[#FF3B30]/5"
          >
            <Trash2 size={18} />
            Supprimer le coffre
          </button>
        </section>
      </main>
    </div>
  );
}
