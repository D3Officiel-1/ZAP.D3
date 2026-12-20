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
  Sparkles,
  Info,
  ArrowRight,
  Zap,
  Clock,
  BarChart3,
  Trophy,
  History,
  LayoutGrid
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
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';
import { format, subDays, startOfDay, addMonths, startOfMonth, endOfMonth, isWithinInterval, subMonths } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Slider } from '@/components/ui/slider';

type TimeRange = '7D' | '30D' | '12M';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const CARD = 'rounded-[32px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.05)] overflow-hidden';
const COLORS = ['#168FFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE', '#5AC8FA', '#FF2D55'];

export default function StatsPage() {
  const router = useRouter();
  const { goals, transactions, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [effortBoost, setEffortBoost] = useState([0]);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // 1. Données d'évolution du patrimoine
  const evolutionData = useMemo(() => {
    if (!isLoaded) return [];
    const days = timeRange === '7D' ? 7 : timeRange === '30D' ? 30 : 365;
    const data = [];
    const now = new Date();
    
    for (let i = days; i >= 0; i--) {
      const date = subDays(now, i);
      const dayEnd = startOfDay(date).getTime() + (24 * 60 * 60 * 1000 - 1);
      const balanceAtDate = transactions
        .filter((t) => t.timestamp <= dayEnd)
        .reduce((s, t) => s + t.amount, 0);
      
      data.push({
        name: days > 30 ? format(date, 'MMM', { locale: fr }) : format(date, 'd MMM', { locale: fr }),
        value: Math.max(0, balanceAtDate),
      });
    }
    return days > 30 ? data.filter((_, idx) => idx % 30 === 0) : data;
  }, [transactions, timeRange, isLoaded]);

  // 2. Répartition par catégorie
  const categoryData = useMemo(() => {
    if (!isLoaded) return [];
    const map: Record<string, number> = {};
    goals.forEach(g => {
      map[g.category] = (map[g.category] || 0) + g.currentAmount;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .filter(d => d.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [goals, isLoaded]);

  // 3. Répartition par coffre
  const goalDistribution = useMemo(() => {
    return goals
      .filter(g => g.currentAmount > 0)
      .map(g => ({ name: g.name, value: g.currentAmount }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [goals]);

  // 4. Statistiques de performance
  const performanceMetrics = useMemo(() => {
    if (!isLoaded || transactions.length === 0) return null;
    
    const now = new Date();
    const deposits = transactions.filter(t => t.amount > 0 && t.type !== 'transfer');
    
    // Moyenne mensuelle (basée sur les 3 derniers mois)
    const threeMonthsAgo = subMonths(now, 3);
    const recentDeposits = deposits.filter(t => t.timestamp >= threeMonthsAgo.getTime());
    const monthlyAvg = recentDeposits.reduce((s, t) => s + t.amount, 0) / 3;

    // Meilleur mois
    const monthsMap: Record<string, number> = {};
    deposits.forEach(t => {
      const key = format(t.timestamp, 'MM/yyyy');
      monthsMap[key] = (monthsMap[key] || 0) + t.amount;
    });
    const bestMonthValue = Math.max(...Object.values(monthsMap), 0);
    const bestMonthLabel = Object.keys(monthsMap).find(k => monthsMap[k] === bestMonthValue) || 'N/A';

    return {
      monthlyAvg,
      dailyAvg: monthlyAvg / 30,
      bestMonthValue,
      bestMonthLabel
    };
  }, [transactions, isLoaded]);

  // 5. Simulations
  const simulations = useMemo(() => {
    if (!isLoaded || totalTarget <= 0 || !performanceMetrics) return null;
    const remaining = Math.max(0, totalTarget - activeGoalsSaved);
    const boost = 1 + (effortBoost[0] / 100);
    const estimatedMonthly = performanceMetrics.monthlyAvg * boost;
    const monthsToGoal = estimatedMonthly > 0 ? remaining / estimatedMonthly : Infinity;
    const estimatedDate = monthsToGoal !== Infinity ? format(addMonths(new Date(), Math.ceil(monthsToGoal)), 'MMMM yyyy', { locale: fr }) : 'Indéterminée';

    return { estimatedDate, remaining, monthsToGoal, estimatedMonthly };
  }, [activeGoalsSaved, totalTarget, effortBoost, performanceMetrics, isLoaded]);

  if (!isLoaded) return null;

  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: SF_FONT }}>
      {/* HEADER */}
      <header className={cn(
        "fixed inset-x-0 top-0 z-50 pt-safe transition-all duration-300",
        scrolled ? "bg-[#F2F2F7]/70 backdrop-blur-2xl border-b border-black/[0.05]" : "bg-transparent"
      )}>
        <div className="relative flex h-11 items-center justify-between px-4">
          <button onClick={() => router.back()} className="text-[17px] text-primary active:opacity-40 transition-opacity">
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1 inline-block" />
            Retour
          </button>
          <AnimatePresence>
            {scrolled && (
              <motion.h1 initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 5 }} className="text-[17px] font-semibold">Analyses Elite</motion.h1>
            )}
          </AnimatePresence>
          <button className="text-primary active:opacity-40 transition-opacity"><Share2 size={20} strokeWidth={2.2} /></button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)] space-y-6">
        <div className="pt-2">
           <h1 className="text-[34px] font-[1000] tracking-tight leading-[1.1]">Rapport Elite</h1>
           <p className="text-[13px] font-bold text-neutral-400 uppercase tracking-widest mt-1">Intelligence Patrimoniale</p>
        </div>

        {/* CAPITAL TOTAL */}
        <section className={cn(CARD, "p-6 flex flex-col justify-between min-h-[160px]")}>
          <div className="flex justify-between items-start">
             <div>
               <p className="text-[11px] font-black uppercase tracking-widest text-neutral-400">Capital Consolidé</p>
               <div className="mt-1 flex items-baseline gap-2">
                 <h2 className="text-[44px] font-[1000] tracking-tighter tabular-nums leading-none">{mask(fmt(activeGoalsSaved))}</h2>
                 <span className="text-[18px] font-bold text-neutral-300 uppercase">{currency}</span>
               </div>
             </div>
             <div className="h-10 w-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <LayoutGrid size={20} />
             </div>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex-1 h-2 bg-[#F2F2F7] rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${Math.min(100, (activeGoalsSaved/totalTarget)*100)}%` }} className="h-full bg-primary" transition={{ duration: 1.5 }} />
            </div>
            <span className="text-[12px] font-black tabular-nums text-primary">{Math.round((activeGoalsSaved/totalTarget)*100)}%</span>
          </div>
        </section>

        {/* GRAPHIQUE D'ÉVOLUTION */}
        <section className={cn(CARD, "p-6")}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
               <TrendingUp size={16} className="text-primary" />
               <h3 className="text-[15px] font-black uppercase tracking-widest">Évolution</h3>
            </div>
            <div className="flex bg-neutral-100 p-1 rounded-xl">
              {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                <button key={r} onClick={() => setTimeRange(r)} className={cn("px-3 py-1 text-[10px] font-black uppercase rounded-lg transition-all", timeRange === r ? "bg-white text-primary shadow-sm" : "text-neutral-400")}>
                  {r}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={evolutionData}>
                <defs>
                  <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#168FFF" stopOpacity={0.3}/><stop offset="95%" stopColor="#168FFF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" hide />
                <YAxis hide domain={['dataMin', 'dataMax + 100']} />
                <Tooltip 
                  content={({ active, payload }) => active && payload && (
                    <div className="bg-white/90 backdrop-blur-xl border border-black/5 p-3 rounded-2xl shadow-xl">
                      <p className="text-[10px] uppercase font-black text-neutral-400 mb-0.5">{payload[0].payload.name}</p>
                      <p className="text-[15px] font-black tabular-nums">{mask(fmt(Number(payload[0].value)))} {currency}</p>
                    </div>
                  )}
                />
                <Area type="monotone" dataKey="value" stroke="#168FFF" strokeWidth={4} fillOpacity={1} fill="url(#colorVal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* RÉPARTITION PAR CATÉGORIE */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className={cn(CARD, "p-6 flex flex-col items-center")}>
            <div className="w-full flex items-center gap-2 mb-4">
               <PieIcon size={16} className="text-emerald-500" />
               <h3 className="text-[13px] font-black uppercase tracking-widest">Par Catégorie</h3>
            </div>
            <div className="h-[200px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%" cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                 </PieChart>
               </ResponsiveContainer>
            </div>
            <div className="w-full mt-4 space-y-2">
               {categoryData.map((d, i) => (
                 <div key={i} className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                       <div className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                       <span className="text-[12px] font-bold text-neutral-600">{d.name}</span>
                    </div>
                    <span className="text-[12px] font-black tabular-nums">{mask(fmt(d.value))}</span>
                 </div>
               ))}
            </div>
          </div>

          <div className={cn(CARD, "p-6")}>
            <div className="flex items-center gap-2 mb-6">
               <BarChart3 size={16} className="text-amber-500" />
               <h3 className="text-[13px] font-black uppercase tracking-widest">Top 5 Coffres</h3>
            </div>
            <div className="h-[240px] w-full">
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={goalDistribution} layout="vertical" margin={{ left: -20 }}>
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={80} tick={{ fontSize: 10, fontWeight: 700 }} axisLine={false} tickLine={false} />
                    <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} />
                    <Bar dataKey="value" fill="#168FFF" radius={[0, 10, 10, 0]} barSize={20} />
                 </BarChart>
               </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* RECORDS & MOYENNES */}
        <section className="grid grid-cols-2 gap-3">
          <div className={cn(CARD, "p-5 space-y-3")}>
             <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                <Trophy size={20} />
             </div>
             <div>
                <p className="text-[9px] font-black uppercase text-neutral-400 tracking-widest">Meilleur Mois</p>
                <p className="text-[17px] font-[1000] tracking-tight">{mask(fmt(performanceMetrics?.bestMonthValue || 0))} <span className="text-[10px] opacity-40 uppercase">{currency}</span></p>
                <p className="text-[10px] font-bold text-emerald-500 uppercase mt-0.5">{performanceMetrics?.bestMonthLabel}</p>
             </div>
          </div>
          <div className={cn(CARD, "p-5 space-y-3")}>
             <div className="h-10 w-10 rounded-2xl bg-blue-50 text-primary flex items-center justify-center">
                <History size={20} />
             </div>
             <div>
                <p className="text-[9px] font-black uppercase text-neutral-400 tracking-widest">Moyenne Mensuelle</p>
                <p className="text-[17px] font-[1000] tracking-tight">{mask(fmt(performanceMetrics?.monthlyAvg || 0))} <span className="text-[10px] opacity-40 uppercase">{currency}</span></p>
                <p className="text-[10px] font-bold text-primary uppercase mt-0.5">3 derniers mois</p>
             </div>
          </div>
        </section>

        {/* SIMULATEUR ELITE */}
        <section className={cn(CARD, "p-6 space-y-6 bg-neutral-900 text-white border-none")}>
          <div className="flex items-center gap-3">
             <div className="h-10 w-10 rounded-2xl bg-primary/20 flex items-center justify-center text-primary border border-white/5 shadow-xl">
                <Sparkles size={20} />
             </div>
             <div>
                <h3 className="text-sm font-black uppercase tracking-widest">Simulateur de Liberté</h3>
                <p className="text-[10px] text-white/40 font-bold uppercase tracking-widest">Projections de fin de mois</p>
             </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center text-[12px] font-black uppercase tracking-widest">
               <span className="text-white/60">Boost d'effort</span>
               <span className="text-primary">+{effortBoost[0]}% d'épargne</span>
            </div>
            <Slider value={effortBoost} onValueChange={setEffortBoost} max={200} step={5} className="py-2" />
          </div>

          <div className="grid grid-cols-1 gap-4 pt-2">
            <div className="p-4 rounded-[22px] bg-white/5 border border-white/10 space-y-1">
               <p className="text-[10px] font-black uppercase text-white/40 tracking-widest">Date d'atteinte estimée</p>
               <div className="flex items-center gap-2">
                  <Clock size={16} className="text-primary" />
                  <span className="text-[20px] font-[1000] tracking-tight">{simulations?.estimatedDate}</span>
               </div>
               <p className="text-[10px] font-medium text-white/30 italic">basé sur un versement de {fmt(simulations?.estimatedMonthly || 0)} {currency}/mois</p>
            </div>
          </div>
          
          <div className="flex items-start gap-3 p-4 rounded-[22px] bg-primary/10 border border-primary/20">
             <Zap size={18} className="text-accent mt-0.5 shrink-0" />
             <p className="text-[12px] font-medium text-white/70 leading-relaxed">
               En augmentant votre effort de {effortBoost[0]}%, vous pourriez gagner environ {Math.max(0, Math.floor(simulations?.monthsToGoal ? simulations.monthsToGoal * 0.12 : 0))} mois sur votre planning initial.
             </p>
          </div>
        </section>

        {/* CONSEIL STRATÉGIQUE */}
        <section className="p-6 bg-blue-50/50 rounded-[32px] border border-blue-100 flex gap-4">
          <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center shadow-sm shrink-0">
            <Info size={20} className="text-primary" />
          </div>
          <div className="space-y-1">
            <h4 className="text-[14px] font-black text-primary uppercase tracking-tight">Expert Insight</h4>
            <p className="text-[13px] text-primary/70 leading-snug font-medium">
              Votre moyenne quotidienne est de {fmt(performanceMetrics?.dailyAvg || 0)} {currency}. Stabiliser ce montant permet d'activer l'intérêt composé psychologique de l'Elite Academy.
            </p>
          </div>
        </section>

        <div className="pb-10" />
      </main>
      <NavigationDock />
    </div>
  );
}
