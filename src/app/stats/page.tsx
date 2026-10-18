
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
    <div className="ios-glass min-w-0 rounded-[1.8rem] border border-neutral-100 p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-2">
        <p className="text-[8px] font-black uppercase tracking-widest text-neutral-400">
          {label}
        </p>
        <div className={cn("rounded-xl p-1.5", accentStyles[accent])}>
          <Icon size={14} aria-hidden="true" />
        </div>
      </div>

      <p className="break-words text-xl font-[1000] tracking-tighter tabular-nums text-neutral-900">
        {value}
      </p>

      <p className="mt-1 text-[8px] font-bold text-neutral-300 uppercase tracking-widest">{description}</p>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex min-h-56 flex-col items-center justify-center px-5 py-10 text-center">
      <div className="mb-4 rounded-3xl bg-orange-500/10 p-4 text-orange-500">
        <BarChart3 size={28} aria-hidden="true" />
      </div>
      <h3 className="text-sm font-black uppercase tracking-widest text-neutral-900">Pas encore de données</h3>
      <p className="mt-2 max-w-xs text-xs font-medium text-neutral-400">
        Crée un objectif d’épargne et ajoute tes premiers versements pour voir tes résultats.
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
    <div className="ios-glass-strong max-w-56 rounded-2xl border border-neutral-100 p-3 shadow-2xl">
      <p className="mb-1 truncate text-[10px] font-black uppercase tracking-widest text-neutral-400">
        {item.payload?.fullName ?? 'Épargne'}
      </p>
      <p className="text-sm font-[1000] tracking-tighter tabular-nums text-neutral-900">{formatMoney(value)}</p>
    </div>
  );
}

import { cn } from '@/lib/utils';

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
        name: goal.name.length > 8
          ? `${goal.name.slice(0, 7)}…`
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
      <div className="space-y-4 animate-pulse pt-4">
        <div className="h-10 w-48 rounded-xl bg-muted" />
        <div className="h-40 rounded-[2.2rem] bg-muted" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-28 rounded-[1.8rem] bg-muted" />
          <div className="h-28 rounded-[1.8rem] bg-muted" />
        </div>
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
      className="mx-auto w-full max-w-5xl space-y-6 pb-24"
    >
      {/* Header Compact Style Apple */}
      <header className="flex items-center justify-between px-1 pt-2">
        <div className="flex flex-col">
          <h1 className="text-xl sm:text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">
            ANALYSES<span className="text-orange-500">.</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-[1000] text-neutral-900 tabular-nums leading-none">{stats.totalGoals}</p>
            <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest leading-none">cibles</p>
          </div>
          <div className="h-9 w-9 rounded-xl bg-white border border-neutral-100 shadow-sm flex items-center justify-center">
             <BarChart3 className="h-4 w-4 text-orange-500" />
          </div>
        </div>
      </header>

      {stats.totalGoals === 0 ? (
        <section className="rounded-[2.2rem] border border-dashed border-neutral-200 bg-neutral-50/50 py-16 text-center">
          <EmptyState />
        </section>
      ) : (
        <>
          <section
            aria-label="Résumé de l’épargne"
            className="relative overflow-hidden rounded-[2.2rem] bg-white border border-neutral-100 p-5 text-neutral-900 shadow-xl shadow-neutral-200/40"
          >
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-orange-500/10 blur-[60px]" />
            
            <div className="relative space-y-4">
              <div className="flex justify-between items-end">
                <div className="space-y-0.5">
                  <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400">Capital Global</p>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-[1000] tracking-tighter tabular-nums">{formatMoney(stats.safeSaved).split(' ')[0]}</span>
                    <span className="text-[9px] font-black text-orange-500 uppercase tracking-widest">F</span>
                  </div>
                </div>
                <div className="text-right pb-1">
                  <div className="flex flex-col items-end">
                    <span className="text-base font-[1000] text-orange-500 tabular-nums leading-none">{Math.round(stats.progress)}%</span>
                    <span className="text-[7px] font-black text-neutral-400 uppercase tracking-[0.2em]">Atteint</span>
                  </div>
                </div>
              </div>

              <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden p-[1px]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stats.progress}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-200"
                  transition={{ duration: 1, ease: [0.23, 1, 0.32, 1] }}
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-3">
                  <div className="space-y-0.5">
                    <p className="text-[7px] font-black text-neutral-400 uppercase tracking-[0.2em]">Objectif total</p>
                    <p className="text-[10px] font-bold tracking-tight text-neutral-600 tabular-nums">{formatMoney(stats.safeTarget)}</p>
                  </div>
                  <div className="h-4 w-px bg-neutral-100" />
                  <div className="space-y-0.5">
                    <p className="text-[7px] font-black text-neutral-400 uppercase tracking-[0.2em]">Restant</p>
                    <p className="text-[10px] font-bold tracking-tight text-orange-600 tabular-nums">{formatMoney(stats.remaining)}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section
            aria-label="Indicateurs clés"
            className="grid grid-cols-2 gap-3"
          >
            <StatCard
              label="À économiser"
              value={formatMoney(stats.remaining)}
              description="Reste à financer"
              icon={Target}
              accent="orange"
            />
            <StatCard
              label="Performance"
              value={formatPercent(stats.progress)}
              description="Progression totale"
              icon={TrendingUp}
              accent="orange"
            />
            <StatCard
              label="Cible moyenne"
              value={formatMoney(stats.averageTarget)}
              description="Par projet"
              icon={CircleDollarSign}
            />
            <StatCard
              label="Succès"
              value={`${stats.completed}`}
              description="Cibles atteintes"
              icon={CheckCircle2}
              accent="green"
            />
          </section>

          <Card variant="glass" className="overflow-hidden rounded-[2.2rem] border-none shadow-sm bg-white">
            <CardHeader className="pb-0 pt-6">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="text-base font-[1000] tracking-tighter uppercase leading-none">Répartition</h2>
                  <div className="h-1 w-5 bg-orange-500 rounded-full" />
                </div>
                <div className="h-8 w-8 rounded-xl bg-orange-50 flex items-center justify-center">
                  <BarChart3 className="h-4 w-4 text-orange-500" />
                </div>
              </div>
            </CardHeader>

            {stats.chartData.length > 0 ? (
              <div className="h-56 w-full px-2 pb-4 pt-6">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.chartData}
                    margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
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
                      opacity={0.3}
                    />

                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 9, fontWeight: 'bold', fill: '#94a3b8' }}
                      tickMargin={10}
                      interval={0}
                    />

                    <YAxis hide domain={[0, 'auto']} />

                    <Tooltip
                      cursor={{ fill: 'rgba(0,0,0,0.02)' }}
                      content={<CustomTooltip />}
                    />

                    <Bar
                      dataKey="amount"
                      name="Épargne"
                      radius={[6, 6, 2, 2]}
                      maxBarSize={32}
                    >
                      {stats.chartData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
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
        </>
      )}
    </motion.main>
  );
}
