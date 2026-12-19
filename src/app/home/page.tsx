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

/* Apple system palette */
const LABEL = '#1C1C1E';
const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const RED = '#FF3B30';

const SF_FONT =
  '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';

const CARD =
  'rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]';

export default function DashboardPage() {
  const { transactions, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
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

  const stats = useMemo(() => {
    if (!isLoaded) return { projection: 0, currentMonthSavings: 0 };

    const now = new Date();
    const startOfCurrentMonth = startOfMonth(now);

    const currentMonthSavings = transactions
      .filter((t) => isAfter(new Date(t.timestamp), startOfCurrentMonth) && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);

    const daysInMonth = 30;
    const dayOfMonth = now.getDate();
    const dailyRate = currentMonthSavings / Math.max(1, dayOfMonth);
    const projection = activeGoalsSaved + dailyRate * Math.max(0, daysInMonth - dayOfMonth);

    return { projection, currentMonthSavings };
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
        name: days > 30 ? format(date, 'MMM yyyy', { locale: fr }) : format(date, 'd MMM', { locale: fr }),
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
  const today = format(new Date(), 'EEEE d MMMM', { locale: fr });

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] text-[#1C1C1E] overflow-x-hidden ios-scroll antialiased"
      style={{ fontFamily: SF_FONT }}
    >
      {/* =====================================================
          BARRE DE NAVIGATION — matériau translucide
          ===================================================== */}
      <div
        className={cn(
          'fixed inset-x-0 top-0 z-40 transition-[background-color,box-shadow] duration-300',
          scrolled
            ? 'bg-[#F2F2F7]/70 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_0.5px_0_rgba(0,0,0,0.12)]'
            : 'bg-transparent'
        )}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="relative mx-auto flex h-11 w-full max-w-[1100px] items-center justify-between px-4">
          <div className="h-8 w-8" />

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <AnimatePresence>
              {scrolled && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2 }}
                  className="text-center leading-tight"
                >
                  <p className="text-[15px] font-semibold tabular-nums tracking-tight">
                    {isPrivacyActive ? '••••••' : fmt(activeGoalsSaved)}{' '}
                    <span className="text-[12px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={togglePrivacy}
            aria-label="Masquer les montants"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-black/[0.06] backdrop-blur-xl text-[#3A3A3C] transition-transform duration-150 active:scale-90"
          >
            {isPrivacyActive ? <EyeOff size={15} strokeWidth={2.2} /> : <Eye size={15} strokeWidth={2.2} />}
          </button>
        </div>
      </div>

      {/* =====================================================
          CONTENU
          ===================================================== */}
      <div
        className={cn(
          'mx-auto w-full max-w-[640px] px-4 pb-32',
          'landscape:max-w-[1100px] landscape:grid landscape:grid-cols-[360px_1fr] landscape:gap-8 landscape:items-start landscape:pb-12'
        )}
        style={{ paddingTop: 'calc(env(safe-area-inset-top) + 44px)' }}
      >
        {/* ---------- COLONNE GAUCHE : titre, solde, actions ---------- */}
        <section className="landscape:sticky landscape:top-[calc(env(safe-area-inset-top)+56px)]">
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="pt-2 text-[13px] font-medium uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>
              {today}
            </p>
            <h2 className="text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Épargne</h2>

            <div className="mt-7">
              <p className="text-[15px] font-medium" style={{ color: SECONDARY }}>Capital global</p>
              <div className="mt-0.5 flex items-baseline gap-2">
                <h1 className="text-[52px] font-semibold leading-none tracking-[-0.035em] tabular-nums">
                  {isPrivacyActive ? '••••••' : <AnimatedNumber value={activeGoalsSaved} />}
                </h1>
                <span className="text-[20px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
              </div>

              <p
                className="mt-2.5 flex items-center gap-1.5 text-[15px] font-medium tabular-nums"
                style={{ color: monthPositive ? GREEN : RED }}
              >
                <TrendingUp size={15} strokeWidth={2.4} className={cn(!monthPositive && 'rotate-180')} />
                {mask(`${monthPositive ? '+' : '−'}${fmt(Math.abs(stats.currentMonthSavings))} ${currency}`)}
                <span className="font-normal" style={{ color: SECONDARY }}>ce mois-ci</span>
              </p>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-7 grid grid-cols-3 gap-2.5"
          >
            <ActionButton icon={ArrowUpRight} label="Verser" onClick={() => router.push('/deposit')} filled />
            <ActionButton icon={ArrowDownRight} label="Retirer" onClick={() => router.push('/withdraw')} />
            <ActionButton icon={ArrowLeftRight} label="Transfert" onClick={() => router.push('/transfer')} />
          </motion.div>
        </section>

        {/* ---------- COLONNE DROITE ---------- */}
        <div className="mt-6 space-y-3 landscape:mt-2">
          {/* Objectif + Projection */}
          <section className="grid grid-cols-5 gap-3">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
              className={cn(CARD, 'col-span-3 flex items-center gap-4 p-4')}
            >
              <div className="relative h-[72px] w-[72px] shrink-0">
                <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                  <defs>
                    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#5AC8FA" />
                      <stop offset="100%" stopColor="#168FFF" />
                    </linearGradient>
                  </defs>
                  <circle cx="50" cy="50" r="40" fill="none" stroke="#168FFF" strokeOpacity="0.14" strokeWidth="14" />
                  <motion.circle
                    cx="50" cy="50" r="40" fill="none" stroke="url(#ring)" strokeWidth="14"
                    strokeLinecap="round" pathLength={1}
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: Math.max(0.001, globalProgress / 100) }}
                    transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-[15px] font-semibold tabular-nums tracking-tight">
                    {Math.round(globalProgress)}<span className="text-[10px]" style={{ color: SECONDARY }}>%</span>
                  </span>
                </div>
              </div>

              <div className="min-w-0">
                <p className="text-[13px] font-medium" style={{ color: SECONDARY }}>Reste à épargner</p>
                <p className="mt-0.5 truncate text-[20px] font-semibold tracking-tight tabular-nums">
                  {mask(fmt(Math.max(0, totalTarget - activeGoalsSaved)))}
                </p>
                <p className="text-[12px]" style={{ color: SECONDARY }}>{currency}</p>
              </div>
            </motion.div>

            <motion.button
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => router.push('/stats')}
              className="col-span-2 flex flex-col justify-between rounded-[22px] bg-[#1C1C1E] p-4 text-left text-white shadow-[0_1px_3px_rgba(0,0,0,0.15)] transition-transform duration-150 active:scale-[0.97]"
            >
              <div className="flex items-center justify-between">
                <p className="text-[13px] font-medium text-white/55">Projection</p>
                <Sparkles size={14} className="text-accent" />
              </div>
              <div className="mt-5">
                <p className="text-[20px] font-semibold tracking-tight tabular-nums">{mask(fmt(stats.projection))}</p>
                <p className="text-[12px] text-white/45">{currency} · fin de mois</p>
              </div>
            </motion.button>
          </section>

          {/* Évolution */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={cn(CARD, 'overflow-hidden')}
          >
            <div className="p-4 pb-0">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[13px] font-medium" style={{ color: SECONDARY }}>Évolution</p>
                  <p
                    className="mt-0.5 text-[22px] font-semibold tracking-tight tabular-nums"
                    style={{ color: rangeDelta >= 0 ? LABEL : RED }}
                  >
                    {mask(`${rangeDelta >= 0 ? '+' : '−'}${fmt(Math.abs(rangeDelta))}`)}
                    <span className="ml-1 text-[13px] font-medium" style={{ color: SECONDARY }}>{currency}</span>
                  </p>
                </div>
              </div>

              {/* Segmented control iOS */}
              <div className="mt-3 flex rounded-[9px] bg-[#767680]/[0.12] p-[2px]">
                {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setTimeRange(r)}
                    className="relative flex-1 py-1 text-[13px] font-medium"
                  >
                    {timeRange === r && (
                      <motion.span
                        layoutId="segment"
                        className="absolute inset-0 rounded-[7px] bg-white shadow-[0_3px_8px_rgba(0,0,0,0.12),0_3px_1px_rgba(0,0,0,0.04)]"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative z-10">{r === '7D' ? '7 j' : r === '30D' ? '30 j' : '12 m'}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-2 h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 12, right: 0, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="balGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#168FFF" stopOpacity={0.22} />
                      <stop offset="100%" stopColor="#168FFF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" hide />
                  <YAxis hide domain={['dataMin - 20', 'dataMax + 20']} />
                  <RechartsTooltip
                    cursor={{ stroke: '#C7C7CC', strokeWidth: 1 }}
                    content={({ active, payload }) => {
                      if (active && payload?.length) {
                        return (
                          <div className="rounded-xl bg-white/80 px-3 py-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.12)] ring-[0.5px] ring-black/5 backdrop-blur-xl">
                            <p className="text-[11px] capitalize" style={{ color: SECONDARY }}>{payload[0].payload.name}</p>
                            <p className="text-[14px] font-semibold tabular-nums">
                              {mask(fmt(Number(payload[0].value)))} {currency}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke="#168FFF"
                    strokeWidth={2.25}
                    fill="url(#balGrad)"
                    animationDuration={1000}
                    dot={false}
                    activeDot={{ r: 5, fill: '#fff', stroke: '#168FFF', strokeWidth: 2.5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.section>

          {/* Activité récente — liste groupée inset */}
          <motion.section
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="pt-3"
          >
            <div className="flex items-baseline justify-between px-1 pb-2">
              <h2 className="text-[22px] font-bold tracking-[-0.02em]">Activité</h2>
              <button
                onClick={() => router.push('/history')}
                className="flex items-center text-[15px] font-normal text-primary transition-opacity active:opacity-40"
              >
                Tout voir <ChevronRight size={16} strokeWidth={2.4} className="-mr-1" />
              </button>
            </div>

            <div className={cn(CARD, 'overflow-hidden')}>
              {transactions.length === 0 ? (
                <div className="flex flex-col items-center gap-2 py-10" style={{ color: '#C7C7CC' }}>
                  <Inbox size={28} strokeWidth={1.5} />
                  <p className="text-[15px]" style={{ color: SECONDARY }}>Aucun mouvement</p>
                </div>
              ) : (
                transactions.slice(0, 5).map((t, idx, arr) => {
                  const isPositive = t.amount > 0;
                  const isTransfer = t.type === 'transfer';
                  const tint = isTransfer ? 'var(--color-primary, #168FFF)' : isPositive ? GREEN : RED;
                  return (
                    <button
                      key={t.id}
                      onClick={() => router.push(`/goal/${t.goalId}`)}
                      className="relative flex w-full items-center gap-3 py-2.5 pl-4 pr-3 text-left transition-colors duration-100 active:bg-black/[0.04]"
                    >
                      <div
                        className={cn(
                          'flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[9px] text-white',
                          isTransfer && 'bg-primary'
                        )}
                        style={isTransfer ? undefined : { backgroundColor: tint }}
                      >
                        {isTransfer ? (
                          <ArrowLeftRight size={16} strokeWidth={2.5} />
                        ) : isPositive ? (
                          <ArrowUpRight size={17} strokeWidth={2.5} />
                        ) : (
                          <ArrowDownRight size={17} strokeWidth={2.5} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[16px] leading-tight tracking-[-0.01em]">{t.goalName}</p>
                        <p className="text-[13px] capitalize" style={{ color: SECONDARY }}>
                          {format(t.timestamp, "d MMM 'à' HH:mm", { locale: fr })}
                        </p>
                      </div>

                      <p
                        className="shrink-0 text-[16px] font-medium tabular-nums tracking-[-0.01em]"
                        style={{ color: isTransfer ? LABEL : isPositive ? GREEN : LABEL }}
                      >
                        {mask(`${isTransfer ? '' : isPositive ? '+' : '−'}${fmt(Math.abs(t.amount))}`)}
                      </p>
                      <ChevronRight size={15} strokeWidth={2.6} className="shrink-0" style={{ color: '#C7C7CC' }} />

                      {idx < arr.length - 1 && (
                        <span className="absolute bottom-0 left-[62px] right-0 h-[0.5px] bg-black/[0.12]" />
                      )}
                    </button>
                  );
                })
              )}
            </div>
          </motion.section>
        </div>
      </div>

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
      duration: 1.1,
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

function ActionButton({
  icon: Icon,
  label,
  onClick,
  filled = false,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  label: string;
  onClick: () => void;
  filled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'flex h-[76px] flex-col items-center justify-center gap-1.5 rounded-[20px] transition-transform duration-150 active:scale-[0.96]',
        filled
          ? 'bg-primary text-white shadow-[0_6px_16px_-6px] shadow-primary/60'
          : 'bg-white text-primary shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]'
      )}
    >
      <Icon size={22} strokeWidth={2.3} />
      <span className="text-[13px] font-medium tracking-[-0.01em]">{label}</span>
    </button>
  );
}