'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  Eye,
  EyeOff,
  Zap,
  Flame,
  Trophy,
  Star,
  TrendingUp,
  AlertCircle,
  Sparkles,
  ChevronRight,
  Target,
  Clock,
  ArrowRight,
  Calendar
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  format, 
  isAfter, 
  startOfMonth, 
  endOfMonth, 
  differenceInDays, 
  subMonths, 
  addMonths, 
  isWithinInterval,
  subDays,
  startOfDay
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { NavigationDock } from '@/components/NavigationDock';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';

export default function DashboardPage() {
  const { goals, transactions, autoDeposits, currency, userStats, challenges, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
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

    // 1. Projection à fin de mois
    const monthEnd = endOfMonth(now);
    const daysRemaining = differenceInDays(monthEnd, now);
    
    // Calcul de l'épargne auto prévue
    let projectedSavings = 0;
    autoDeposits.forEach(ad => {
       if (ad.isActive) {
          if (ad.frequency === 'daily') projectedSavings += ad.amount * daysRemaining;
          if (ad.frequency === 'weekly') projectedSavings += ad.amount * Math.floor(daysRemaining / 7);
          if (ad.frequency === 'monthly' && ad.nextRun <= monthEnd.getTime()) projectedSavings += ad.amount;
       }
    });

    // 2. Moyenne mensuelle historique
    const threeMonthsAgo = subMonths(now, 3);
    const recentDeposits = transactions.filter(t => t.amount > 0 && t.timestamp >= threeMonthsAgo.getTime());
    const monthlyAverage = recentDeposits.reduce((s, t) => s + t.amount, 0) / 3;

    // 3. Prévision de date d'atteinte
    const remainingToSave = Math.max(0, totalTarget - activeGoalsSaved);
    const monthsToGoal = monthlyAverage > 0 ? remainingToSave / monthlyAverage : Infinity;
    const forecastedDate = monthsToGoal !== Infinity ? format(addMonths(now, Math.ceil(monthsToGoal)), 'MMMM yyyy', { locale: fr }) : 'Indéterminée';

    // 4. Meilleur objectif (plus gros montant)
    const bestGoal = [...goals].sort((a, b) => b.currentAmount - a.currentAmount)[0];
    
    // 5. Objectif le plus proche (en %)
    const nearestGoal = [...goals].sort((a, b) => (b.currentAmount/b.targetAmount) - (a.currentAmount/a.targetAmount))[0];

    return {
      projectedSavings,
      monthlyAverage,
      forecastedDate,
      bestGoal,
      nearestGoal,
      endOfMonthBalance: activeGoalsSaved + projectedSavings
    };
  }, [isLoaded, goals, transactions, autoDeposits, activeGoalsSaved, totalTarget]);

  const insights = useMemo(() => {
    if (!isLoaded) return [];
    const list = [];
    const now = new Date();

    // Latence
    const lastDeposit = transactions.find(t => t.amount > 0 && t.type !== 'transfer');
    if (lastDeposit) {
      const daysSince = differenceInDays(now, new Date(lastDeposit.timestamp));
      if (daysSince > 3) {
        list.push({
          id: 'latency',
          type: 'warning',
          icon: Clock,
          title: 'Pause détectée',
          desc: `${daysSince} jours sans versement. Un petit dépôt réactiverait votre série.`,
          action: () => router.push('/deposit')
        });
      }
    }

    // Performance
    const startThisMonth = startOfMonth(now);
    const startLastMonth = startOfMonth(subMonths(now, 1));
    const endLastMonth = endOfMonth(subMonths(now, 1));
    const currentMonthTotal = transactions.filter(t => isAfter(new Date(t.timestamp), startThisMonth) && t.amount > 0).reduce((s, t) => s + t.amount, 0);
    const lastMonthTotal = transactions.filter(t => isWithinInterval(new Date(t.timestamp), { start: startLastMonth, end: endLastMonth }) && t.amount > 0).reduce((s, t) => s + t.amount, 0);

    if (currentMonthTotal > lastMonthTotal && lastMonthTotal > 0) {
       list.push({
         id: 'perf',
         type: 'success',
         icon: TrendingUp,
         title: 'En hausse !',
         desc: `Vous épargnez ${Math.round(((currentMonthTotal-lastMonthTotal)/lastMonthTotal)*100)}% de plus que le mois dernier.`,
       });
    }

    return list;
  }, [transactions, isLoaded, router]);

  const globalProgress = totalTarget > 0 ? (activeGoalsSaved / totalTarget) * 100 : 0;
  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  if (!isLoaded) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] text-[#1C1C1E] ios-scroll antialiased pb-40" style={{ fontFamily: SF_FONT }}>
      {/* HEADER */}
      <div className={cn('fixed inset-x-0 top-0 z-40 transition-all duration-300', scrolled ? 'bg-[#F2F2F7]/80 backdrop-blur-2xl border-b border-black/[0.05]' : 'bg-transparent')} style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="mx-auto flex h-12 w-full max-w-xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-white shadow-lg">
              <Zap size={16} strokeWidth={2.5} fill="currentColor" />
            </div>
            <span className="text-[17px] font-bold tracking-tight">Elite Financial</span>
          </div>
          <div className="flex gap-2">
             <button onClick={() => router.push('/calendar')} className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.04] active:scale-90 transition-transform">
               <Calendar size={18} />
             </button>
             <button onClick={() => setIsPrivacyActive(!isPrivacyActive)} className="flex h-9 w-9 items-center justify-center rounded-full bg-black/[0.04] active:scale-90 transition-transform">
               {isPrivacyActive ? <EyeOff size={18} /> : <Eye size={18} />}
             </button>
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-xl px-4 pt-[calc(env(safe-area-inset-top)+60px)] space-y-6">
        <section className="space-y-1">
          <p className="text-[13px] font-semibold text-primary uppercase tracking-wider">{format(new Date(), 'EEEE d MMMM', { locale: fr })}</p>
          <h1 className="text-[34px] font-[1000] tracking-tight leading-tight">Elite Dashboard</h1>
        </section>

        {/* GAMIFICATION */}
        <section className="grid grid-cols-3 gap-3">
          {[
            { label: 'Série', val: `${userStats.streak} j.`, icon: Flame, color: 'text-orange-500', bg: 'bg-orange-50' },
            { label: 'Statut', val: `Lvl ${userStats.level}`, icon: Trophy, color: 'text-primary', bg: 'bg-blue-50' },
            { label: 'Points XP', val: userStats.xp, icon: Star, color: 'text-yellow-600', bg: 'bg-yellow-50' }
          ].map((s, i) => (
            <div key={i} onClick={() => router.push('/challenges')} className="bg-white rounded-2xl p-3 shadow-sm border border-neutral-100 flex flex-col items-center gap-1 active:scale-95 transition-all cursor-pointer">
               <div className={cn("h-8 w-8 rounded-full flex items-center justify-center", s.bg, s.color)}>
                  <s.icon size={18} fill={s.icon === Flame || s.icon === Star ? "currentColor" : "none"} />
               </div>
               <span className="text-[14px] font-black">{s.val}</span>
               <span className="text-[8px] font-black uppercase text-neutral-300">{s.label}</span>
            </div>
          ))}
        </section>

        {/* MAIN CARD */}
        <section className="hero-card relative">
          <div className="relative z-10 space-y-6">
            <div>
              <p className="text-white/70 text-[13px] font-bold uppercase tracking-widest">Patrimoine Total</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-5xl font-black tabular-nums tracking-tighter">
                  {mask(fmt(activeGoalsSaved))}
                </span>
                <span className="text-xl font-bold opacity-60 uppercase">{currency}</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center text-[12px] font-bold">
                <span className="text-white/70 uppercase tracking-widest">Progression Globale</span>
                <span className="text-accent">{Math.round(globalProgress)}%</span>
              </div>
              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${globalProgress}%` }} className="h-full bg-accent" transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }} />
              </div>
            </div>
          </div>
        </section>

        {/* INTELLIGENT PROJECTIONS */}
        {intelligence && (
          <section className="grid grid-cols-2 gap-3">
             <div className="bg-white rounded-[24px] p-5 shadow-apple border border-neutral-100/50 space-y-1">
                <p className="text-[10px] font-black uppercase text-neutral-300 tracking-widest">Projection Fin de Mois</p>
                <p className="text-[20px] font-black tracking-tight tabular-nums">
                   {mask(fmt(intelligence.endOfMonthBalance))} <span className="text-[10px] opacity-40 uppercase">{currency}</span>
                </p>
                <p className="text-[9px] font-bold text-emerald-500 uppercase">+{fmt(intelligence.projectedSavings)} en auto</p>
             </div>
             <div className="bg-white rounded-[24px] p-5 shadow-apple border border-neutral-100/50 space-y-1">
                <p className="text-[10px] font-black uppercase text-neutral-300 tracking-widest">Liberté Estimée</p>
                <p className="text-[20px] font-black tracking-tight">{intelligence.forecastedDate}</p>
                <p className="text-[9px] font-bold text-primary uppercase">Rythme: {fmt(intelligence.monthlyAverage)} /mois</p>
             </div>
          </section>
        )}

        {/* QUICK ACTIONS */}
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

        {/* ELITE INSIGHTS */}
        {insights.length > 0 && (
          <section className="space-y-3">
            <div className="flex items-center gap-2 px-1">
               <Sparkles size={16} className="text-primary" />
               <h3 className="text-[15px] font-black uppercase tracking-widest text-neutral-900">Elite Insights</h3>
            </div>
            <div className="flex flex-col gap-3">
              {insights.map((insight) => (
                <motion.div 
                  key={insight.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  onClick={insight.action}
                  className={cn(
                    "p-4 rounded-[28px] border flex items-start gap-4 active:scale-[0.98] transition-all cursor-pointer",
                    insight.type === 'warning' ? "bg-amber-50 border-amber-100" : 
                    insight.type === 'success' ? "bg-emerald-50 border-emerald-100" : "bg-blue-50 border-blue-100"
                  )}
                >
                  <div className={cn(
                    "h-10 w-10 rounded-2xl flex items-center justify-center shrink-0",
                    insight.type === 'warning' ? "bg-amber-100 text-amber-600" :
                    insight.type === 'success' ? "bg-emerald-100 text-emerald-600" : "bg-blue-100 text-primary"
                  )}>
                    <insight.icon size={20} />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-[14px] font-bold leading-tight">{insight.title}</h4>
                    <p className="text-[12px] mt-1 text-neutral-500 leading-snug">{insight.desc}</p>
                  </div>
                  <ChevronRight size={16} className="text-neutral-300 self-center" />
                </motion.div>
              ))}
            </div>
          </section>
        )}

      </main>
      <NavigationDock />
    </div>
  );
}
