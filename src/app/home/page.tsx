'use client';

import React, { useLayoutEffect, useMemo, useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  History,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowRight,
  TrendingUp,
  Target,
  Calendar,
  Zap,
  ChevronRight,
  PieChart,
  Wallet
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format, subDays, startOfDay, isAfter, differenceInDays, startOfMonth, endOfMonth, isSameMonth } from 'date-fns';
import { fr } from 'date-fns/locale';
import { NavigationDock } from '@/components/NavigationDock';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip as RechartsTooltip 
} from 'recharts';

type TimeRange = '7D' | '30D' | '12M';

export default function DashboardPage() {
  const { goals, transactions, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('30D');
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollY } = useScroll({ container: containerRef });
  const stickyHeaderOpacity = useTransform(scrollY, [60, 110], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [60, 110], [-10, 0]);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const togglePrivacy = () => {
    const newState = !isPrivacyActive;
    setIsPrivacyActive(newState);
    localStorage.setItem('app-privacy-mode', String(newState));
  };

  useLayoutEffect(() => {
    document.body.style.backgroundColor = '#168FFF';
    document.documentElement.style.backgroundColor = '#168FFF';
    return () => {
      document.body.style.backgroundColor = '#ffffff';
      document.documentElement.style.backgroundColor = '#ffffff';
    };
  }, []);

  // --- CALCULS INTELLIGENTS ---

  const stats = useMemo(() => {
    if (!isLoaded) return { income: 0, expense: 0, diffMonth: 0, projection: 0 };
    
    const now = new Date();
    const startOfCurrentMonth = startOfMonth(now);
    
    const income = transactions
      .filter(t => t.amount > 0 && t.type !== 'transfer')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const expense = transactions
      .filter(t => t.amount < 0 && t.type !== 'transfer')
      .reduce((sum, t) => sum + Math.abs(t.amount), 0);

    const currentMonthSavings = transactions
      .filter(t => isAfter(new Date(t.timestamp), startOfCurrentMonth) && t.type !== 'transfer')
      .reduce((sum, t) => sum + t.amount, 0);

    // Projection simple : (Épargne mois en cours / jours écoulés) * jours restants
    const daysInMonth = 30; // Approximation
    const dayOfMonth = now.getDate();
    const dailyRate = currentMonthSavings / Math.max(1, dayOfMonth);
    const projection = activeGoalsSaved + (dailyRate * (daysInMonth - dayOfMonth));

    return { income, expense, projection, currentMonthSavings };
  }, [transactions, isLoaded, activeGoalsSaved]);

  const insights = useMemo(() => {
    if (!isLoaded || goals.length === 0) return null;

    const sortedByProgress = [...goals].sort((a, b) => (b.currentAmount / b.targetAmount) - (a.currentAmount / a.targetAmount));
    const bestGoal = sortedByProgress[0];

    const closestGoal = [...goals]
      .filter(g => g.targetDate)
      .sort((a, b) => (a.targetDate || 0) - (b.targetDate || 0))[0];

    return { bestGoal, closestGoal };
  }, [goals, isLoaded]);

  const chartData = useMemo(() => {
    if (!isLoaded) return [];
    
    const days = timeRange === '7D' ? 7 : timeRange === '30D' ? 30 : 365;
    const data = [];
    const now = new Date();

    for (let i = days; i >= 0; i--) {
      const date = subDays(now, i);
      const dayStart = startOfDay(date).getTime();
      
      // Calcul du solde à cette date précise
      const balanceAtDate = transactions
        .filter(t => t.timestamp <= dayStart)
        .reduce((sum, t) => sum + t.amount, 0);

      data.push({
        name: days > 30 ? format(date, 'MMM', { locale: fr }) : format(date, 'dd MMM', { locale: fr }),
        value: Math.max(0, balanceAtDate)
      });
    }

    // Pour 12M, on réduit le nombre de points
    if (days > 30) {
        return data.filter((_, idx) => idx % 30 === 0);
    }

    return data;
  }, [transactions, timeRange, isLoaded]);

  const globalProgress = totalTarget > 0 ? (activeGoalsSaved / totalTarget) * 100 : 0;

  if (!isLoaded) return null;

  return (
    <div 
      ref={containerRef}
      className="relative h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 overflow-y-auto overscroll-none ios-scroll"
    >
      {/* STICKY HEADER */}
      <motion.header 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[100] bg-primary h-14 flex items-center justify-center px-6 pointer-events-auto shadow-lg"
      >
        <button onClick={togglePrivacy} className="flex flex-col items-center outline-none">
          <div className="flex items-baseline justify-center gap-1">
            <span className="text-[17px] font-[1000] tracking-tighter tabular-nums text-white">
              {isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()}
            </span>
            <span className="text-[9px] font-black text-white/30 uppercase">{currency}</span>
          </div>
        </button>
      </motion.header>
      
      {/* HERO SECTION */}
      <header className="bg-primary pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-8 px-6 rounded-b-[40px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0">
        <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center text-center">
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/40 mb-2">Patrimoine Global</p>
          <button onClick={togglePrivacy} className="group outline-none active:scale-95 transition-transform">
            <h1 className="text-white text-[42px] font-[1000] tracking-tighter tabular-nums flex items-center gap-2">
              {isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()}
              <span className="text-xl opacity-40">{currency}</span>
            </h1>
          </button>
          
          <div className="mt-4 flex items-center gap-2 bg-white/10 px-4 py-1.5 rounded-full backdrop-blur-xl border border-white/10">
            <TrendingUp size={12} className="text-accent" />
            <span className="text-[11px] font-bold text-white tracking-tight">
              {stats.currentMonthSavings > 0 ? '+' : ''}{Math.round(stats.currentMonthSavings).toLocaleString()} {currency} ce mois
            </span>
          </div>
        </div>

        {/* QUICK ACTIONS */}
        <div className="mt-8 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[28px] p-1.5 flex items-center justify-between">
          <ActionButton icon={ArrowUpRight} label="Verser" onClick={() => router.push('/deposit')} />
          <ActionButton icon={ArrowDownRight} label="Retirer" onClick={() => router.push('/withdraw')} />
          <ActionButton icon={ArrowLeftRight} label="Transfert" onClick={() => router.push('/transfer')} highlight />
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="px-5 mt-[-20px] relative z-20 space-y-6 pb-32">
        
        {/* GLOBAL PROGRESS CARD */}
        <section className="bg-white rounded-[32px] p-6 shadow-xl shadow-neutral-200/40 border border-neutral-100 space-y-5">
          <div className="flex justify-between items-end">
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-widest text-neutral-300">Objectif Global</p>
              <h3 className="text-xl font-[1000] tracking-tighter text-neutral-900">
                {Math.round(globalProgress)}% <span className="text-xs font-bold text-neutral-300 ml-1">atteint</span>
              </h3>
            </div>
            <div className="text-right space-y-0.5">
              <p className="text-[10px] font-bold text-primary uppercase tracking-tight">Reste à épargner</p>
              <p className="text-sm font-black tabular-nums">{Math.round(totalTarget - activeGoalsSaved).toLocaleString()} {currency}</p>
            </div>
          </div>
          
          <div className="h-2.5 w-full bg-neutral-50 rounded-full overflow-hidden relative">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${globalProgress}%` }}
              className="h-full bg-primary rounded-full shadow-[0_0_15px_rgba(22,143,255,0.4)]"
              transition={{ duration: 1.5, ease: "easeOut" }}
            />
          </div>
        </section>

        {/* ACTIVITY SUMMARY */}
        <section className="grid grid-cols-2 gap-4">
           <div className="bg-white rounded-[28px] p-5 border border-neutral-100 shadow-sm space-y-3">
              <div className="h-9 w-9 rounded-2xl bg-emerald-50 text-emerald-500 flex items-center justify-center">
                <ArrowUpRight size={20} />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-neutral-300">Total Dépôts</p>
                <p className="text-lg font-black tracking-tighter text-neutral-900">{Math.round(stats.income).toLocaleString()}</p>
              </div>
           </div>
           <div className="bg-white rounded-[28px] p-5 border border-neutral-100 shadow-sm space-y-3">
              <div className="h-9 w-9 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
                <ArrowDownRight size={20} />
              </div>
              <div>
                <p className="text-[9px] font-black uppercase tracking-widest text-neutral-300">Total Retraits</p>
                <p className="text-lg font-black tracking-tighter text-neutral-900">{Math.round(stats.expense).toLocaleString()}</p>
              </div>
           </div>
        </section>

        {/* EVOLUTION CHART */}
        <section className="bg-white rounded-[32px] border border-neutral-100 p-6 shadow-sm space-y-6">
           <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-bold text-neutral-900">Évolution du Patrimoine</h3>
              <div className="flex bg-neutral-50 p-1 rounded-xl">
                 {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                   <button 
                     key={r}
                     onClick={() => setTimeRange(r)}
                     className={cn(
                       "px-3 py-1 rounded-lg text-[9px] font-black transition-all",
                       timeRange === r ? "bg-white text-primary shadow-sm" : "text-neutral-400"
                     )}
                   >
                     {r}
                   </button>
                 ))}
              </div>
           </div>

           <div className="h-48 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData}>
                 <defs>
                   <linearGradient id="colorBal" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#168FFF" stopOpacity={0.15}/>
                     <stop offset="95%" stopColor="#168FFF" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <XAxis dataKey="name" hide />
                 <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                 <RechartsTooltip 
                   content={({ active, payload }) => {
                     if (active && payload && payload.length) {
                       return (
                         <div className="bg-neutral-900 px-3 py-2 rounded-xl shadow-xl border border-white/10 text-center">
                           <p className="text-[8px] font-bold text-white/40 uppercase tracking-widest">{payload[0].payload.name}</p>
                           <p className="text-sm font-black text-white tabular-nums">{Math.round(Number(payload[0].value)).toLocaleString()} {currency}</p>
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
                   strokeWidth={4} 
                   fillOpacity={1} 
                   fill="url(#colorBal)" 
                   animationDuration={1500}
                 />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </section>

        {/* SMART INSIGHTS */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <Zap size={16} className="text-accent" />
            <h2 className="text-[15px] font-bold text-neutral-900">Analyses Intelligentes</h2>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {insights?.bestGoal && (
              <div 
                onClick={() => router.push(`/goal/${insights.bestGoal.id}`)}
                className="bg-primary/5 rounded-[28px] p-5 border border-primary/10 flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="h-11 w-11 rounded-2xl bg-white flex items-center justify-center text-primary shadow-sm">
                    <Target size={22} />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[12px] font-black tracking-tight text-primary uppercase">Meilleure Progression</p>
                    <p className="text-[14px] font-bold text-neutral-900">{insights.bestGoal.name}</p>
                  </div>
                </div>
                <ChevronRight size={18} className="text-primary/30" />
              </div>
            )}

            <div className="bg-accent/10 rounded-[28px] p-5 border border-accent/20 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-2xl bg-white flex items-center justify-center text-accent shadow-sm">
                  <PieChart size={22} />
                </div>
                <div className="space-y-0.5">
                  <p className="text-[12px] font-black tracking-tight text-neutral-900 uppercase">Projection Fin de Mois</p>
                  <p className="text-[14px] font-bold text-neutral-900">Est. {Math.round(stats.projection).toLocaleString()} {currency}</p>
                </div>
              </div>
              <div className="text-[10px] font-black bg-accent text-neutral-900 px-2.5 py-1 rounded-full uppercase tracking-tighter">IA locale</div>
            </div>
          </div>
        </section>

        {/* TRANSACTIONS SECTION */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <History size={16} className="text-neutral-400" />
              <h2 className="text-[15px] font-bold text-neutral-900">Activité Récente</h2>
            </div>
            <button 
              onClick={() => router.push('/history')}
              className="flex items-center gap-1 text-[9px] font-bold uppercase tracking-wider text-primary bg-primary/5 px-3 py-1.5 rounded-full active:scale-95 transition-all"
            >
              Voir tout <ArrowRight size={12} strokeWidth={2.5} />
            </button>
          </div>

          <div className="space-y-2.5">
            {transactions.slice(0, 5).map((t) => {
              const isPositive = t.amount > 0;
              const isTransfer = t.type === 'transfer';
              return (
                <motion.div 
                  key={t.id}
                  onClick={() => router.push(`/goal/${t.goalId}`)}
                  className="bg-white p-4 rounded-[24px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer relative overflow-hidden"
                >
                  <div className={cn(
                    "absolute left-0 top-4 bottom-4 w-1 rounded-r-full",
                    isTransfer ? "bg-primary" : isPositive ? "bg-emerald-500" : "bg-rose-500"
                  )} />
                  <div className="flex items-center gap-4 ml-1">
                    <div className={cn(
                      "h-10 w-10 rounded-xl flex items-center justify-center",
                      isTransfer ? "bg-blue-50 text-primary" : isPositive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                    )}>
                      {isTransfer ? <ArrowLeftRight size={18} /> : isPositive ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[13px] font-bold text-neutral-900 truncate max-w-[140px]">
                        {isTransfer && t.otherGoalName ? `${t.otherGoalName} ➔ ${t.goalName}` : t.goalName}
                      </p>
                      <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest">
                        {format(t.timestamp, 'dd MMM • HH:mm', { locale: fr })}
                      </p>
                    </div>
                  </div>
                  <p className={cn(
                    "text-[15px] font-black tabular-nums tracking-tighter",
                    isTransfer ? "text-neutral-900" : isPositive ? 'text-emerald-500' : 'text-rose-500'
                  )}>
                    {(isPositive && !isTransfer ? '+' : isTransfer ? '' : '-') + Math.abs(Math.round(t.amount)).toLocaleString()}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick, highlight = false }: { icon: any, label: string, onClick: () => void, highlight?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className="flex-1 flex flex-col items-center gap-1.5 py-2.5 active:scale-90 transition-transform"
    >
      <div className={cn(
        "h-11 w-11 rounded-full flex items-center justify-center transition-all",
        highlight 
          ? "bg-accent text-neutral-900 shadow-xl shadow-accent/20 border border-white/20" 
          : "bg-white/15 text-white border border-white/10 shadow-lg"
      )}>
        <Icon size={20} strokeWidth={2.5} />
      </div>
      <span className="text-white text-[9px] font-black uppercase tracking-widest">{label}</span>
    </button>
  );
}
