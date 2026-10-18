
'use client';

import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  CircleDollarSign,
  Target,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { useSavingsGoals } from '@/lib/savings-store';

const ORANGE = '#FF9500';
const GREEN = '#22C55E';

const formatMoney = (value: number) =>
  `${Math.round(Number.isFinite(value) ? value : 0).toLocaleString('fr-FR')} F`;

const formatPercent = (value: number) =>
  `${Math.round(Number.isFinite(value) ? value : 0)} %`;

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  accent = 'orange',
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ElementType;
  accent?: 'orange' | 'green' | 'neutral';
}) {
  const accentStyles = {
    orange: 'bg-orange-500/10 text-orange-500',
    green: 'bg-emerald-500/10 text-emerald-500',
    neutral: 'bg-muted text-muted-foreground',
  };

  return (
    <div className="ios-glass min-w-0 rounded-3xl border border-white/40 p-4 shadow-sm dark:border-white/[0.08]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <span className={`rounded-xl p-2 ${accentStyles[accent]}`}>
          <Icon size={16} aria-hidden="true" />
        </span>
      </div>

      <p className="break-words text-xl font-black tracking-tight tabular-nums sm:text-2xl">
        {value}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center px-5 py-10 text-center">
      <div className="mb-4 rounded-2xl bg-orange-500/10 p-4 text-orange-500">
        <BarChart3 size={28} aria-hidden="true" />
      </div>
      <h3 className="font-bold">Pas encore de statistiques</h3>
      <p className="mt-2 max-w-xs text-sm text-muted-foreground">
        Crée un objectif d’épargne et ajoute tes premiers versements pour voir
        apparaître tes résultats ici.
      </p>
    </div>
  );
}

function CustomTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ value?: number; payload?: { fullName?: string } }>;
}) {
  if (!active || !payload?.length) return null;

  const item = payload[0];
  const value = Number(item.value ?? 0);

  return (
    <div className="ios-glass-strong max-w-56 rounded-2xl border border-white/30 p-3 shadow-xl">
      <p className="mb-1 truncate text-xs font-semibold text-muted-foreground">
        {item.payload?.fullName ?? 'Épargne'}
      </p>
      <p className="text-sm font-black tabular-nums">{formatMoney(value)}</p>
    </div>
  );
}

