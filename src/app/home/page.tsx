'use client';

import React, { useMemo, useState, useEffect, useRef } from 'react';
import { motion, animate } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Sparkles,
  Eye,
  EyeOff,
  Inbox,
  Target,
  Calendar,
  Crown,
  Flame,
  Star,
  Trophy,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  format,
  subDays,
  startOfDay,
  isAfter,
  startOfMonth,
  endOfMonth,
  differenceInDays,
  subMonths,
  addMonths,
  isWithinInterval,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { NavigationDock } from '@/components/NavigationDock';
import {
  IOS_FONT,
  GREEN,
  haptic,
  useScrolled,
  NavBar,
  LargeTitle,
  SegmentedControl,
  EmptyState,
} from '@/components/ios-ui';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
} from 'recharts';

/* =========================================================
   TABLEAU DE BORD — iOS 27
   Version unifiée : patrimoine, gamification, insights,
   projection, évolution, objectifs, activité.
   ========================================================= */

type TimeRange = '7D' | '30D' | '12M';
type Tone = 'warning' | 'success' | 'info';

type Insight = {
  id: string;
  tone: Tone;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  title: string;
  desc: (mask: (v: string) => string) => string;
  href?: string;
};

const RANGE_OPTIONS = [
  { value: '7D', label: '7 j' },
  { value: '30D', label: '30 j' },
  { value: '12M', label: '12 m' },
] as const;

const TONE_COLOR: Record<Tone, string> = {
  warning: '#FF9500',
  success: '#34C759',
  info: '#168FFF',
};

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

/** Un dépôt réel : montant positif, hors transferts internes. */
const isDeposit = (t: { amount: number; type: string }) => t.amount > 0 && t.type !== 'transfer';

