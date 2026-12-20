'use client';

import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, animate } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ChevronRight,
  TrendingUp,
  Sparkles,
  Eye,
  EyeOff,
  Inbox,
  Target,
  Calendar,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format, subDays, startOfDay, isAfter, startOfMonth, endOfMonth, differenceInDays, subMonths, isWithinInterval } from 'date-fns';
import { fr } from 'date-fns/locale';
import { NavigationDock } from '@/components/NavigationDock';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
} from 'recharts';

type TimeRange = '7D' | '30D' | '12M';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

/* Apple system palette */
const LABEL = '#1C1C1E';
const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const RED = '#FF3B30';

const SF_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';

const CARD =
  'rounded-[28px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.05)] overflow-hidden';

export default function DashboardPage() {
  const { goals, transactions, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const togglePrivacy = () => {
    const next = !isPrivacyActive;
    setIsPrivacyActive(next);
    localStorage.setItem('app-privacy-mode', String(next));
  };

  const intelligence = useMemo(() => {
    if (!isLoaded) return null;

    const now = new Date();
    const startThisMonth = startOfMonth(now);
    const startLastMonth = startOfMonth(subMonths(now, 1));
    const endLastMonth = endOfMonth(subMonths(now, 1));

    // 1. Épargne du mois en cours (uniquement les dépôts/auto, pas les transferts ni retraits pour le calcul de perf)
    const currentMonthDeposits = transactions
      .filter((t) => isAfter(new Date(t.timestamp), startThisMonth) && t.amount > 0 && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);

    // 2. Épargne du mois précédent
    const lastMonthDeposits = transactions
      .filter((t) => isWithinInterval(new Date(t.timestamp), { start: startLastMonth, end: endLastMonth }) && t.amount > 0 && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);

    // 3. Delta performance
    const perfDelta = lastMonthDeposits > 0 ? ((currentMonthDeposits - lastMonthDeposits) / lastMonthDeposits) * 100 : 0;

    // 4. Projection fin de mois
    const daysInMonth = differenceInDays(endOfMonth(now), startThisMonth) + 1;
    const dayOfMonth = now.getDate();
    const dailyRate = currentMonthDeposits / Math.max(1, dayOfMonth);
    const projectedEndOfMonth = activeGoalsSaved + (dailyRate * (daysInMonth - dayOfMonth));

    // 5. Prévision date d'atteinte (basé sur la moyenne mensuelle des 3 derniers mois)
    const threeMonthsAgo = subMonths(now, 3);
    const recentDeposits = transactions
      .filter(t => isAfter(new Date(t.timestamp), threeMonthsAgo) && t.amount > 0 && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);
    const monthlyAverage = recentDeposits / 3;
    const remainingToSave = Math.max(0, totalTarget - activeGoalsSaved);
    const monthsToGoal = monthlyAverage > 0 ? remainingToSave / monthlyAverage : Infinity;
    const forecastedDate = monthsToGoal !== Infinity ? format(addMonths(now, Math.ceil(monthsToGoal)), 'MMMM yyyy', { locale: fr }) : 'Indéterminée';

    // 6. Meilleur objectif (plus gros montant)
    const bestGoal = [...goals].sort((a, b) => b.currentAmount - a.currentAmount)[0];

    // 7. Objectif le plus proche (plus gros %)
    const closestGoal = [...goals]
      .filter(g => g.targetAmount > 0 && g.currentAmount < g.targetAmount)
      .sort((a, b) => (b.currentAmount / b.targetAmount) - (a.currentAmount / a.targetAmount))[0];

    return {
      currentMonthDeposits,
      lastMonthDeposits,
      perfDelta,
      projectedEndOfMonth,
      forecastedDate,
      bestGoal,
      closestGoal,
      remainingToSave,
      globalProgress: totalTarget > 0 ? (activeGoalsSaved / totalTarget) * 100 : 0
    };
  }, [transactions, goals, isLoaded, activeGoalsSaved, totalTarget]);

  const chartData = useMemo(() => {
    if (!isLoaded) return [];
    const days = timeRange === '7D' ? 7 : timeRange === '30D' ? 30 : 365;
    const data: { name: string; value: number }[] = [];
    const now = new Date();
    for (let i = days; i >= 0; i--) {
      const date = subDays(now, i);
      const dayStart = startOfDay(date).getTime();
      const balanceAtDate = transactions
        .filter((t) => t.timestamp <= dayStart)
        .reduce((s, t) => s + t.amount, 0);
      data.push({
        name: days > 30 ? format(date, 'MMM yyyy', { locale: fr }) : format(date, 'd MMM', { locale: fr }),
        value: Math.max(0, balanceAtDate),
      });
    }
    return days > 30 ? data.filter((_, idx) => idx % 30 === 0) : data;
  }, [transactions, timeRange, isLoaded]);

  if (!isLoaded || !intelligence) return null;

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);
  const today = format(new Date(), 'EEEE d MMMM', { locale: fr });

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] text-[#1C1C1E] overflow-x-hidden ios-scroll antialiased pb-40"
      style={{ fontFamily: SF_FONT }}
    >
      {/* ---------- HEADER ---------- */}
      <div
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-all duration-300',
          scrolled ? 'bg-[#F2F2F7]/80 backdrop-blur-2xl border-b border-black/[0.05]' : 'bg-transparent'
        )}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="mx-auto flex h-12 w-full max-w-xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white shadow-lg shadow-primary/20">
              <Zap size={16} strokeWidth={2.5} fill="currentColor" />
            </div>
            <span className="text-[17px] font-bold tracking-tight">Elite Financial</span>
          </div>

          <button
            onClick={togglePrivacy}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.04] active:scale-90 transition-transform"
          >
            {isPrivacyActive ? <EyeOff size={18} strokeWidth={2} /> : <Eye size={18} strokeWidth={2} />}
          </button>
        </div>
      </div>

      <main className="mx-auto w-full max-w-xl px-4 pt-[calc(env(safe-area-inset-top)+60px)] space-y-6">
        
        {/* ---------- HERO SECTION ---------- */}
        <section className="space-y-1">
          <p className="text-[13px] font-semibold text-primary uppercase tracking-wider">{today}</p>
          <h1 className="text-[34px] font-[1000] tracking-tight leading-tight">Tableau de Bord</h1>
        </section>

        {/* ---------- SOLDE GLOBAL ---------- */}
        <section className="hero-card relative">
          <div className="relative z-10 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/70 text-[13px] font-bold uppercase tracking-widest">Patrimoine Total</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-5xl font-black tabular-nums tracking-tighter">
                    {isPrivacyActive ? '••••••' : <AnimatedNumber value={activeGoalsSaved} />}
                  </span>
                  <span className="text-xl font-bold opacity-60 uppercase">{currency}</span>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                <p className="text-[11px] font-black text-white uppercase tracking-wider">Compte Elite</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-black/10 rounded-2xl p-3 backdrop-blur-sm">
                <p className="text-white/50 text-[10px] font-black uppercase tracking-wider">Objectif Global</p>
                <p className="text-lg font-bold tabular-nums">{mask(fmt(totalTarget))} {currency}</p>
              </div>
              <div className="bg-black/10 rounded-2xl p-3 backdrop-blur-sm">
                <p className="text-white/50 text-[10px] font-black uppercase tracking-wider">Reste à épargner</p>
                <p className="text-lg font-bold tabular-nums">{mask(fmt(intelligence.remainingToSave))} {currency}</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[12px] font-bold">
                <span className="text-white/70 uppercase tracking-widest">Progression Globale</span>
                <span className="text-accent">{Math.round(intelligence.globalProgress)}%</span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${intelligence.globalProgress}%` }}
                  className="h-full bg-accent"
                  transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* ---------- ACTIONS RAPIDES ---------- */}
        <section className="grid grid-cols-3 gap-3">
          <ActionButton icon={ArrowUpRight} label="Verser" onClick={() => router.push('/deposit')} active />
          <ActionButton icon={ArrowDownRight} label="Retirer" onClick={() => router.push('/withdraw')} />
          <ActionButton icon={ArrowLeftRight} label="Transférer" onClick={() => router.push('/transfer')} />
        </section>

        {/* ---------- BENTO INTELLIGENCE ---------- */}
        <section className="grid grid-cols-2 gap-3">
          {/* Projection Fin de Mois */}
          <div className={cn(CARD, "col-span-2 p-5 bg-[#1C1C1E] text-white border-none shadow-xl")}>
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-xl bg-accent flex items-center justify-center text-neutral-900">
                  <Sparkles size={16} strokeWidth={2.5} />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-white/50">Projection</h3>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-wider text-accent">Fin de mois</p>
              </div>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-black tabular-nums tracking-tighter">
                {mask(fmt(intelligence.projectedEndOfMonth))}
              </span>
              <span className="text-sm font-bold text-white/40 uppercase">{currency}</span>
            </div>
            <p className="mt-2 text-[11px] font-medium text-white/40 leading-relaxed">
              Basé sur votre rythme d'épargne actuel de <span className="text-white font-bold">{mask(fmt(intelligence.currentMonthDeposits / new Date().getDate()))} {currency}/jour</span>.
            </p>
          </div>

          {/* Comparaison Mois Précédent */}
          <div className={cn(CARD, "p-5 space-y-3")}>
            <div className="flex items-center gap-2 text-neutral-400">
              <TrendingUp size={14} />
              <span className="text-[10px] font-black uppercase tracking-wider">Performance</span>
            </div>
            <div className="space-y-1">
              <p className="text-2xl font-black tabular-nums">
                {intelligence.perfDelta >= 0 ? '+' : ''}{Math.round(intelligence.perfDelta)}%
              </p>
              <p className="text-[10px] font-bold text-neutral-400 uppercase leading-none">vs mois dernier</p>
            </div>
            <div className={cn(
              "h-1 w-10 rounded-full",
              intelligence.perfDelta >= 0 ? "bg-emerald-500" : "bg-rose-500"
            )} />
          </div>

          {/* Échéance Totale */}
          <div className={cn(CARD, "p-5 space-y-3")}>
            <div className="flex items-center gap-2 text-neutral-400">
              <Calendar size={14} />
              <span className="text-[10px] font-black uppercase tracking-wider">Horizon</span>
            </div>
            <div className="space-y-1">
              <p className="text-[15px] font-black uppercase leading-tight truncate">
                {intelligence.forecastedDate}
              </p>
              <p className="text-[10px] font-bold text-neutral-400 uppercase leading-none">Objectifs atteints</p>
            </div>
          </div>
        </section>

        {/* ---------- ANALYSE GRAPHIQUE ---------- */}
        <section className={cn(CARD, "p-5 space-y-4")}>
          <div className="flex justify-between items-center">
            <h3 className="text-[15px] font-black uppercase tracking-widest text-neutral-400">Évolution</h3>
            <div className="flex bg-neutral-100 p-1 rounded-xl">
              {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={cn(
                    "px-3 py-1 text-[10px] font-black uppercase rounded-lg transition-all",
                    timeRange === r ? "bg-white text-primary shadow-sm" : "text-neutral-400"
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="h-48 w-full -mx-5">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#168FFF" stopOpacity={0.15} />
                    <stop offset="100%" stopColor="#168FFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#168FFF"
                  strokeWidth={3}
                  fill="url(#chartGrad)"
                  animationDuration={1500}
                />
                <XAxis dataKey="name" hide />
                <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                <RechartsTooltip 
                  content={({ active, payload }) => {
                    if (active && payload?.length) {
                      return (
                        <div className="bg-white/90 backdrop-blur-xl border border-black/5 p-3 rounded-2xl shadow-xl">
                          <p className="text-[10px] font-black text-neutral-400 uppercase mb-1">{payload[0].payload.name}</p>
                          <p className="text-sm font-black tabular-nums">{mask(fmt(Number(payload[0].value)))} {currency}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* ---------- MEILLEURS OBJECTIFS ---------- */}
        <section className="space-y-4">
          <div className="flex justify-between items-baseline px-1">
            <h2 className="text-xl font-black uppercase tracking-widest text-neutral-400">Stratégie</h2>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {intelligence.bestGoal && (
              <button 
                onClick={() => router.push(`/goal/${intelligence.bestGoal?.id}`)}
                className={cn(CARD, "p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-all border border-transparent hover:border-primary/20")}
              >
                <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <ArrowUpRight size={24} strokeWidth={2.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">Meilleur Atout</span>
                  </div>
                  <p className="text-[17px] font-bold truncate leading-tight mt-0.5">{intelligence.bestGoal.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-[15px] font-black tabular-nums">{mask(fmt(intelligence.bestGoal.currentAmount))} {currency}</p>
                </div>
              </button>
            )}

            {intelligence.closestGoal && (
              <button 
                onClick={() => router.push(`/goal/${intelligence.closestGoal?.id}`)}
                className={cn(CARD, "p-4 flex items-center gap-4 text-left active:scale-[0.98] transition-all border border-transparent hover:border-emerald-500/20")}
              >
                <div className="h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-500 shrink-0">
                  <Target size={24} strokeWidth={2.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">Bientôt Fini</span>
                  </div>
                  <p className="text-[17px] font-bold truncate leading-tight mt-0.5">{intelligence.closestGoal.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-[15px] font-black tabular-nums text-emerald-500">{Math.round((intelligence.closestGoal.currentAmount / intelligence.closestGoal.targetAmount) * 100)}%</p>
                </div>
              </button>
            )}
          </div>
        </section>

        {/* ---------- ACTIVITÉ RÉCENTE ---------- */}
        <section className="space-y-4">
          <div className="flex justify-between items-baseline px-1">
            <h2 className="text-xl font-black uppercase tracking-widest text-neutral-400">Activité</h2>
            <button onClick={() => router.push('/history')} className="text-xs font-bold text-primary uppercase tracking-widest">Tout voir</button>
          </div>

          <div className={cn(CARD)}>
            {transactions.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <Inbox size={40} className="mx-auto text-neutral-200" />
                <p className="text-sm font-bold text-neutral-300 uppercase tracking-widest">Aucun mouvement</p>
              </div>
            ) : (
              <div className="divide-y divide-black/[0.03]">
                {transactions.slice(0, 4).map((t) => {
                  const isPos = t.amount > 0;
                  return (
                    <div key={t.id} className="p-4 flex items-center gap-4">
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0",
                        t.type === 'transfer' ? "bg-primary" : isPos ? "bg-emerald-500" : "bg-rose-500"
                      )}>
                        {t.type === 'transfer' ? <ArrowLeftRight size={18} /> : isPos ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-bold truncate leading-tight">{t.goalName}</p>
                        <p className="text-[10px] font-black text-neutral-300 uppercase mt-0.5">{format(t.timestamp, 'd MMM, HH:mm', { locale: fr })}</p>
                      </div>
                      <p className={cn("text-[15px] font-black tabular-nums", isPos ? "text-emerald-500" : "text-neutral-900")}>
                        {mask(`${isPos ? '+' : ''}${fmt(t.amount)}`)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

      </main>

      <NavigationDock />
    </div>
  );
}

/* ----------------- COMPOSANTS ----------------- */

function AnimatedNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  const last = useRef(0);

  useEffect(() => {
    const controls = animate(last.current, value, {
      duration: 1.2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        last.current = v;
        setDisplay(v);
      },
    });
    return () => controls.stop();
  }, [value]);

  return <>{fmt(display)}</>;
}

function ActionButton({ icon: Icon, label, onClick, active = false }: { icon: any, label: string, onClick: () => void, active?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center gap-2 p-4 rounded-[24px] transition-all active:scale-95",
        active 
          ? "bg-primary text-white shadow-lg shadow-primary/30" 
          : "bg-white text-neutral-900 shadow-sm border border-neutral-100"
      )}
    >
      <div className={cn(
        "h-10 w-10 rounded-2xl flex items-center justify-center transition-colors",
        active ? "bg-white/20" : "bg-neutral-50"
      )}>
        <Icon size={20} strokeWidth={2.5} />
      </div>
      <span className="text-[11px] font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}