export default function StatsPage() {
  const { goals, totalSaved, totalTarget, isLoaded } = useSavingsGoals();
  const shouldReduceMotion = useReducedMotion();

  const stats = useMemo(() => {
    const safeSaved = Number.isFinite(totalSaved) ? Math.max(0, totalSaved) : 0;
    const safeTarget = Number.isFinite(totalTarget) ? Math.max(0, totalTarget) : 0;
    const validGoals = goals.filter(
      (goal) =>
        Number.isFinite(goal.currentAmount) &&
        Number.isFinite(goal.targetAmount),
    );

    const completed = validGoals.filter(
      (goal) => goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount,
    ).length;

    const remaining = Math.max(0, safeTarget - safeSaved);
    const progress = safeTarget > 0
      ? Math.min(100, (safeSaved / safeTarget) * 100)
      : 0;

    const averageTarget = validGoals.length > 0
      ? validGoals.reduce((sum, goal) => sum + Math.max(0, goal.targetAmount), 0) /
        validGoals.length
      : 0;

    const chartData = validGoals
      .map((goal) => ({
        name: goal.name.length > 10
          ? `${goal.name.slice(0, 9)}…`
          : goal.name,
        fullName: goal.name,
        amount: Math.max(0, goal.currentAmount),
        color:
          goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount
            ? GREEN
            : ORANGE,
      }))
      .sort((a, b) => b.amount - a.amount);

    return {
      safeSaved,
      safeTarget,
      remaining,
      progress,
      averageTarget,
      completed,
      totalGoals: goals.length,
      chartData,
    };
  }, [goals, totalSaved, totalTarget]);

  if (!isLoaded) {
    return (
      <div className="space-y-4 animate-pulse" aria-label="Chargement des statistiques">
        <div className="h-36 rounded-3xl bg-muted" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-28 rounded-3xl bg-muted" />
          <div className="h-28 rounded-3xl bg-muted" />
        </div>
        <div className="h-64 rounded-3xl bg-muted" />
      </div>
    );
  }

  const animationProps = shouldReduceMotion
    ? {}
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.25 },
      };

  return (
    <motion.main
      {...animationProps}
      className="mx-auto w-full max-w-5xl space-y-5 pb-8"
    >
      <header className="flex items-center gap-3 px-1">
        <div className="rounded-2xl bg-orange-500/10 p-3 text-orange-500">
          <BarChart3 size={23} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
            Statistiques
          </h1>
          <p className="text-sm text-muted-foreground">
            Analyse de tes objectifs d’épargne
          </p>
        </div>
      </header>

      {stats.totalGoals === 0 ? (
        <Card variant="glass" className="overflow-hidden rounded-3xl border-none shadow-sm">
          <EmptyState />
        </Card>
      ) : (
        <>
          <section
            aria-label="Résumé de l’épargne"
            className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-orange-500 via-orange-500 to-amber-600 p-5 text-white shadow-lg shadow-orange-500/15 sm:p-7"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full border-[28px] border-white/[0.08]"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-20 -left-12 h-40 w-40 rounded-full bg-white/[0.07] blur-2xl"
            />

            <div className="relative">
              <div className="flex items-center gap-2 text-sm font-medium text-white/85">
                <Wallet size={17} aria-hidden="true" />
                Total actuellement épargné
              </div>

              <p className="mt-3 break-words text-3xl font-black tracking-tight tabular-nums sm:text-4xl">
                {formatMoney(stats.safeSaved)}
              </p>

              <div className="mt-6 flex items-end justify-between gap-3">
                <div>
                  <p className="text-xs text-white/75">Objectif global</p>
                  <p className="mt-1 text-sm font-bold tabular-nums">
                    {formatMoney(stats.safeTarget)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black tabular-nums">
                    {formatPercent(stats.progress)}
                  </p>
                  <p className="text-xs text-white/75">atteint</p>
                </div>
              </div>

              <div
                className="mt-4 h-2.5 overflow-hidden rounded-full bg-black/15"
                role="progressbar"
                aria-label="Progression globale"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(stats.progress)}
              >
                <div
                  className="h-full rounded-full bg-white transition-[width] duration-500 motion-reduce:transition-none"
                  style={{ width: `${stats.progress}%` }}
                />
              </div>
            </div>
          </section>

          <section
            aria-label="Indicateurs clés"
            className="grid grid-cols-2 gap-3 lg:grid-cols-4"
          >
            <StatCard
              label="À économiser"
              value={formatMoney(stats.remaining)}
              description="Pour atteindre tes cibles"
              icon={Target}
              accent="orange"
            />
            <StatCard
              label="Cible moyenne"
              value={formatMoney(stats.averageTarget)}
              description="Par objectif valide"
              icon={CircleDollarSign}
            />
            <StatCard
              label="Objectifs atteints"
              value={`${stats.completed}/${stats.totalGoals}`}
              description="Cibles entièrement financées"
              icon={CheckCircle2}
              accent="green"
            />
            <StatCard
              label="Progression"
              value={formatPercent(stats.progress)}
              description="Sur l’ensemble des cibles"
              icon={TrendingUp}
              accent="orange"
            />
          </section>

          <Card variant="glass" className="overflow-hidden rounded-3xl border-none shadow-sm">
            <CardHeader className="pb-0">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-black tracking-tight">
                    Répartition de l’épargne
                  </CardTitle>
                  <CardDescription className="mt-1 text-xs">
                    Comparaison des montants par projet
                  </CardDescription>
                </div>
                <div className="rounded-xl bg-orange-500/10 p-2.5 text-orange-500">
                  <BarChart3 size={19} aria-hidden="true" />
                </div>
              </div>
            </CardHeader>

            {stats.chartData.length > 0 ? (
              <div className="h-64 w-full px-2 pb-4 pt-6 sm:h-72 sm:px-5">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.chartData}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                    accessibilityLayer
                  >
                    <defs>
                      <linearGradient id="savingsBarGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FFB340" />
                        <stop offset="100%" stopColor={ORANGE} />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke="hsl(var(--border))"
                      strokeDasharray="4 5"
                      vertical={false}
                      opacity={0.55}
                    />

                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                      tickMargin={10}
                      interval={0}
                    />

                    <YAxis hide domain={[0, 'auto']} />

                    <Tooltip
                      cursor={{ fill: 'hsl(var(--muted) / 0.45)' }}
                      content={<CustomTooltip />}
                    />

                    <Bar
                      dataKey="amount"
                      name="Épargne"
                      radius={[7, 7, 2, 2]}
                      maxBarSize={42}
                      fill="url(#savingsBarGradient)"
                    >
                      {stats.chartData.map((entry) => (
                        <Cell
                          key={entry.fullName}
                          fill={entry.color === GREEN ? GREEN : 'url(#savingsBarGradient)'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState />
            )}
          </Card>

          <Card variant="glass" className="rounded-3xl border-none shadow-sm">
            <CardHeader>
              <CardTitle className="text-base font-black tracking-tight">
                Détail par objectif
              </CardTitle>
              <CardDescription className="text-xs">
                Du montant épargné le plus élevé au plus faible
              </CardDescription>
            </CardHeader>

            <div className="space-y-4 px-4 pb-5 sm:px-6">
              {stats.chartData.map((goal, index) => {
                const originalGoal = goals.find((item) => item.name === goal.fullName);
                const target = originalGoal && Number.isFinite(originalGoal.targetAmount)
                  ? Math.max(0, originalGoal.targetAmount)
                  : 0;
                const progress = target > 0
                  ? Math.min(100, Math.max(0, (goal.amount / target) * 100))
                  : 0;
                const completed = target > 0 && goal.amount >= target;

                return (
                  <div key={`${goal.fullName}-${index}`} className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="break-words text-sm font-bold">
                          {goal.fullName}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Cible : {formatMoney(target)}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-black tabular-nums">
                          {formatMoney(goal.amount)}
                        </p>
                        <p className={`text-xs font-semibold ${completed ? 'text-emerald-500' : 'text-muted-foreground'}`}>
                          {completed ? 'Objectif atteint' : formatPercent(progress)}
                        </p>
                      </div>
                    </div>

                    <div
                      className="h-2 overflow-hidden rounded-full bg-muted"
                      role="progressbar"
                      aria-label={`Progression de ${goal.fullName}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(progress)}
                    >
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${completed ? 'bg-emerald-500' : 'bg-orange-500'}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}
    </motion.main>
  );
}