export default function DashboardPage() {
  const {
    goals,
    transactions,
    autoDeposits,
    currency,
    userStats,
    isLoaded,
    activeGoalsSaved,
    totalTarget,
  } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const scrolled = useScrolled(40);
  const router = useRouter();

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const togglePrivacy = () => {
    haptic('light');
    const next = !isPrivacyActive;
    setIsPrivacyActive(next);
    localStorage.setItem('app-privacy-mode', String(next));
  };

  const intelligence = useMemo(() => {
    if (!isLoaded) return null;

    const now = new Date();
    const monthEnd = endOfMonth(now);
    const startThisMonth = startOfMonth(now);
    const startLastMonth = startOfMonth(subMonths(now, 1));
    const endLastMonth = endOfMonth(subMonths(now, 1));

    // Épargne du mois en cours / précédent
    const currentMonthDeposits = transactions
      .filter((t) => isDeposit(t) && isAfter(new Date(t.timestamp), startThisMonth))
      .reduce((s, t) => s + t.amount, 0);

    const lastMonthDeposits = transactions
      .filter(
        (t) =>
          isDeposit(t) &&
          isWithinInterval(new Date(t.timestamp), { start: startLastMonth, end: endLastMonth })
      )
      .reduce((s, t) => s + t.amount, 0);

    const perfDelta =
      lastMonthDeposits > 0
        ? ((currentMonthDeposits - lastMonthDeposits) / lastMonthDeposits) * 100
        : null;

    // Projection fin de mois = versements programmés + rythme manuel
    const daysRemaining = Math.max(0, differenceInDays(monthEnd, now));
    let autoPlanned = 0;
    autoDeposits.forEach((ad) => {
      if (!ad.isActive) return;
      if (ad.frequency === 'daily') autoPlanned += ad.amount * daysRemaining;
      if (ad.frequency === 'weekly') autoPlanned += ad.amount * Math.floor(daysRemaining / 7);
      if (ad.frequency === 'monthly' && ad.nextRun <= monthEnd.getTime()) autoPlanned += ad.amount;
    });

    const manualThisMonth = transactions
      .filter(
        (t) => isDeposit(t) && t.type !== 'auto' && isAfter(new Date(t.timestamp), startThisMonth)
      )
      .reduce((s, t) => s + t.amount, 0);
    const manualDaily = manualThisMonth / Math.max(1, now.getDate());
    const projectedEndOfMonth = activeGoalsSaved + autoPlanned + manualDaily * daysRemaining;

    // Rythme moyen sur 3 mois & date d'atteinte
    const threeMonthsAgo = subMonths(now, 3);
    const recentDeposits = transactions
      .filter((t) => isDeposit(t) && isAfter(new Date(t.timestamp), threeMonthsAgo))
      .reduce((s, t) => s + t.amount, 0);
    const monthlyAverage = recentDeposits / 3;
    const remainingToSave = Math.max(0, totalTarget - activeGoalsSaved);
    const monthsToGoal = monthlyAverage > 0 ? remainingToSave / monthlyAverage : Infinity;
    const forecastedDate =
      monthsToGoal !== Infinity
        ? format(addMonths(now, Math.ceil(monthsToGoal)), 'MMMM yyyy', { locale: fr })
        : 'Indéterminée';

    // Totaux
    const totalDeposits = transactions.filter(isDeposit).reduce((s, t) => s + t.amount, 0);
    const totalWithdrawals = transactions
      .filter((t) => t.amount < 0 && t.type !== 'transfer')
      .reduce((s, t) => s + Math.abs(t.amount), 0);

    // Objectifs remarquables
    const bestGoal = [...goals].sort((a, b) => b.currentAmount - a.currentAmount)[0];
    const closestGoal = [...goals]
      .filter((g) => g.targetAmount > 0 && g.currentAmount < g.targetAmount)
      .sort((a, b) => b.currentAmount / b.targetAmount - a.currentAmount / a.targetAmount)[0];

    // Insights
    const insights: Insight[] = [];

    const lastDeposit = transactions.find(isDeposit);
    if (lastDeposit) {
      const daysSince = differenceInDays(now, new Date(lastDeposit.timestamp));
      if (daysSince > 3) {
        insights.push({
          id: 'latency',
          tone: 'warning',
          icon: Clock,
          title: 'Pause détectée',
          desc: () => `${daysSince} jours sans versement. Un petit dépôt relancerait votre série.`,
          href: '/deposit',
        });
      }
    }

    const dated = [...goals]
      .filter((g) => g.targetDate && g.currentAmount < g.targetAmount)
      .sort((a, b) => (a.targetDate ?? 0) - (b.targetDate ?? 0));
    const thirtyDaysAgo = subDays(now, 30).getTime();

    for (const g of dated) {
      const daysLeft = differenceInDays(new Date(g.targetDate as number), now);
      if (daysLeft < 0) {
        insights.push({
          id: `late-${g.id}`,
          tone: 'warning',
          icon: AlertCircle,
          title: `Échéance dépassée : ${g.name}`,
          desc: () => 'Ajustez la date ou poursuivez vos versements.',
          href: `/goal/${g.id}`,
        });
        break;
      }
      const remaining = g.targetAmount - g.currentAmount;
      const required = remaining / Math.max(1, daysLeft);
      const recent =
        transactions
          .filter((t) => t.goalId === g.id && isDeposit(t) && t.timestamp >= thirtyDaysAgo)
          .reduce((s, t) => s + t.amount, 0) / 30;

      if (required > recent * 1.25) {
        insights.push({
          id: `behind-${g.id}`,
          tone: 'warning',
          icon: AlertCircle,
          title: `En retard sur ${g.name}`,
          desc: (mask) =>
            `Il faudrait ${mask(fmt(required))} ${currency} par jour, vous êtes à ${mask(fmt(recent))}.`,
          href: `/goal/${g.id}`,
        });
        break;
      }
    }

    if (perfDelta !== null && perfDelta > 0) {
      insights.push({
        id: 'perf',
        tone: 'success',
        icon: TrendingUp,
        title: 'En hausse',
        desc: () => `Vous épargnez ${Math.round(perfDelta)} % de plus que le mois dernier.`,
      });
    }

    return {
      currentMonthDeposits,
      perfDelta,
      autoPlanned,
      projectedEndOfMonth,
      monthlyAverage,
      forecastedDate,
      totalDeposits,
      totalWithdrawals,
      bestGoal,
      closestGoal,
      remainingToSave,
      insights,
      globalProgress: totalTarget > 0 ? Math.min(100, (activeGoalsSaved / totalTarget) * 100) : 0,
    };
  }, [transactions, goals, autoDeposits, isLoaded, activeGoalsSaved, totalTarget, currency]);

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
        name:
          days > 30 ? format(date, 'MMM yyyy', { locale: fr }) : format(date, 'd MMM', { locale: fr }),
        value: Math.max(0, balanceAtDate),
      });
    }
    return days > 30 ? data.filter((_, idx) => idx % 30 === 0) : data;
  }, [transactions, timeRange, isLoaded]);

  /* ---------- Chargement ---------- */
  if (!isLoaded || !intelligence) {
    return (
      <div className="min-h-[100dvh] space-y-4 bg-background px-4 pt-24">
        <div className="skeleton h-9 w-56" />
        <div className="skeleton h-[250px] rounded-[24px]" />
        <div className="skeleton h-20 rounded-[24px]" />
        <div className="skeleton h-40 rounded-[24px]" />
      </div>
    );
  }

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);
  const todayRaw = format(new Date(), 'EEEE d MMMM', { locale: fr });
  const today = todayRaw.charAt(0).toUpperCase() + todayRaw.slice(1);

  const rangeDelta =
    chartData.length > 1 ? chartData[chartData.length - 1].value - chartData[0].value : 0;
  const perfUp = (intelligence.perfDelta ?? 0) >= 0;

  const gamification = [
    { label: 'Série', value: `${userStats.streak} j`, icon: Flame, color: '#FF9500' },
    { label: 'Niveau', value: `${userStats.level}`, icon: Trophy, color: '#168FFF' },
    { label: 'Points XP', value: fmt(userStats.xp), icon: Star, color: '#FFCC00' },
  ];

  return (
    <div
      className="pb-tabbar relative min-h-[100dvh] w-full overflow-x-hidden bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      {/* ---------- BARRE DE NAVIGATION ---------- */}
      <NavBar
        title="Tableau de bord"
        scrolled={scrolled}
        rightItem={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                haptic('light');
                router.push('/calendar');
              }}
              aria-label="Calendrier"
              className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary"
            >
              <Calendar size={17} strokeWidth={2} />
            </button>
            <button
              type="button"
              onClick={togglePrivacy}
              aria-pressed={isPrivacyActive}
              aria-label={isPrivacyActive ? 'Afficher les montants' : 'Masquer les montants'}
              className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary"
            >
              {isPrivacyActive ? <EyeOff size={17} strokeWidth={2} /> : <Eye size={17} strokeWidth={2} />}
            </button>
          </div>
        }
      />

      <main className="stagger mx-auto w-full max-w-xl space-y-7 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle subtitle={today}>Tableau de bord</LargeTitle>

        {/* ---------- PATRIMOINE ---------- */}
        <section className="hero-card">
          <div className="relative z-10 space-y-5">
            <div>
              <p className="text-[13px] font-medium text-white/70">Patrimoine total</p>
              <div className="mt-1.5 flex items-baseline gap-1.5">
                <span className="text-[44px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                  {isPrivacyActive ? '••••••' : <AnimatedNumber value={activeGoalsSaved} />}
                </span>
                <span className="text-[17px] font-semibold text-white/60">{currency}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-white/70">Progression globale</span>
                <span className="font-semibold tabular-nums">
                  {Math.round(intelligence.globalProgress)} %
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${intelligence.globalProgress}%` }}
                  transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-accent"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-white/15 pt-4">
              <HeroStat label="Objectif" value={`${mask(fmt(totalTarget))} ${currency}`} />
              <HeroStat
                label="Reste à épargner"
                value={`${mask(fmt(intelligence.remainingToSave))} ${currency}`}
              />
              <HeroStat
                label="Total versé"
                value={`${mask(fmt(intelligence.totalDeposits))} ${currency}`}
              />
              <HeroStat
                label="Total retiré"
                value={`${mask(fmt(intelligence.totalWithdrawals))} ${currency}`}
              />
            </div>
          </div>
        </section>

        {/* ---------- ACTIONS RAPIDES ---------- */}
        <section className="grid grid-cols-3 gap-3">
          <ActionButton icon={ArrowUpRight} label="Verser" onClick={() => router.push('/deposit')} active />
          <ActionButton icon={ArrowDownRight} label="Retirer" onClick={() => router.push('/withdraw')} />
          <ActionButton icon={ArrowLeftRight} label="Transférer" onClick={() => router.push('/transfer')} />
        </section>

        {/* ---------- GAMIFICATION ---------- */}
        <section className="card-apple grid grid-cols-3">
          {gamification.map(({ label, value, icon: Icon, color }) => (
            <button
              key={label}
              type="button"
              onClick={() => {
                haptic('light');
                router.push('/challenges');
              }}
              className="row-press flex flex-col items-center gap-1 py-4"
            >
              <Icon
                size={20}
                strokeWidth={2}
                style={{ color }}
                fill={label === 'Série' || label === 'Points XP' ? 'currentColor' : 'none'}
              />
              <span className="text-[17px] font-semibold tabular-nums tracking-[-0.01em]">{value}</span>
              <span className="text-[12px] text-muted-foreground">{label}</span>
            </button>
          ))}
        </section>

        {/* ---------- INSIGHTS ---------- */}
        {intelligence.insights.length > 0 && (
          <section className="space-y-2">
            <SectionTitle>Pour vous</SectionTitle>
            <div className="card-apple">
              {intelligence.insights.map((ins, i, arr) => (
                <InsightRow
                  key={ins.id}
                  insight={ins}
                  mask={mask}
                  isLast={i === arr.length - 1}
                  onOpen={ins.href ? () => router.push(ins.href as string) : undefined}
                />
              ))}
            </div>
          </section>
        )}

        {/* ---------- PROJECTION & INDICATEURS ---------- */}
        <section className="grid grid-cols-2 gap-3">
          <div className="card-apple col-span-2 p-5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-accent text-accent-foreground">
                <Sparkles size={16} strokeWidth={2.2} />
              </span>
              <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Projection fin de mois</h3>
            </div>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-[34px] font-bold leading-none tracking-[-0.025em] tabular-nums">
                {mask(fmt(intelligence.projectedEndOfMonth))}
              </span>
              <span className="text-[15px] font-medium text-muted-foreground">{currency}</span>
            </div>
            <p className="mt-2.5 text-[13px] leading-snug text-muted-foreground">
              {intelligence.autoPlanned > 0 ? (
                <>
                  Dont{' '}
                  <span className="font-semibold text-[#34C759]">
                    +{mask(fmt(intelligence.autoPlanned))} {currency}
                  </span>{' '}
                  de versements programmés, plus votre rythme manuel du mois.
                </>
              ) : (
                'Estimée selon votre rythme manuel du mois. Programmez un versement pour la fiabiliser.'
              )}
            </p>
          </div>

          <div className="card-apple space-y-3 p-5">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              {perfUp ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
              <span className="text-[13px] font-medium">Performance</span>
            </div>
            <div>
              <p
                className={cn(
                  'text-[26px] font-bold leading-none tracking-[-0.02em] tabular-nums',
                  intelligence.perfDelta === null
                    ? 'text-muted-foreground'
                    : perfUp
                    ? 'text-[#34C759]'
                    : 'text-destructive'
                )}
              >
                {intelligence.perfDelta === null
                  ? '—'
                  : `${perfUp ? '+' : ''}${Math.round(intelligence.perfDelta)} %`}
              </p>
              <p className="mt-1.5 text-[13px] text-muted-foreground">vs mois dernier</p>
            </div>
          </div>

          <div className="card-apple space-y-3 p-5">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Calendar size={15} />
              <span className="text-[13px] font-medium">Horizon</span>
            </div>
            <div>
              <p className="truncate text-[20px] font-bold capitalize leading-tight tracking-[-0.015em]">
                {intelligence.forecastedDate}
              </p>
              <p className="mt-1.5 truncate text-[13px] text-muted-foreground">
                {mask(fmt(intelligence.monthlyAverage))} {currency} / mois
              </p>
            </div>
          </div>
        </section>

        {/* ---------- ÉVOLUTION ---------- */}
        <section className="card-apple space-y-4 pt-5">
          <div className="flex items-start justify-between gap-3 px-5">
            <div>
              <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Évolution</h3>
              <p
                className={cn(
                  'mt-0.5 text-[13px] font-medium tabular-nums',
                  rangeDelta >= 0 ? 'text-[#34C759]' : 'text-destructive'
                )}
              >
                {mask(`${rangeDelta >= 0 ? '+' : ''}${fmt(rangeDelta)}`)} {currency}
              </p>
            </div>
            <SegmentedControl
              label="Période"
              options={RANGE_OPTIONS}
              value={timeRange}
              onChange={(v) => setTimeRange(v as TimeRange)}
              className="w-[168px] shrink-0"
            />
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#168FFF" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#168FFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#168FFF"
                  strokeWidth={2.5}
                  fill="url(#chartGrad)"
                  dot={false}
                  activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2.5, fill: '#168FFF' }}
                  animationDuration={1200}
                />
                <XAxis dataKey="name" hide />
                <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                <RechartsTooltip
                  cursor={{ stroke: 'rgba(120,120,128,0.35)', strokeWidth: 1 }}
                  content={({ active, payload }) => {
                    if (active && payload?.length) {
                      return (
                        <div className="liquid-glass rounded-2xl px-3.5 py-2.5">
                          <p className="text-[12px] text-muted-foreground">{payload[0].payload.name}</p>
                          <p className="text-[15px] font-semibold tabular-nums">
                            {mask(fmt(Number(payload[0].value)))} {currency}
                          </p>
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

        {/* ---------- OBJECTIFS ---------- */}
        {(intelligence.bestGoal || intelligence.closestGoal) && (
          <section className="space-y-2">
            <SectionTitle>Objectifs</SectionTitle>
            <div className="card-apple">
              {intelligence.bestGoal && (
                <GoalRow
                  icon={Crown}
                  tint="#168FFF"
                  caption="Meilleur objectif"
                  name={intelligence.bestGoal.name}
                  trailing={`${mask(fmt(intelligence.bestGoal.currentAmount))} ${currency}`}
                  isLast={!intelligence.closestGoal}
                  onClick={() => router.push(`/goal/${intelligence.bestGoal?.id}`)}
                />
              )}
              {intelligence.closestGoal && (
                <GoalRow
                  icon={Target}
                  tint={GREEN}
                  caption="Presque atteint"
                  name={intelligence.closestGoal.name}
                  trailing={`${Math.round(
                    (intelligence.closestGoal.currentAmount / intelligence.closestGoal.targetAmount) * 100
                  )} %`}
                  trailingClass="text-[#34C759]"
                  progress={
                    (intelligence.closestGoal.currentAmount / intelligence.closestGoal.targetAmount) * 100
                  }
                  isLast
                  onClick={() => router.push(`/goal/${intelligence.closestGoal?.id}`)}
                />
              )}
            </div>
          </section>
        )}

        {/* ---------- ACTIVITÉ ---------- */}
        <section className="space-y-2">
          <div className="flex items-baseline justify-between px-1">
            <SectionTitle>Activité récente</SectionTitle>
            <button
              type="button"
              onClick={() => router.push('/history')}
              className="text-[15px] font-medium text-primary transition-opacity active:opacity-40"
            >
              Tout voir
            </button>
          </div>

          <div className="card-apple">
            {transactions.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title="Aucun mouvement"
                description="Vos versements et retraits apparaîtront ici."
              />
            ) : (
              transactions.slice(0, 4).map((t, i, arr) => {
                const isPos = t.amount > 0;
                const isTransfer = t.type === 'transfer';

                return (
                  <div key={t.id} className="relative flex items-center gap-3 px-4 py-3">
                    <span
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white',
                        isTransfer ? 'bg-primary' : isPos ? 'bg-[#34C759]' : 'bg-destructive'
                      )}
                    >
                      {isTransfer ? (
                        <ArrowLeftRight size={16} strokeWidth={2.2} />
                      ) : isPos ? (
                        <ArrowUpRight size={16} strokeWidth={2.2} />
                      ) : (
                        <ArrowDownRight size={16} strokeWidth={2.2} />
                      )}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[17px] leading-tight tracking-[-0.01em]">{t.goalName}</p>
                      <p className="mt-0.5 truncate text-[13px] text-muted-foreground">
                        {format(t.timestamp, 'd MMM, HH:mm', { locale: fr })}
                        {isTransfer && t.otherGoalName ? ` · depuis ${t.otherGoalName}` : ''}
                        {t.type === 'auto' ? ' · automatique' : ''}
                      </p>
                    </div>

                    <p
                      className={cn(
                        'text-[17px] font-semibold tabular-nums tracking-[-0.01em]',
                        isPos && !isTransfer ? 'text-[#34C759]' : 'text-foreground'
                      )}
                    >
                      {mask(`${isPos ? '+' : ''}${fmt(t.amount)}`)}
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
      </main>

      <NavigationDock />
    </div>
  );
}

/* =========================================================
   COMPOSANTS
   ========================================================= */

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

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="px-1 text-[22px] font-bold tracking-[-0.018em]">{children}</h2>;
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[12px] text-white/60">{label}</p>
      <p className="mt-0.5 truncate text-[16px] font-semibold tabular-nums tracking-[-0.01em]">
        {value}
      </p>
    </div>
  );
}

function ActionButton({
  icon: Icon,
  label,
  onClick,
  active = false,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        haptic('light');
        onClick();
      }}
      className="press flex flex-col items-center gap-2"
    >
      <span
        className={cn(
          'flex h-[56px] w-[56px] items-center justify-center rounded-full transition-colors',
          active
            ? 'bg-primary text-primary-foreground shadow-[inset_0_0.5px_0_rgba(255,255,255,0.35)]'
            : 'bg-card text-primary shadow-apple'
        )}
      >
        <Icon size={22} strokeWidth={2.2} />
      </span>
      <span className="text-[13px] font-medium tracking-[-0.005em]">{label}</span>
    </button>
  );
}

function InsightRow({
  insight,
  mask,
  isLast,
  onOpen,
}: {
  insight: Insight;
  mask: (v: string) => string;
  isLast: boolean;
  onOpen?: () => void;
}) {
  const Icon = insight.icon;
  const Tag = onOpen ? 'button' : 'div';

  return (
    <Tag
      {...(onOpen
        ? {
            type: 'button' as const,
            onClick: () => {
              haptic('light');
              onOpen();
            },
          }
        : {})}
      className={cn('relative flex w-full items-start gap-3 px-4 py-3 text-left', onOpen && 'row-press')}
    >
      <span
        className="mt-0.5 flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-[10px] text-white"
        style={{ backgroundColor: TONE_COLOR[insight.tone] }}
      >
        <Icon size={17} strokeWidth={2.2} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-tight tracking-[-0.01em]">
          {insight.title}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">
          {insight.desc(mask)}
        </span>
      </span>

      {onOpen && (
        <ChevronRight size={15} strokeWidth={2.6} className="mt-2 shrink-0 text-muted-foreground/50" />
      )}

      {!isLast && (
        <span
          aria-hidden
          className="absolute bottom-0 left-[60px] right-0 h-[0.5px] bg-[var(--separator)]"
        />
      )}
    </Tag>
  );
}

function GoalRow({
  icon: Icon,
  tint,
  caption,
  name,
  trailing,
  trailingClass,
  progress,
  isLast,
  onClick,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  tint: string;
  caption: string;
  name: string;
  trailing: string;
  trailingClass?: string;
  progress?: number;
  isLast?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        haptic('light');
        onClick();
      }}
      className="row-press relative flex w-full items-center gap-3 px-4 py-3 text-left"
    >
      <span
        className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] text-white"
        style={{ backgroundColor: tint }}
      >
        <Icon size={18} strokeWidth={2.2} />
      </span>

      <span className="min-w-0 flex-1">
        <span className="block text-[13px] text-muted-foreground">{caption}</span>
        <span className="block truncate text-[17px] leading-tight tracking-[-0.01em]">{name}</span>
        {progress !== undefined && (
          <span className="mt-2 block h-1 w-full overflow-hidden rounded-full bg-[var(--fill)]">
            <span
              className="block h-full rounded-full"
              style={{ width: `${Math.min(100, progress)}%`, backgroundColor: tint }}
            />
          </span>
        )}
      </span>

      <span className={cn('text-[17px] font-semibold tabular-nums tracking-[-0.01em]', trailingClass)}>
        {trailing}
      </span>
      <ChevronRight size={15} strokeWidth={2.6} className="shrink-0 text-muted-foreground/50" />

      {!isLast && (
        <span
          aria-hidden
          className="absolute bottom-0 left-[62px] right-0 h-[0.5px] bg-[var(--separator)]"
        />
      )}
    </button>
  );
}