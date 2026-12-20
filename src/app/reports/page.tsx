'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  Share2,
  Printer,
  ChevronLeft,
  ChevronRight,
  Target,
  Trophy,
  Check,
  Info,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  FileText,
} from 'lucide-react';
import {
  format,
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  startOfYear,
  endOfYear,
  isWithinInterval,
  addDays,
  addWeeks,
  addMonths,
  addYears,
  differenceInDays,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { NavigationDock } from '@/components/NavigationDock';
import {
  IOS_FONT,
  haptic,
  NavBar,
  SegmentedControl,
  EmptyState,
  useScrolled,
} from '@/components/ios-ui';

/* =========================================================
   CENTRE DE RAPPORTS — iOS 27
   Bilan, objectifs, défis, flux · navigation par période ·
   comparaison avec la période précédente · impression / partage.
   ========================================================= */

type ReportType = 'summary' | 'goals' | 'challenges' | 'movements';
type Period = 'day' | 'week' | 'month' | 'year';
type Interval = { start: Date; end: Date };

const TYPE_OPTIONS = [
  { value: 'summary', label: 'Bilan' },
  { value: 'goals', label: 'Objectifs' },
  { value: 'challenges', label: 'Défis' },
  { value: 'movements', label: 'Flux' },
] as const;

const PERIOD_OPTIONS = [
  { value: 'day', label: 'Jour' },
  { value: 'week', label: 'Semaine' },
  { value: 'month', label: 'Mois' },
  { value: 'year', label: 'Année' },
] as const;

const REPORT_TITLES: Record<ReportType, string> = {
  summary: 'Bilan de patrimoine',
  goals: 'Suivi des objectifs',
  challenges: 'Suivi des défis',
  movements: 'Analyse des flux',
};

const CHALLENGE_LABELS: Record<string, string> = {
  '30days': 'Défi des 30 jours',
  '52weeks': 'Défi des 52 semaines',
  '100days': 'Défi des 100 jours',
  '365days': 'Défi des 365 jours',
  noWithdraw: 'Défi sans retrait',
};

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

const shiftDate = (period: Period, base: Date, n: number) => {
  switch (period) {
    case 'day': return addDays(base, n);
    case 'week': return addWeeks(base, n);
    case 'month': return addMonths(base, n);
    case 'year': return addYears(base, n);
  }
};

const intervalFor = (period: Period, anchor: Date): Interval => {
  switch (period) {
    case 'day': return { start: startOfDay(anchor), end: endOfDay(anchor) };
    case 'week': return { start: startOfWeek(anchor, { weekStartsOn: 1 }), end: endOfWeek(anchor, { weekStartsOn: 1 }) };
    case 'month': return { start: startOfMonth(anchor), end: endOfMonth(anchor) };
    case 'year': return { start: startOfYear(anchor), end: endOfYear(anchor) };
  }
};

const periodLabel = (period: Period, interval: Interval) => {
  switch (period) {
    case 'day': return format(interval.start, 'EEEE d MMMM yyyy', { locale: fr });
    case 'week':
      return `${format(interval.start, 'd MMM', { locale: fr })} – ${format(interval.end, 'd MMM yyyy', { locale: fr })}`;
    case 'month': return format(interval.start, 'MMMM yyyy', { locale: fr });
    case 'year': return format(interval.start, 'yyyy');
  }
};

type Tx = { amount: number; type: string; timestamp: number };

function summarize(list: Tx[]) {
  const deposits = list.filter((t) => t.amount > 0 && t.type !== 'transfer');
  const withdrawals = list.filter((t) => t.amount < 0 && t.type !== 'transfer');
  const totalDeposits = deposits.reduce((s, t) => s + t.amount, 0);
  const totalWithdrawals = Math.abs(withdrawals.reduce((s, t) => s + t.amount, 0));
  return {
    totalDeposits,
    totalWithdrawals,
    net: totalDeposits - totalWithdrawals,
    biggestDeposit: deposits.reduce((m, t) => Math.max(m, t.amount), 0),
    count: list.length,
  };
}

export default function ReportsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useScrolled();
  const { goals, transactions, challenges, currency, activeGoalsSaved, isLoaded } = useSavingsGoals();

  const [reportType, setReportType] = useState<ReportType>('summary');
  const [period, setPeriod] = useState<Period>('month');
  const [offset, setOffset] = useState(0); // 0 = période en cours, -1 = précédente…

  const reference = useMemo(() => Date.now().toString().slice(-6), []);

  const interval = useMemo(
    () => intervalFor(period, shiftDate(period, new Date(), offset)),
    [period, offset]
  );
  const previousInterval = useMemo(
    () => intervalFor(period, shiftDate(period, new Date(), offset - 1)),
    [period, offset]
  );

  const periodTx = useMemo(
    () => transactions.filter((t) => isWithinInterval(new Date(t.timestamp), interval)),
    [transactions, interval]
  );
  const previousTx = useMemo(
    () => transactions.filter((t) => isWithinInterval(new Date(t.timestamp), previousInterval)),
    [transactions, previousInterval]
  );

  const stats = useMemo(() => summarize(periodTx), [periodTx]);
  const previous = useMemo(() => summarize(previousTx), [previousTx]);

  const depositDelta =
    previous.totalDeposits > 0
      ? ((stats.totalDeposits - previous.totalDeposits) / previous.totalDeposits) * 100
      : null;

  const dailyAverage = useMemo(() => {
    const end = interval.end.getTime() > Date.now() ? new Date() : interval.end;
    const elapsed = Math.max(1, differenceInDays(end, interval.start) + 1);
    return stats.totalDeposits / elapsed;
  }, [interval, stats.totalDeposits]);

  /* Courbe cumulée des flux nets sur la période */
  const chartData = useMemo(() => {
    const buckets = new Map<string, { label: string; value: number }>();
    [...periodTx]
      .filter((t) => t.type !== 'transfer')
      .sort((a, b) => a.timestamp - b.timestamp)
      .forEach((t) => {
        const key =
          period === 'year'
            ? format(t.timestamp, 'yyyy-MM')
            : period === 'day'
            ? format(t.timestamp, 'yyyy-MM-dd HH')
            : format(t.timestamp, 'yyyy-MM-dd');
        const label =
          period === 'year'
            ? format(t.timestamp, 'MMM', { locale: fr })
            : period === 'day'
            ? `${format(t.timestamp, 'HH')}h`
            : format(t.timestamp, 'd MMM', { locale: fr });
        const bucket = buckets.get(key) ?? { label, value: 0 };
        bucket.value += t.amount;
        buckets.set(key, bucket);
      });

    let running = 0;
    return Array.from(buckets.values()).map((b) => {
      running += b.value;
      return { name: b.label, value: running };
    });
  }, [periodTx, period]);

  const sortedGoals = useMemo(
    () =>
      [...goals].sort(
        (a, b) =>
          (b.targetAmount > 0 ? b.currentAmount / b.targetAmount : 0) -
          (a.targetAmount > 0 ? a.currentAmount / a.targetAmount : 0)
      ),
    [goals]
  );

  if (!isLoaded) return null;

  const label = periodLabel(period, interval);

  const handleShare = async () => {
    haptic('light');
    if (typeof navigator === 'undefined' || !navigator.share) {
      toast({
        title: 'Partage indisponible',
        description: "Ce navigateur ne permet pas le partage. Utilisez l'impression.",
      });
      return;
    }
    try {
      await navigator.share({
        title: `Rapport financier · ${label}`,
        text: `Mon bilan D3 Épargne (${label}) : ${fmt(stats.totalDeposits)} ${currency} versés, ${fmt(
          stats.totalWithdrawals
        )} ${currency} retirés.`,
        url: window.location.href,
      });
    } catch {
      /* partage annulé */
    }
  };

  const handlePrint = () => {
    haptic('light');
    window.print();
  };

  const changePeriod = (p: Period) => {
    setPeriod(p);
    setOffset(0);
  };

  return (
    <div
      className="pb-tabbar min-h-[100dvh] bg-background text-foreground print:bg-white print:pb-0"
      style={{ fontFamily: IOS_FONT }}
    >
      <div className="print:hidden">
        <NavBar
          title="Rapports"
          backLabel="Profil"
          onBack={() => router.back()}
          scrolled={scrolled}
          rightItem={
            <button
              type="button"
              onClick={handleShare}
              aria-label="Partager le rapport"
              className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary"
            >
              <Share2 size={16} strokeWidth={2} />
            </button>
          }
        />
      </div>

      <main className="mx-auto w-full max-w-xl space-y-5 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)] print:max-w-none print:pt-0">
        {/* ---------- CONTRÔLES ---------- */}
        <section className="space-y-3 print:hidden">
          <h1 className="px-1 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Rapports</h1>

          <SegmentedControl
            label="Type de rapport"
            options={TYPE_OPTIONS}
            value={reportType}
            onChange={setReportType}
          />
          <SegmentedControl
            label="Période"
            options={PERIOD_OPTIONS}
            value={period}
            onChange={changePeriod}
          />

          <div className="flex items-center justify-between px-1 pt-1">
            <button
              type="button"
              aria-label="Période précédente"
              onClick={() => {
                haptic('selection');
                setOffset((o) => o - 1);
              }}
              className="press flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fill)] text-primary"
            >
              <ChevronLeft size={18} strokeWidth={2.4} />
            </button>
            <p className="text-[17px] font-semibold capitalize tracking-[-0.01em]">{label}</p>
            <button
              type="button"
              aria-label="Période suivante"
              disabled={offset >= 0}
              onClick={() => {
                haptic('selection');
                setOffset((o) => Math.min(0, o + 1));
              }}
              className="press flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fill)] text-primary disabled:opacity-30"
            >
              <ChevronRight size={18} strokeWidth={2.4} />
            </button>
          </div>
        </section>

        {/* ---------- DOCUMENT ---------- */}
        <article className="card-apple space-y-8 p-6 print:rounded-none print:p-0 print:shadow-none">
          {/* En-tête */}
          <header className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[20px] font-bold tracking-[-0.02em]">
                D3 Épargne<span className="text-primary">.</span>
              </p>
              <p className="text-[12px] text-muted-foreground">Rapport financier</p>
            </div>
            <div className="text-right">
              <p className="text-[13px] font-medium">{format(new Date(), 'd MMMM yyyy', { locale: fr })}</p>
              <p className="text-[12px] text-muted-foreground">Réf. D3-{reference}</p>
            </div>
          </header>

          {/* Titre */}
          <div>
            <h2 className="text-[28px] font-bold leading-tight tracking-[-0.02em]">
              {REPORT_TITLES[reportType]}
            </h2>
            <p className="mt-1 text-[15px] capitalize text-muted-foreground">{label}</p>
          </div>

          {/* Chiffres clés */}
          <section className="grid grid-cols-3 gap-3">
            <Figure label="Versé" value={`+${fmt(stats.totalDeposits)}`} unit={currency} tone="positive" />
            <Figure label="Retiré" value={`${stats.totalWithdrawals > 0 ? '−' : ''}${fmt(stats.totalWithdrawals)}`} unit={currency} />
            <Figure
              label="Net"
              value={`${stats.net >= 0 ? '+' : '−'}${fmt(Math.abs(stats.net))}`}
              unit={currency}
              tone={stats.net >= 0 ? 'positive' : 'negative'}
            />
          </section>

          {depositDelta !== null && (
            <p className="-mt-4 text-[13px] text-muted-foreground">
              Versements{' '}
              <span
                className={cn(
                  'font-semibold tabular-nums',
                  depositDelta >= 0 ? 'text-[#34C759]' : 'text-destructive'
                )}
              >
                {depositDelta >= 0 ? '+' : ''}
                {Math.round(depositDelta)} %
              </span>{' '}
              par rapport à la période précédente.
            </p>
          )}

          {/* Courbe */}
          <section className="space-y-3">
            <h3 className="text-[15px] font-semibold tracking-[-0.01em]">Évolution des flux nets</h3>
            {chartData.length > 1 ? (
              <div className="-mx-2 h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="reportGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.25} />
                        <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11, fill: '#8E8E93' }}
                      interval="preserveStartEnd"
                    />
                    <YAxis hide domain={['dataMin', 'dataMax']} />
                    <Tooltip
                      cursor={{ stroke: 'rgba(120,120,128,0.35)', strokeWidth: 1 }}
                      content={({ active, payload }) =>
                        active && payload?.length ? (
                          <div className="liquid-glass rounded-2xl px-3.5 py-2.5">
                            <p className="text-[12px] text-muted-foreground">{payload[0].payload.name}</p>
                            <p className="text-[15px] font-semibold tabular-nums">
                              {fmt(Number(payload[0].value))} {currency}
                            </p>
                          </div>
                        ) : null
                      }
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="hsl(var(--primary))"
                      strokeWidth={2.5}
                      fill="url(#reportGrad)"
                      dot={false}
                      activeDot={{ r: 5, stroke: '#fff', strokeWidth: 2.5, fill: 'hsl(var(--primary))' }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="rounded-2xl bg-[var(--fill-secondary)] px-4 py-6 text-center text-[13px] text-muted-foreground">
                Pas assez de mouvements pour tracer une courbe sur cette période.
              </p>
            )}
          </section>

          {/* ---------- Contenu selon le type ---------- */}
          {reportType === 'summary' && (
            <Block title="État global">
              <Line label="Patrimoine actuel" value={`${fmt(activeGoalsSaved)} ${currency}`} />
              <Line label="Opérations sur la période" value={String(stats.count)} />
              <Line
                label="Variation nette"
                value={`${stats.net >= 0 ? '+' : '−'}${fmt(Math.abs(stats.net))} ${currency}`}
                tone={stats.net >= 0 ? 'positive' : 'negative'}
              />
              <Line label="Épargne moyenne par jour" value={`${fmt(dailyAverage)} ${currency}`} />
              <Line label="Plus gros versement" value={stats.biggestDeposit > 0 ? `${fmt(stats.biggestDeposit)} ${currency}` : '—'} isLast />
            </Block>
          )}

          {reportType === 'goals' && (
            <Block title="Répartition des objectifs">
              {sortedGoals.length === 0 ? (
                <EmptyState icon={Target} title="Aucun objectif" description="Créez un coffre pour le voir apparaître ici." />
              ) : (
                sortedGoals.map((g, i) => {
                  const pct = g.targetAmount > 0 ? Math.min(100, (g.currentAmount / g.targetAmount) * 100) : 0;
                  return (
                    <div key={g.id} className="relative flex items-center gap-3 py-3">
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white"
                        style={{ backgroundColor: g.color || 'hsl(var(--primary))' }}
                      >
                        <Target size={16} strokeWidth={2.2} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-[17px] leading-tight tracking-[-0.01em]">{g.name}</p>
                          <p className="text-[15px] font-semibold tabular-nums">{Math.round(pct)} %</p>
                        </div>
                        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--fill)]">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: g.color || 'hsl(var(--primary))' }}
                          />
                        </div>
                        <p className="mt-1 text-[12px] tabular-nums text-muted-foreground">
                          {fmt(g.currentAmount)} / {fmt(g.targetAmount)} {currency}
                        </p>
                      </div>
                      {i < sortedGoals.length - 1 && <Hairline />}
                    </div>
                  );
                })
              )}
            </Block>
          )}

          {reportType === 'challenges' && (
            <Block title="Défis d'épargne">
              {challenges.length === 0 ? (
                <EmptyState icon={Trophy} title="Aucun défi" description="Lancez un défi pour suivre votre progression." />
              ) : (
                challenges.map((c, i) => {
                  const pct = c.target > 0 ? Math.min(100, (c.progress / c.target) * 100) : 0;
                  return (
                    <div key={c.id} className="relative flex items-center gap-3 py-3">
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white',
                          c.isCompleted ? 'bg-[#34C759]' : 'bg-[#FF9500]'
                        )}
                      >
                        {c.isCompleted ? <Check size={16} strokeWidth={3} /> : <Trophy size={16} strokeWidth={2.2} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-[17px] leading-tight tracking-[-0.01em]">
                            {CHALLENGE_LABELS[c.type] ?? c.type}
                          </p>
                          <p className="text-[15px] font-semibold tabular-nums">
                            {c.progress}/{c.target}
                          </p>
                        </div>
                        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--fill)]">
                          <div
                            className="h-full rounded-full"
                            style={{ width: `${pct}%`, backgroundColor: c.isCompleted ? '#34C759' : '#FF9500' }}
                          />
                        </div>
                        <p className="mt-1 text-[12px] text-muted-foreground">
                          Commencé le {format(c.startDate, 'd MMM yyyy', { locale: fr })} · +{fmt(c.rewardXp)} XP
                        </p>
                      </div>
                      {i < challenges.length - 1 && <Hairline />}
                    </div>
                  );
                })
              )}
            </Block>
          )}

          {reportType === 'movements' && (
            <Block title="Flux de la période">
              {periodTx.length === 0 ? (
                <EmptyState icon={FileText} title="Aucun mouvement" description="Rien à signaler sur cette période." />
              ) : (
                <>
                  {periodTx.slice(0, 15).map((t, i, arr) => {
                    const pos = t.amount > 0;
                    const isTransfer = t.type === 'transfer';
                    return (
                      <div key={t.id} className="relative flex items-center gap-3 py-3">
                        <span
                          className={cn(
                            'flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white',
                            isTransfer ? 'bg-primary' : pos ? 'bg-[#34C759]' : 'bg-destructive'
                          )}
                        >
                          {isTransfer ? <ArrowLeftRight size={16} strokeWidth={2.2} /> : pos ? <ArrowUpRight size={16} strokeWidth={2.2} /> : <ArrowDownRight size={16} strokeWidth={2.2} />}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[17px] leading-tight tracking-[-0.01em]">{t.goalName}</p>
                          <p className="text-[13px] text-muted-foreground">
                            {format(t.timestamp, 'd MMM, HH:mm', { locale: fr })}
                          </p>
                        </div>
                        <p className={cn('text-[17px] font-semibold tabular-nums', pos && !isTransfer && 'text-[#34C759]')}>
                          {pos ? '+' : ''}
                          {fmt(t.amount)}
                        </p>
                        {i < arr.length - 1 && <Hairline />}
                      </div>
                    );
                  })}
                  {periodTx.length > 15 && (
                    <p className="pt-3 text-center text-[13px] text-muted-foreground">
                      et {periodTx.length - 15} autres opérations
                    </p>
                  )}
                </>
              )}
            </Block>
          )}

          {/* Pied de document */}
          <footer className="flex items-start gap-3 rounded-2xl bg-[var(--fill-secondary)] p-4">
            <Info size={16} className="mt-0.5 shrink-0 text-primary" />
            <p className="text-[12px] leading-relaxed text-muted-foreground">
              Ce document est une synthèse générée automatiquement par D3 Épargne. Il ne constitue pas un relevé
              bancaire officiel, mais un outil d'aide à la décision.
            </p>
          </footer>
        </article>

        {/* ---------- ACTIONS ---------- */}
        <section className="grid grid-cols-2 gap-3 pb-4 print:hidden">
          <Button variant="tinted" onClick={handleShare}>
            <Share2 /> Partager
          </Button>
          <Button onClick={handlePrint}>
            <Printer /> Imprimer
          </Button>
        </section>
      </main>

      <div className="print:hidden">
        <NavigationDock />
      </div>
    </div>
  );
}

