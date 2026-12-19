'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format, subDays, startOfDay, isAfter, startOfMonth } from 'date-fns';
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

export default function DashboardPage() {
  const { goals, transactions, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const router = useRouter();

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const togglePrivacy = () => {
    const next = !isPrivacyActive;
    setIsPrivacyActive(next);
    localStorage.setItem('app-privacy-mode', String(next));
  };

  const stats = useMemo(() => {
    if (!isLoaded) return { income: 0, expense: 0, projection: 0, currentMonthSavings: 0 };

    const now = new Date();
    const startOfCurrentMonth = startOfMonth(now);

    const income = transactions
      .filter((t) => t.amount > 0 && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);

    const expense = transactions
      .filter((t) => t.amount < 0 && t.type !== 'transfer')
      .reduce((s, t) => s + Math.abs(t.amount), 0);

    const currentMonthSavings = transactions
      .filter((t) => isAfter(new Date(t.timestamp), startOfCurrentMonth) && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);

    const daysInMonth = 30;
    const dayOfMonth = now.getDate();
    const dailyRate = currentMonthSavings / Math.max(1, dayOfMonth);
    const projection = activeGoalsSaved + dailyRate * Math.max(0, daysInMonth - dayOfMonth);

    return { income, expense, projection, currentMonthSavings };
  }, [transactions, isLoaded, activeGoalsSaved]);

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
        name: days > 30 ? format(date, 'MMM', { locale: fr }) : format(date, 'dd MMM', { locale: fr }),
        value: Math.max(0, balanceAtDate),
      });
    }
    return days > 30 ? data.filter((_, idx) => idx % 30 === 0) : data;
  }, [transactions, timeRange, isLoaded]);

  const rangeDelta = useMemo(() => {
    if (chartData.length < 2) return 0;
    return chartData[chartData.length - 1].value - chartData[0].value;
  }, [chartData]);

  const globalProgress = totalTarget > 0 ? Math.min(100, (activeGoalsSaved / totalTarget) * 100) : 0;
  const monthPositive = stats.currentMonthSavings >= 0;

  if (!isLoaded) return null;

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  return (
    <div className="relative min-h-screen w-full bg-[#F3F4F7] font-sans text-neutral-900 flex flex-col landscape:flex-row overflow-x-hidden ios-scroll">
      {/* =====================================================
          HERO — fond sombre Elite
          ===================================================== */}
      <header
        className={cn(
          'relative shrink-0 overflow-hidden bg-[#07080C] text-white flex flex-col',
          'pt-[calc(env(safe-area-inset-top)+1rem)] pb-16 px-6',
          'landscape:w-[35%] landscape:h-screen landscape:sticky landscape:top-0 landscape:pb-8 landscape:px-8 landscape:pt-8 landscape:z-20'
        )}
      >
        {/* Lueurs ambiantes */}
        <div className="pointer-events-none absolute -top-32 -right-24 h-[300px] w-[300px] rounded-full bg-primary/40 blur-[100px]" />
        <div className="pointer-events-none absolute top-40 -left-32 h-[240px] w-[240px] rounded-full bg-accent/15 blur-[90px]" />

        {/* Barre du haut */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="relative h-7 w-7 rounded-[10px] bg-gradient-to-br from-primary to-primary/40 flex items-center justify-center shadow-lg shadow-primary/40">
              <span className="h-2 w-2 rounded-full bg-white" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/50">Elite Hub</span>
          </div>

          <button
            onClick={togglePrivacy}
            className="h-9 w-9 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/10 flex items-center justify-center active:scale-90 transition-transform"
          >
            {isPrivacyActive ? <EyeOff size={15} className="text-white" /> : <Eye size={15} className="text-white/70" />}
          </button>
        </div>

        {/* Solde */}
        <div className="relative z-10 mt-10 landscape:mt-12">
          <p className="text-[10px] font-medium uppercase tracking-[0.25em] text-white/40">Capital global</p>

          <div className="mt-2.5 flex items-end gap-2">
            <AnimatePresence mode="wait">
              <motion.h1
                key={String(isPrivacyActive)}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                className="text-5xl xl:text-6xl font-light tracking-tight tabular-nums"
              >
                {isPrivacyActive ? '••••••' : fmt(activeGoalsSaved)}
              </motion.h1>
            </AnimatePresence>
            <span className="pb-1.5 text-sm font-medium text-white/30">{currency}</span>
          </div>

          <div
            className={cn(
              'mt-4 inline-flex items-center gap-2 rounded-full px-3 py-1 border backdrop-blur-md',
              monthPositive ? 'bg-emerald-400/10 border-emerald-300/10' : 'bg-rose-400/10 border-rose-300/10'
            )}
          >
            <TrendingUp size={11} className={monthPositive ? 'text-emerald-400' : 'text-rose-400 rotate-180'} />
            <span className={cn('text-[10px] font-bold tabular-nums', monthPositive ? 'text-emerald-300' : 'text-rose-300')}>
              {mask(`${monthPositive ? '+' : ''}${fmt(stats.currentMonthSavings)} ${currency}`)}
              <span className="text-white/30 ml-1.5 font-normal uppercase tracking-tighter">ce mois</span>
            </span>
          </div>
        </div>

        {/* Actions Hub */}
        <div className="relative z-10 mt-10 landscape:mt-auto">
          <div className="grid grid-cols-3 rounded-[24px] bg-white/[0.07] backdrop-blur-2xl border border-white/[0.1] p-1.5 shadow-2xl">
            <ActionButton icon={ArrowUpRight} label="Verser" onClick={() => router.push('/deposit')} variant="primary" />
            <ActionButton icon={ArrowDownRight} label="Retirer" onClick={() => router.push('/withdraw')} variant="glass" />
            <ActionButton icon={ArrowLeftRight} label="Transfert" onClick={() => router.push('/transfer')} variant="glass" />
          </div>
        </div>
      </header>

      {/* =====================================================
          CONTENU — Bento Grid & Activité
          ===================================================== */}
      <main
        className={cn(
          'relative z-10 flex-1 bg-[#F3F4F7] -mt-6 rounded-t-[32px] px-4 pt-5 pb-32 space-y-4',
          'shadow-[0_-15px_40px_-20px_rgba(0,0,0,0.3)]',
          'landscape:mt-0 landscape:rounded-none landscape:shadow-none landscape:p-8 landscape:pb-12'
        )}
      >
        <div className="mx-auto mb-1 h-1 w-8 rounded-full bg-neutral-200 landscape:hidden" />

        {/* ---------- BENTO : Objectif & Projection ---------- */}
        <section className="grid grid-cols-5 gap-3">
          {/* Progress Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="col-span-3 rounded-[24px] bg-white p-4 border border-black/[0.03] shadow-sm flex items-center gap-4"
          >
            <div className="relative h-16 w-16 shrink-0">
              <svg viewBox="0 0 84 84" className="h-full w-full -rotate-90">
                <circle cx="42" cy="42" r="36" fill="none" stroke="#F1F3F7" strokeWidth="8" />
                <motion.circle
                  cx="42" cy="42" r="36" fill="none" stroke="#168FFF" strokeWidth="8"
                  strokeLinecap="round" pathLength={1}
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: globalProgress / 100 }}
                  transition={{ duration: 1.2 }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-[13px] font-bold tabular-nums">{Math.round(globalProgress)}%</span>
              </div>
            </div>
            <div className="min-w-0">
              <p className="text-[9px] font-bold text-neutral-400 uppercase tracking-widest">Reste</p>
              <p className="text-base font-bold tracking-tight truncate mt-0.5">
                {mask(fmt(Math.max(0, totalTarget - activeGoalsSaved)))}
              </p>
              <p className="text-[9px] font-medium text-neutral-400">{currency}</p>
            </div>
          </motion.div>

          {/* Projection Card */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            onClick={() => router.push('/stats')}
            className="col-span-2 rounded-[24px] bg-[#0B0D13] p-4 text-left text-white shadow-xl active:scale-[0.97] transition-all flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <p className="text-[9px] font-bold uppercase tracking-widest text-white/30">Projection</p>
              <Sparkles size={12} className="text-accent" />
            </div>
            <div>
              <p className="text-base font-bold tabular-nums">{mask(fmt(stats.projection))}</p>
              <p className="text-[8px] text-white/30 uppercase tracking-tighter">Fin de mois</p>
            </div>
          </motion.button>
        </section>

        {/* ---------- CHART : Évolution ---------- */}
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-[24px] bg-white border border-black/[0.03] shadow-sm overflow-hidden"
        >
          <div className="flex items-start justify-between p-4 pb-0">
            <div>
              <p className="text-[9px] font-bold uppercase tracking-widest text-neutral-400">Evolution</p>
              <p className={cn('text-lg font-bold tabular-nums', rangeDelta >= 0 ? 'text-neutral-900' : 'text-rose-500')}>
                {mask(`${rangeDelta >= 0 ? '+' : '−'}${fmt(Math.abs(rangeDelta))}`)}
                <span className="ml-1 text-[10px] font-medium text-neutral-400">{currency}</span>
              </p>
            </div>

            <div className="flex bg-neutral-50 p-0.5 rounded-full border border-neutral-100">
              {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setTimeRange(r)}
                  className={cn(
                    'px-2.5 py-1 text-[9px] font-bold rounded-full transition-all',
                    timeRange === r ? 'bg-white text-primary shadow-sm' : 'text-neutral-400'
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="h-40 w-full mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#168FFF" stopOpacity={0.2} />
                    <stop offset="100%" stopColor="#168FFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" hide />
                <YAxis hide domain={['dataMin - 20', 'dataMax + 20']} />
                <RechartsTooltip
                  content={({ active, payload }) => {
                    if (active && payload?.length) {
                      return (
                        <div className="rounded-xl bg-neutral-900 px-2.5 py-1.5 shadow-2xl">
                          <p className="text-[10px] font-bold text-white tabular-nums">
                            {mask(fmt(Number(payload[0].value)))} {currency}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area type="monotone" dataKey="value" stroke="#168FFF" strokeWidth={2} fill="url(#balGrad)" animationDuration={1000} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.section>

        {/* ---------- LIST : Activité ---------- */}
        <section className="space-y-3 pt-1">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Activité récente</h2>
            <button onClick={() => router.push('/history')} className="text-[10px] font-bold text-primary active:opacity-50">Tout voir</button>
          </div>

          <div className="rounded-[24px] bg-white border border-black/[0.03] shadow-sm divide-y divide-neutral-50 overflow-hidden">
            {transactions.length === 0 ? (
              <div className="py-10 text-center text-neutral-300">
                <Inbox size={20} className="mx-auto mb-2 opacity-20" />
                <p className="text-[10px] font-medium uppercase tracking-widest">Aucun mouvement</p>
              </div>
            ) : (
              transactions.slice(0, 4).map((t, idx) => {
                const isPositive = t.amount > 0;
                const isTransfer = t.type === 'transfer';
                return (
                  <button
                    key={t.id}
                    onClick={() => router.push(`/goal/${t.goalId}`)}
                    className="w-full flex items-center justify-between p-3.5 active:bg-neutral-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={cn(
                        'h-10 w-10 shrink-0 rounded-xl flex items-center justify-center',
                        isTransfer ? 'bg-primary/10 text-primary' : isPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-500'
                      )}>
                        {isTransfer ? <ArrowLeftRight size={16} /> : isPositive ? <ArrowUpRight size={16} /> : <ArrowDownRight size={16} />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-semibold tracking-tight truncate">{t.goalName}</p>
                        <p className="text-[10px] text-neutral-400 uppercase tracking-tighter">
                          {format(t.timestamp, 'dd MMM · HH:mm', { locale: fr })}
                        </p>
                      </div>
                    </div>

                    <p className={cn('text-[13px] font-bold tabular-nums', isTransfer ? 'text-neutral-900' : isPositive ? 'text-emerald-500' : 'text-neutral-900')}>
                      {mask(`${isTransfer ? '' : isPositive ? '+' : '−'}${fmt(Math.abs(t.amount))}`)}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick, variant }: { icon: any, label: string, onClick: () => void, variant: 'primary' | 'glass' }) {
  return (
    <button onClick={onClick} className="flex-1 flex flex-col items-center gap-1.5 py-2.5 active:scale-90 transition-transform">
      <div className={cn(
        'h-11 w-11 rounded-[16px] flex items-center justify-center transition-all',
        variant === 'primary' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white/10 border border-white/10 text-white/80'
      )}>
        <Icon size={18} strokeWidth={2.5} />
      </div>
      <span className="text-[9px] font-bold uppercase tracking-widest text-white/40">{label}</span>
    </button>
  );
}
