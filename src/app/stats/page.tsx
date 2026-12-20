'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Share2,
  TrendingUp,
  PieChart as PieIcon,
  BarChart3,
  Sparkles,
  Info,
  Zap,
  Clock,
  Trophy,
  History,
  ArrowDownUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';
import { useRouter } from 'next/navigation';
import {
  format,
  subDays,
  subMonths,
  startOfDay,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  subYears,
  addMonths,
  isWithinInterval,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';
import { Slider } from '@/components/ui/slider';
import { useToast } from '@/hooks/use-toast';
import {
  IOS_FONT,
  haptic,
  NavBar,
  LargeTitle,
  SegmentedControl,
  EmptyState,
  useScrolled,
} from '@/components/ios-ui';

/* =========================================================
   ANALYSES — iOS 27
   Évolution, flux, répartitions, moyennes, records, simulateur.
   ========================================================= */

type TimeRange = '7D' | '30D' | '12M';

const RANGE_OPTIONS = [
  { value: '7D', label: '7 j' },
  { value: '30D', label: '30 j' },
  { value: '12M', label: '12 m' },
] as const;

const PALETTE = ['hsl(var(--primary))', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#5AC8FA', '#FF2D55'];
const AXIS_TICK = { fontSize: 11, fill: '#8E8E93' };

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

export default function StatsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useScrolled(40);
  const { goals, transactions, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();

  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [effortBoost, setEffortBoost] = useState([0]);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  /* ---------- 1. Évolution du patrimoine ---------- */
  const evolutionData = useMemo(() => {
    if (!isLoaded) return [];
    const now = new Date();
    const balanceAt = (ts: number) =>
      transactions.filter((t) => t.timestamp <= ts).reduce((s, t) => s + t.amount, 0);

    if (timeRange === '12M') {
      return Array.from({ length: 12 }, (_, k) => {
        const month = subMonths(now, 11 - k);
        const end = k === 11 ? now.getTime() : endOfMonth(month).getTime();
        return { name: format(month, 'MMM', { locale: fr }), value: Math.max(0, balanceAt(end)) };
      });
    }

    const days = timeRange === '7D' ? 7 : 30;
    return Array.from({ length: days + 1 }, (_, k) => {
      const date = subDays(now, days - k);
      const dayEnd = startOfDay(date).getTime() + 24 * 60 * 60 * 1000 - 1;
      return { name: format(date, 'd MMM', { locale: fr }), value: Math.max(0, balanceAt(dayEnd)) };
    });
  }, [transactions, timeRange, isLoaded]);

  /* ---------- 2. Dépôts vs retraits sur 6 mois ---------- */
  const flowsData = useMemo(() => {
    if (!isLoaded) return [];
    const now = new Date();
    return Array.from({ length: 6 }, (_, k) => {
      const month = subMonths(now, 5 - k);
      const interval = { start: startOfMonth(month), end: endOfMonth(month) };
      let deposits = 0;
      let withdrawals = 0;
      transactions.forEach((t) => {
        if (t.type === 'transfer' || !isWithinInterval(new Date(t.timestamp), interval)) return;
        if (t.amount > 0) deposits += t.amount;
        else withdrawals += Math.abs(t.amount);
      });
      return { name: format(month, 'MMM', { locale: fr }), deposits, withdrawals };
    });
  }, [transactions, isLoaded]);

  /* ---------- 3. Répartitions ---------- */
  const categoryData = useMemo(() => {
    const map: Record<string, number> = {};
    goals.forEach((g) => {
      map[g.category] = (map[g.category] || 0) + g.currentAmount;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .filter((d) => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [goals]);

  const goalDistribution = useMemo(
    () =>
      goals
        .filter((g) => g.currentAmount > 0)
        .map((g) => ({ name: g.name, value: g.currentAmount }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 5),
    [goals]
  );

  /* ---------- 4. Moyennes, record, comparaison annuelle ---------- */
  const metrics = useMemo(() => {
    if (!isLoaded) return null;
    const now = new Date();
    const deposits = transactions.filter((t) => t.amount > 0 && t.type !== 'transfer');
    if (deposits.length === 0) return null;

    const threeMonthsAgo = subMonths(now, 3).getTime();
    const monthlyAvg =
      deposits.filter((t) => t.timestamp >= threeMonthsAgo).reduce((s, t) => s + t.amount, 0) / 3;

    const byMonth = new Map<string, number>();
    deposits.forEach((t) => {
      const key = format(t.timestamp, 'yyyy-MM');
      byMonth.set(key, (byMonth.get(key) || 0) + t.amount);
    });
    const [bestKey, bestValue] = Array.from(byMonth.entries()).sort((a, b) => b[1] - a[1])[0];

    const thisYear = { start: startOfYear(now), end: endOfYear(now) };
    const lastYear = { start: startOfYear(subYears(now, 1)), end: endOfYear(subYears(now, 1)) };
    const sumIn = (interval: { start: Date; end: Date }) =>
      deposits
        .filter((t) => isWithinInterval(new Date(t.timestamp), interval))
        .reduce((s, t) => s + t.amount, 0);
    const thisYearTotal = sumIn(thisYear);
    const lastYearTotal = sumIn(lastYear);

    return {
      monthlyAvg,
      weeklyAvg: (monthlyAvg * 12) / 52,
      dailyAvg: monthlyAvg / 30,
      bestValue,
      bestLabel: format(new Date(`${bestKey}-01T00:00:00`), 'MMMM yyyy', { locale: fr }),
      thisYearTotal,
      yearDelta: lastYearTotal > 0 ? ((thisYearTotal - lastYearTotal) / lastYearTotal) * 100 : null,
    };
  }, [transactions, isLoaded]);

  /* ---------- 5. Simulateur ---------- */
  const simulation = useMemo(() => {
    if (!metrics || metrics.monthlyAvg <= 0 || totalTarget <= 0) return null;
    const remaining = Math.max(0, totalTarget - activeGoalsSaved);
    const boost = 1 + effortBoost[0] / 100;
    const estimatedMonthly = metrics.monthlyAvg * boost;

    const monthsBase = remaining / metrics.monthlyAvg;
    const monthsBoost = remaining / estimatedMonthly;

    return {
      remaining,
      estimatedMonthly,
      annual: estimatedMonthly * 12,
      monthsSaved: Math.max(0, Math.floor(monthsBase - monthsBoost)),
      date: format(addMonths(new Date(), Math.ceil(monthsBoost)), 'MMMM yyyy', { locale: fr }),
    };
  }, [metrics, totalTarget, activeGoalsSaved, effortBoost]);

  const handleShare = async () => {
    haptic('light');
    if (typeof navigator === 'undefined' || !navigator.share) {
      toast({ title: 'Partage indisponible', description: "Ce navigateur ne permet pas le partage." });
      return;
    }
    try {
      await navigator.share({
        title: 'Mes analyses D3 Épargne',
        text: `Capital consolidé : ${fmt(activeGoalsSaved)} ${currency}${
          totalTarget > 0 ? ` (${Math.round((activeGoalsSaved / totalTarget) * 100)} % de l'objectif)` : ''
        }.`,
        url: window.location.href,
      });
    } catch {
      /* partage annulé */
    }
  };

  if (!isLoaded) return null;

  const globalPct = totalTarget > 0 ? Math.min(100, (activeGoalsSaved / totalTarget) * 100) : 0;

  return (
    <div
      className="pb-tabbar relative min-h-[100dvh] w-full bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar
        title="Analyses"
        backLabel="Retour"
        onBack={() => router.back()}
        scrolled={scrolled}
        rightItem={
          <button
            type="button"
            onClick={handleShare}
            aria-label="Partager"
            className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary"
          >
            <Share2 size={16} strokeWidth={2} />
          </button>
        }
      />

      <main className="stagger mx-auto w-full max-w-[640px] space-y-6 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle subtitle="Intelligence patrimoniale">Analyses</LargeTitle>

        {/* ---------- CAPITAL ---------- */}
        <section className="card-apple space-y-5 p-5">
          <div>
            <p className="text-[13px] text-muted-foreground">Capital consolidé</p>
            <p className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-[40px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                {mask(fmt(activeGoalsSaved))}
              </span>
              <span className="text-[17px] font-semibold text-muted-foreground">{currency}</span>
            </p>
          </div>

          <div className="space-y-2">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--fill)]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${globalPct}%` }}
                transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full bg-primary"
              />
            </div>
            <p className="text-[13px] text-muted-foreground">
              {totalTarget > 0
                ? `${Math.round(globalPct)} % de ${mask(fmt(totalTarget))} ${currency}`
                : 'Définissez un objectif pour suivre votre progression.'}
            </p>
          </div>
        </section>

        {/* ---------- ÉVOLUTION ---------- */}
        <section className="card-apple space-y-4 pt-5">
          <div className="flex items-center justify-between gap-3 px-5">
            <SectionLabel icon={TrendingUp} label="Évolution" />
            <SegmentedControl
              label="Période"
              options={RANGE_OPTIONS}
              value={timeRange}
              onChange={setTimeRange}
              className="w-[168px] shrink-0"
            />
          </div>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={evolutionData} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="statsEvolution" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" hide />
                <YAxis hide domain={['dataMin', 'dataMax + 100']} />
                <Tooltip
                  cursor={{ stroke: 'rgba(120,120,128,0.35)', strokeWidth: 1 }}
                  content={<GlassTooltip mask={mask} currency={currency} />}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2.5}
                  fill="url(#statsEvolution)"
                  dot={false}
                  activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2.5, fill: 'hsl(var(--primary))' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* ---------- FLUX ---------- */}
        <section className="card-apple space-y-4 p-5">
          <SectionLabel icon={ArrowDownUp} label="Dépôts et retraits" caption="6 derniers mois" />
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={flowsData} margin={{ top: 4, right: 0, left: 0, bottom: 0 }} barGap={3}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={AXIS_TICK} />
                <YAxis hide />
                <Tooltip
                  cursor={{ fill: 'rgba(120,120,128,0.08)' }}
                  content={<GlassTooltip mask={mask} currency={currency} multi />}
                />
                <Bar dataKey="deposits" name="Dépôts" fill="#34C759" radius={[6, 6, 0, 0]} maxBarSize={18} />
                <Bar dataKey="withdrawals" name="Retraits" fill="#FF9500" radius={[6, 6, 0, 0]} maxBarSize={18} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex gap-4 text-[12px] text-muted-foreground">
            <Legend color="#34C759" label="Dépôts" />
            <Legend color="#FF9500" label="Retraits" />
          </div>
        </section>

        {/* ---------- RÉPARTITIONS ---------- */}
        <section className="card-apple space-y-4 p-5">
          <SectionLabel icon={PieIcon} label="Par catégorie" />
          {categoryData.length === 0 ? (
            <EmptyState icon={PieIcon} title="Rien à répartir" description="Alimentez un coffre pour voir la répartition." />
          ) : (
            <>
              <div className="h-[190px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={82}
                      paddingAngle={4}
                      cornerRadius={6}
                      dataKey="value"
                      stroke="none"
                    >
                      {categoryData.map((_, i) => (
                        <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<GlassTooltip mask={mask} currency={currency} />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2.5">
                {categoryData.map((d, i) => (
                  <div key={d.name} className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-[15px]">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
                      {d.name}
                    </span>
                    <span className="text-[15px] font-semibold tabular-nums">{mask(fmt(d.value))}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <section className="card-apple space-y-4 p-5">
          <SectionLabel icon={BarChart3} label="Top 5 des coffres" />
          {goalDistribution.length === 0 ? (
            <p className="py-6 text-center text-[15px] text-muted-foreground">Aucun coffre alimenté.</p>
          ) : (
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={goalDistribution} layout="vertical" margin={{ left: 0, right: 8 }}>
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    width={86}
                    tick={AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(120,120,128,0.08)' }}
                    content={<GlassTooltip mask={mask} currency={currency} />}
                  />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[0, 8, 8, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* ---------- MOYENNES & RECORDS ---------- */}
        {metrics ? (
          <>
            <section className="card-apple grid grid-cols-3 py-4">
              {[
                { label: 'Par jour', value: metrics.dailyAvg },
                { label: 'Par semaine', value: metrics.weeklyAvg },
                { label: 'Par mois', value: metrics.monthlyAvg },
              ].map(({ label, value }) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <p className="text-[17px] font-semibold tabular-nums tracking-[-0.01em]">{mask(fmt(value))}</p>
                  <p className="text-[12px] text-muted-foreground">{label}</p>
                </div>
              ))}
            </section>
            <p className="-mt-4 px-2 text-center text-[12px] text-muted-foreground">
              Moyennes d'épargne ({currency}) sur les 3 derniers mois
            </p>

            <section className="grid grid-cols-2 gap-3">
              <RecordCard
                icon={Trophy}
                tint="#FF9500"
                label="Meilleur mois"
                value={`${mask(fmt(metrics.bestValue))} ${currency}`}
                caption={metrics.bestLabel}
              />
              <RecordCard
                icon={History}
                tint="#168FFF"
                label="Cette année"
                value={`${mask(fmt(metrics.thisYearTotal))} ${currency}`}
                caption={
                  metrics.yearDelta === null
                    ? "Pas d'année précédente"
                    : `${metrics.yearDelta >= 0 ? '+' : ''}${Math.round(metrics.yearDelta)} % vs ${new Date().getFullYear() - 1}`
                }
                captionClass={
                  metrics.yearDelta === null
                    ? undefined
                    : metrics.yearDelta >= 0
                    ? 'text-[#34C759]'
                    : 'text-destructive'
                }
              />
            </section>
          </>
        ) : (
          <section className="card-apple">
            <EmptyState
              icon={History}
              title="Pas encore de statistiques"
              description="Effectuez quelques versements pour voir vos moyennes et vos records."
            />
          </section>
        )}

        {/* ---------- SIMULATEUR ---------- */}
        <section className="card-apple space-y-5 p-5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-accent text-accent-foreground">
              <Sparkles size={16} strokeWidth={2.2} />
            </span>
            <div>
              <h3 className="text-[17px] font-semibold leading-tight tracking-[-0.01em]">Simulateur</h3>
              <p className="text-[13px] text-muted-foreground">Et si vous épargniez davantage ?</p>
            </div>
          </div>

          {simulation ? (
            <>
              <div className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="text-[15px] text-muted-foreground">Effort supplémentaire</span>
                  <span className="text-[17px] font-semibold tabular-nums text-primary">+{effortBoost[0]} %</span>
                </div>
                <Slider
                  value={effortBoost}
                  onValueChange={(v) => {
                    haptic('selection');
                    setEffortBoost(v);
                  }}
                  max={200}
                  step={5}
                  aria-label="Effort supplémentaire"
                />
              </div>

              <div className="space-y-1 rounded-2xl bg-[var(--fill-secondary)] p-4">
                <p className="text-[13px] text-muted-foreground">Objectifs atteints en</p>
                <p className="flex items-center gap-2 text-[22px] font-bold capitalize tracking-[-0.018em]">
                  <Clock size={18} className="text-primary" />
                  {simulation.date}
                </p>
                <p className="text-[13px] text-muted-foreground">
                  Avec {mask(fmt(simulation.estimatedMonthly))} {currency} par mois, soit{' '}
                  {mask(fmt(simulation.annual))} {currency} sur un an.
                </p>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-primary/[0.08] p-4">
                <Zap size={18} className="mt-0.5 shrink-0 text-primary" />
                <p className="text-[14px] leading-relaxed">
                  {simulation.monthsSaved > 0
                    ? `Vous gagneriez environ ${simulation.monthsSaved} mois sur votre rythme actuel.`
                    : "Augmentez l'effort avec le curseur pour voir le temps gagné."}
                </p>
              </div>
            </>
          ) : (
            <p className="py-2 text-center text-[15px] text-muted-foreground">
              Définissez un objectif et effectuez des versements pour lancer une simulation.
            </p>
          )}
        </section>

        {metrics && (
          <section className="flex items-start gap-3 rounded-2xl bg-[var(--fill-secondary)] p-4">
            <Info size={18} className="mt-0.5 shrink-0 text-primary" />
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              Votre épargne moyenne est de {mask(fmt(metrics.dailyAvg))} {currency} par jour. La régularité compte
              plus que le montant : elle nourrit votre série et vos points d'expérience.
            </p>
          </section>
        )}
      </main>

      <NavigationDock />
    </div>
  );
}

/* =========================================================
   COMPOSANTS
   ========================================================= */

function SectionLabel({
  icon: Icon,
  label,
  caption,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  label: string;
  caption?: string;
}) {
  return (
    <div className="flex items-center gap-2">
      <Icon size={17} className="text-primary" />
      <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{label}</h3>
      {caption && <span className="text-[13px] text-muted-foreground">· {caption}</span>}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {label}
    </span>
  );
}

function RecordCard({
  icon: Icon,
  tint,
  label,
  value,
  caption,
  captionClass,
}: {
  icon: React.ComponentType<{ size?: number }>;
  tint: string;
  label: string;
  value: string;
  caption: string;
  captionClass?: string;
}) {
  return (
    <div className="card-apple space-y-3 p-4">
      <span
        className="flex h-[34px] w-[34px] items-center justify-center rounded-[10px] text-white"
        style={{ backgroundColor: tint }}
      >
        <Icon size={18} />
      </span>
      <div>
        <p className="text-[13px] text-muted-foreground">{label}</p>
        <p className="mt-0.5 truncate text-[18px] font-bold tracking-[-0.02em] tabular-nums">{value}</p>
        <p className={cn('mt-0.5 text-[12px] capitalize text-muted-foreground', captionClass)}>{caption}</p>
      </div>
    </div>
  );
}

/** Infobulle en verre, valable pour les courbes, barres et secteurs. */
function GlassTooltip({
  active,
  payload,
  label,
  mask,
  currency,
  multi,
}: {
  active?: boolean;
  payload?: any[];
  label?: string;
  mask: (v: string) => string;
  currency: string;
  multi?: boolean;
}) {
  if (!active || !payload?.length) return null;
  const title = multi || !payload[0].payload?.name ? label : payload[0].payload.name;

  return (
    <div className="liquid-glass rounded-2xl px-3.5 py-2.5">
      {title && <p className="text-[12px] capitalize text-muted-foreground">{title}</p>}
      {(multi ? payload : [payload[0]]).map((p, i) => (
        <p key={i} className="text-[15px] font-semibold tabular-nums">
          {multi && <span className="mr-1.5 font-normal text-muted-foreground">{p.name}</span>}
          {mask(fmt(Number(p.value)))} {currency}
        </p>
      ))}
    </div>
  );
}