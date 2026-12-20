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
  Flame,
  Trophy,
  ArrowRight,
  Star
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format, subDays, startOfDay, isAfter, startOfMonth, endOfMonth, differenceInDays, subMonths, addMonths, isWithinInterval } from 'date-fns';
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
const LABEL = '#1C1C1E';
const SECONDARY = '#8E8E93';
const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const CARD = 'rounded-[28px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.05)] overflow-hidden';

export default function DashboardPage() {
  const { goals, transactions, currency, userStats, challenges, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [scrolled, setScrolled] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const intelligence = useMemo(() => {
    if (!isLoaded) return null;
    const now = new Date();
    const startThisMonth = startOfMonth(now);
    const startLastMonth = startOfMonth(subMonths(now, 1));
    const endLastMonth = endOfMonth(subMonths(now, 1));

    const currentMonthDeposits = transactions
      .filter((t) => isAfter(new Date(t.timestamp), startThisMonth) && t.amount > 0 && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);

    const lastMonthDeposits = transactions
      .filter((t) => isWithinInterval(new Date(t.timestamp), { start: startLastMonth, end: endLastMonth }) && t.amount > 0 && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);

    const perfDelta = lastMonthDeposits > 0 ? ((currentMonthDeposits - lastMonthDeposits) / lastMonthDeposits) * 100 : 0;
    const daysInMonth = differenceInDays(endOfMonth(now), startThisMonth) + 1;
    const dailyRate = currentMonthDeposits / Math.max(1, now.getDate());
    const projectedEndOfMonth = activeGoalsSaved + (dailyRate * (daysInMonth - now.getDate()));

    const threeMonthsAgo = subMonths(now, 3);
    const recentDeposits = transactions
      .filter(t => isAfter(new Date(t.timestamp), threeMonthsAgo) && t.amount > 0 && t.type !== 'transfer')
      .reduce((s, t) => s + t.amount, 0);
    const monthlyAverage = recentDeposits / 3;
    const remainingToSave = Math.max(0, totalTarget - activeGoalsSaved);
    const monthsToGoal = monthlyAverage > 0 ? remainingToSave / monthlyAverage : Infinity;
    const forecastedDate = monthsToGoal !== Infinity ? format(addMonths(now, Math.ceil(monthsToGoal)), 'MMMM yyyy', { locale: fr }) : 'Indéterminée';

    return {
      currentMonthDeposits,
      perfDelta,
      projectedEndOfMonth,
      forecastedDate,
      remainingToSave,
      globalProgress: totalTarget > 0 ? (activeGoalsSaved / totalTarget) * 100 : 0
    };
  }, [transactions, isLoaded, activeGoalsSaved, totalTarget]);

  if (!isLoaded || !intelligence) return null;

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);
  const today = format(new Date(), 'EEEE d MMMM', { locale: fr });

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] text-[#1C1C1E] overflow-x-hidden ios-scroll antialiased pb-40" style={{ fontFamily: SF_FONT }}>
      <div className={cn('fixed inset-x-0 top-0 z-40 transition-all duration-300', scrolled ? 'bg-[#F2F2F7]/80 backdrop-blur-2xl border-b border-black/[0.05]' : 'bg-transparent')} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="mx-auto flex h-12 w-full max-w-xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white shadow-lg">
              <Zap size={16} strokeWidth={2.5} fill="currentColor" />
            </div>
            <span className="text-[17px] font-bold tracking-tight">Elite Financial</span>
          </div>
          <button onClick={() => setIsPrivacyActive(!isPrivacyActive)} className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.04]">
            {isPrivacyActive ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
      </div>

      <main className="mx-auto w-full max-w-xl px-4 pt-[calc(env(safe-area-inset-top)+60px)] space-y-6">
        <section className="space-y-1">
          <p className="text-[13px] font-semibold text-primary uppercase tracking-wider">{today}</p>
          <h1 className="text-[34px] font-[1000] tracking-tight leading-tight">Elite Dashboard</h1>
        </section>

        {/* GAMIFICATION OVERVIEW */}
        <section className="grid grid-cols-3 gap-3">
          <div onClick={() => router.push('/challenges')} className="bg-white rounded-2xl p-3 shadow-sm border border-neutral-100 flex flex-col items-center gap-1 active:scale-95 transition-all cursor-pointer">
             <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-500">
                <Flame size={18} fill="currentColor" />
             </div>
             <span className="text-[14px] font-black">{userStats.streak} j.</span>
             <span className="text-[8px] font-black uppercase text-neutral-300">Série</span>
          </div>
          <div onClick={() => router.push('/challenges')} className="bg-white rounded-2xl p-3 shadow-sm border border-neutral-100 flex flex-col items-center gap-1 active:scale-95 transition-all cursor-pointer">
             <div className="h-8 w-8 rounded-full bg-blue-50 flex items-center justify-center text-primary">
                <Trophy size={18} />
             </div>
             <span className="text-[14px] font-black">Lvl {userStats.level}</span>
             <span className="text-[8px] font-black uppercase text-neutral-300">Statut</span>
          </div>
          <div onClick={() => router.push('/challenges')} className="bg-white rounded-2xl p-3 shadow-sm border border-neutral-100 flex flex-col items-center gap-1 active:scale-95 transition-all cursor-pointer">
             <div className="h-8 w-8 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600">
                <Star size={18} />
             </div>
             <span className="text-[14px] font-black">{userStats.xp}</span>
             <span className="text-[8px] font-black uppercase text-neutral-300">Points XP</span>
          </div>
        </section>

        <section className="hero-card relative">
          <div className="relative z-10 space-y-6">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-white/70 text-[13px] font-bold uppercase tracking-widest">Patrimoine Total</p>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="text-5xl font-black tabular-nums tracking-tighter">
                    {mask(fmt(activeGoalsSaved))}
                  </span>
                  <span className="text-xl font-bold opacity-60 uppercase">{currency}</span>
                </div>
              </div>
              <div className="bg-white/10 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                <p className="text-[11px] font-black text-white uppercase tracking-wider">Compte Elite</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[12px] font-bold">
                <span className="text-white/70 uppercase tracking-widest">Progression Globale</span>
                <span className="text-accent">{Math.round(intelligence.globalProgress)}%</span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${intelligence.globalProgress}%` }} className="h-full bg-accent" transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }} />
              </div>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-3 gap-3">
          <button onClick={() => router.push('/deposit')} className="flex flex-col items-center gap-2 p-4 rounded-[24px] bg-primary text-white shadow-lg active:scale-95 transition-all">
             <div className="h-10 w-10 rounded-2xl bg-white/20 flex items-center justify-center">
                <ArrowUpRight size={20} strokeWidth={2.5} />
             </div>
             <span className="text-[11px] font-black uppercase tracking-widest">Verser</span>
          </button>
          <button onClick={() => router.push('/withdraw')} className="flex flex-col items-center gap-2 p-4 rounded-[24px] bg-white text-neutral-900 shadow-sm border border-neutral-100 active:scale-95 transition-all">
             <div className="h-10 w-10 rounded-2xl bg-neutral-50 flex items-center justify-center">
                <ArrowDownRight size={20} strokeWidth={2.5} />
             </div>
             <span className="text-[11px] font-black uppercase tracking-widest">Retirer</span>
          </button>
          <button onClick={() => router.push('/transfer')} className="flex flex-col items-center gap-2 p-4 rounded-[24px] bg-white text-neutral-900 shadow-sm border border-neutral-100 active:scale-95 transition-all">
             <div className="h-10 w-10 rounded-2xl bg-neutral-50 flex items-center justify-center">
                <ArrowLeftRight size={20} strokeWidth={2.5} />
             </div>
             <span className="text-[11px] font-black uppercase tracking-widest">Transférer</span>
          </button>
        </section>

        {/* ACTIVE CHALLENGE MINI VIEW */}
        {challenges.find(c => !c.isCompleted) && (
          <section onClick={() => router.push('/challenges')} className="bg-gradient-to-r from-orange-500 to-rose-500 rounded-[28px] p-5 text-white shadow-xl active:scale-[0.98] transition-all cursor-pointer overflow-hidden relative">
             <div className="absolute top-0 right-0 -mr-4 -mt-4 opacity-10">
                <Flame size={120} fill="white" />
             </div>
             <div className="relative z-10">
                <div className="flex justify-between items-center mb-4">
                   <div className="flex items-center gap-2">
                      <Flame size={18} fill="white" />
                      <h3 className="text-sm font-black uppercase tracking-widest">Défi en cours</h3>
                   </div>
                   <span className="text-[10px] font-black px-2 py-1 bg-white/20 rounded-full">Dépôt quotidien</span>
                </div>
                <div className="flex items-baseline gap-2">
                   <span className="text-3xl font-black">{challenges.find(c => !c.isCompleted)?.progress} / {challenges.find(c => !c.isCompleted)?.target}</span>
                   <span className="text-xs font-bold text-white/50 uppercase">jours réussis</span>
                </div>
             </div>
          </section>
        )}

        <section className={cn(CARD, "p-5 space-y-4")}>
          <div className="flex justify-between items-center">
            <h3 className="text-[15px] font-black uppercase tracking-widest text-neutral-400">Analytique</h3>
            <div className="flex bg-neutral-100 p-1 rounded-xl">
              {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                <button 
                  key={r} 
                  onClick={() => setTimeRange(r)} 
                  className={cn(
                    "relative px-3 py-1 text-[10px] font-black uppercase rounded-lg transition-all", 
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
              <AreaChart data={[] /* dynamic chart data would go here */}>
                <Area type="monotone" dataKey="value" stroke="#168FFF" strokeWidth={3} fillOpacity={0} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
      </main>
      <NavigationDock />
    </div>
  );
}
