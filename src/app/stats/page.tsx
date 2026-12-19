'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  Share2,
  TrendingUp,
  Target,
  ArrowUpRight,
  PieChart as PieIcon,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Info
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useRouter } from 'next/navigation';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';
import { format, subDays, startOfDay, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';

type TimeRange = '7D' | '30D' | '12M';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const SECONDARY = '#8E8E93';
const LABEL = '#1C1C1E';

const CARD = 'rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]';

export default function StatsPage() {
  const router = useRouter();
  const { goals, transactions, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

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
        name: days > 30 ? format(date, 'MMM', { locale: fr }) : format(date, 'd MMM', { locale: fr }),
        value: Math.max(0, balanceAtDate),
      });
    }
    
    // Pour 12M, on réduit pour éviter la surcharge
    return days > 30 ? data.filter((_, idx) => idx % 30 === 0) : data;
  }, [transactions, timeRange, isLoaded]);

  const topGoals = useMemo(() => {
    return [...goals]
      .sort((a, b) => b.currentAmount - a.currentAmount)
      .slice(0, 3);
  }, [goals]);

  const progressPercent = totalTarget > 0 ? (activeGoalsSaved / totalTarget) * 100 : 0;

  if (!isLoaded) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll">
      
      {/* ---------- HEADER TRANSLUCIDE ---------- */}
      <header className={cn(
        "fixed inset-x-0 top-0 z-50 pt-safe transition-all duration-300",
        scrolled ? "bg-[#F2F2F7]/70 backdrop-blur-2xl backdrop-saturate-[180%] shadow-[0_0.5px_0_rgba(0,0,0,0.12)]" : "bg-transparent"
      )}>
        <div className="relative flex h-11 items-center justify-between px-4">
          <button onClick={() => router.back()} className="text-[17px] text-primary active:opacity-40 transition-opacity">
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1 inline-block" />
            Retour
          </button>
          <AnimatePresence>
            {scrolled && (
              <motion.h1 
                initial={{ opacity: 0, y: 5 }} 
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 5 }}
                className="text-[17px] font-semibold"
              >
                Analyses
              </motion.h1>
            )}
          </AnimatePresence>
          <button className="text-primary active:opacity-40 transition-opacity">
            <Share2 size={20} strokeWidth={2.2} />
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        
        <h1 className="pt-2 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Analyses</h1>

        {/* ---------- SUMMARY BENTO ---------- */}
        <section className="mt-6 grid grid-cols-2 gap-3">
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(CARD, "col-span-2 p-5 flex flex-col justify-between min-h-[140px]")}
          >
            <div>
              <p className="text-[13px] font-medium uppercase tracking-[0.02em]" style={{ color: SECONDARY }}>Capital Total</p>
              <div className="mt-1 flex items-baseline gap-2">
                <h2 className="text-[42px] font-bold tracking-tight tabular-nums leading-none">
                  {mask(fmt(activeGoalsSaved))}
                </h2>
                <span className="text-[18px] font-semibold" style={{ color: SECONDARY }}>{currency}</span>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <div className="flex-1 h-2 bg-[#F2F2F7] rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, progressPercent)}%` }}
                  className="h-full bg-primary"
                  transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>
              <span className="text-[12px] font-bold tabular-nums text-primary">{Math.round(progressPercent)}%</span>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className={cn(CARD, "p-4 flex flex-col gap-2")}
          >
            <div className="flex items-center gap-1.5" style={{ color: SECONDARY }}>
              <Target size={14} strokeWidth={2.4} />
              <span className="text-[12px] font-medium uppercase">Cible</span>
            </div>
            <p className="text-[18px] font-bold tracking-tight tabular-nums truncate">
              {mask(fmt(totalTarget))}
            </p>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className={cn(CARD, "p-4 flex flex-col gap-2 bg-[#1C1C1E] text-white border-none shadow-apple-lg")}
          >
            <div className="flex items-center gap-1.5 text-white/50">
              <Sparkles size={14} strokeWidth={2.4} className="text-accent" />
              <span className="text-[12px] font-medium uppercase">Potentiel</span>
            </div>
            <p className="text-[18px] font-bold tracking-tight tabular-nums truncate">
              {mask(fmt(activeGoalsSaved * 1.05))}
            </p>
            <p className="text-[10px] text-white/40 font-medium">+5% estimé</p>
          </motion.div>
        </section>

        {/* ---------- CHART SECTION ---------- */}
        <section className={cn(CARD, "mt-6 overflow-hidden")}>
          <div className="p-5 pb-0">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-bold tracking-tight">Évolution du capital</h3>
              
              {/* Segmented Control iOS */}
              <div className="flex rounded-[8px] bg-[#767680]/[0.12] p-[2px]">
                {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                  <button
                    key={r}
                    onClick={() => setTimeRange(r)}
                    className="relative px-3 py-1 text-[11px] font-bold"
                  >
                    {timeRange === r && (
                      <motion.span
                        layoutId="range-bg"
                        className="absolute inset-0 rounded-[6px] bg-white shadow-apple"
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{r === '7D' ? '7 j' : r === '30D' ? '30 j' : '1 an'}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="h-[220px] w-full px-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#168FFF" stopOpacity={0.25}/>
                    <stop offset="95%" stopColor="#168FFF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" hide />
                <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                <Tooltip 
                  cursor={{ stroke: '#C7C7CC', strokeWidth: 1 }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white/80 backdrop-blur-xl border-[0.5px] border-black/5 p-2.5 rounded-xl shadow-apple-lg">
                          <p className="text-[10px] uppercase font-bold text-neutral-400 mb-0.5">{payload[0].payload.name}</p>
                          <p className="text-[14px] font-black tabular-nums">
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
                  strokeWidth={3} 
                  fillOpacity={1} 
                  fill="url(#colorVal)" 
                  animationDuration={1200}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* ---------- REPARTITION INSET ---------- */}
        <section className="mt-8 pb-10">
          <div className="flex items-baseline justify-between px-1 mb-3">
            <h2 className="text-[22px] font-bold tracking-tight">Répartition</h2>
            <button className="text-[15px] text-primary active:opacity-40">Tout voir</button>
          </div>

          <div className={cn(CARD, "overflow-hidden")}>
            {topGoals.length === 0 ? (
              <div className="p-8 text-center" style={{ color: SECONDARY }}>
                <PieIcon size={32} strokeWidth={1.5} className="mx-auto mb-2 opacity-20" />
                <p className="text-[15px] font-medium">Aucun projet actif</p>
              </div>
            ) : (
              topGoals.map((goal, idx, arr) => {
                const isLast = idx === arr.length - 1;
                const share = activeGoalsSaved > 0 ? (goal.currentAmount / activeGoalsSaved) * 100 : 0;
                
                return (
                  <button
                    key={goal.id}
                    onClick={() => router.push(`/goal/${goal.id}`)}
                    className="relative flex w-full items-center gap-4 py-3.5 px-4 text-left transition-colors active:bg-black/[0.04]"
                  >
                    <div className="h-11 w-11 rounded-[12px] bg-primary/10 flex items-center justify-center text-primary shrink-0">
                      <PieIcon size={22} strokeWidth={2.4} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[17px] font-semibold tracking-tight">{goal.name}</p>
                      <p className="text-[13px] font-medium" style={{ color: SECONDARY }}>
                        {Math.round(share)}% du capital · {goal.category}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-[17px] font-bold tabular-nums tracking-tight">
                        {mask(fmt(goal.currentAmount))}
                      </p>
                      <ChevronRight size={14} strokeWidth={2.5} style={{ color: '#C7C7CC' }} className="inline ml-1" />
                    </div>

                    {!isLast && (
                      <span className="absolute bottom-0 left-[68px] right-0 h-[0.5px] bg-black/[0.08]" />
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Tips Section */}
          <div className="mt-8 p-4 bg-blue-50/50 rounded-[22px] border border-blue-100/50 flex gap-4">
            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
              <Info size={20} className="text-primary" />
            </div>
            <div className="space-y-1">
              <h4 className="text-[14px] font-bold text-primary">Conseil d'expert Elite</h4>
              <p className="text-[13px] text-primary/80 leading-snug font-medium">
                Diversifiez vos coffres pour optimiser votre épargne. Un projet "Immo" rapporte souvent plus d'intérêt symbolique qu'un projet "Autre".
              </p>
            </div>
          </div>
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}