/* =========================================================
   COMPOSANTS
   ========================================================= */

function Figure({
  label,
  value,
  unit,
  tone,
}: {
  label: string;
  value: string;
  unit: string;
  tone?: 'positive' | 'negative';
}) {
  return (
    <div className="min-w-0 rounded-2xl bg-[var(--fill-secondary)] p-3.5">
      <p className="text-[12px] text-muted-foreground">{label}</p>
      <p
        className={cn(
          'mt-1 truncate text-[19px] font-bold leading-tight tracking-[-0.02em] tabular-nums',
          tone === 'positive' && 'text-[#34C759]',
          tone === 'negative' && 'text-destructive'
        )}
      >
        {value}
      </p>
      <p className="text-[11px] text-muted-foreground">{unit}</p>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1">
      <h3 className="text-[15px] font-semibold tracking-[-0.01em]">{title}</h3>
      <div>{children}</div>
    </section>
  );
}

function Hairline() {
  return <span aria-hidden className="absolute bottom-0 left-11 right-0 h-[0.5px] bg-[var(--separator)]" />;
}

function Line({
  label,
  value,
  tone,
  isLast,
}: {
  label: string;
  value: string;
  tone?: 'positive' | 'negative';
  isLast?: boolean;
}) {
  return (
    <div className="relative flex items-baseline justify-between gap-4 py-3">
      <span className="text-[15px] text-muted-foreground">{label}</span>
      <span
        className={cn(
          'text-[17px] font-semibold tabular-nums tracking-[-0.01em]',
          tone === 'positive' && 'text-[#34C759]',
          tone === 'negative' && 'text-destructive'
        )}
      >
        {value}
      </span>
      {!isLast && <span aria-hidden className="absolute bottom-0 left-0 right-0 h-[0.5px] bg-[var(--separator)]" />}
    </div>
  );
}