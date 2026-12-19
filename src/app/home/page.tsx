'use client';

import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  ArrowRight,
  TrendingUp,
  Target,
  Zap,
  ChevronRight,
  PieChart,
  Wallet,
  Calendar,
  LayoutDashboard,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format, subDays, startOfDay, isAfter, startOfMonth } from 'date-fns';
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

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const togglePrivacy = () => {
    const newState = !isPrivacyActive;
    setIsPrivacyActive(newState);
    localStorage.setItem('app-privacy-mode', String(newState));
  };

  const stats = useMemo(() => {
    if (!isLoaded) return { income: 0, expense: 0, projection: 0, currentMonthSavings: 0 };
    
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

    const daysInMonth = 30;
    const dayOfMonth = now.getDate();
    const dailyRate = currentMonthSavings / Math.max(1, dayOfMonth);
    const projection = activeGoalsSaved + (dailyRate * (daysInMonth - dayOfMonth));

    return { income, expense, projection, currentMonthSavings };
  }, [transactions, isLoaded, activeGoalsSaved]);

  const chartData = useMemo(() => {
    if (!isLoaded) return [];
    const days = timeRange === '7D' ? 7 : timeRange === '30D' ? 30 : 365;
    const data = [];
    const now = new Date();
    for (let i = days; i >= 0; i--) {
      const date = subDays(now, i);
      const dayStart = startOfDay(date).getTime();
      const balanceAtDate = transactions
        .filter(t => t.timestamp <= dayStart)
        .reduce((sum, t) => sum + t.amount, 0);
      data.push({
        name: days > 30 ? format(date, 'MMM', { locale: fr }) : format(date, 'dd MMM', { locale: fr }),
        value: Math.max(0, balanceAtDate)
      });
    }
    return days > 30 ? data.filter((_, idx) => idx % 30 === 0) : data;
  }, [transactions, timeRange, isLoaded]);

  const globalProgress = totalTarget > 0 ? (activeGoalsSaved / totalTarget) * 100 : 0;

  if (!isLoaded) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F8FAFC] font-sans flex flex-col landscape:flex-row text-neutral-900 ios-scroll overflow-x-hidden">
      
      {/* ----------------- LANDSCAPE SIDEBAR (LEFT) ----------------- */}
      <aside className="hidden landscape:flex w-[30%] min-screen bg-white border-r border-neutral-100 flex-col sticky top-0 z-50 p-8 overflow-y-auto hide-scrollbar">
        <header className="space-y-10">
          <div className="flex items-center gap-3">
             <div className="h-9 w-9 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
                <LayoutDashboard size={18} strokeWidth={2.5} />
             </div>
             <h2 className="text-lg font-[1000] tracking-tighter uppercase">Console Elite</h2>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300">Solde Consolidé</p>
              <button onClick={togglePrivacy} className="group flex items-baseline gap-2.5 active:scale-95 transition-transform text-left">
                <h1 className="text-4xl xl:text-5xl font-[1000] tracking-tighter tabular-nums leading-none">
                  {isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()}
                </h1>
                <span className="text-xl font-bold text-primary opacity-40">{currency}</span>
                {isPrivacyActive ? <EyeOff size={18} className="text-primary ml-1" /> : <Eye size={18} className="text-neutral-200 ml-1" />}
              </button>
            </div>

            <div className="flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 w-fit">
              <TrendingUp size={12} className="text-emerald-500" />
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-tight">
                {stats.currentMonthSavings > 0 ? '+' : ''}{Math.round(stats.currentMonthSavings).toLocaleString()} {currency}
              </span>
            </div>
          </div>

          <nav className="space-y-2.5 pt-4">
            <p className="text-[8px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-2 mb-2">Opérations</p>
            <SidebarAction icon={ArrowUpRight} label="Verser" onClick={() => router.push('/deposit')} color="primary" />
            <SidebarAction icon={ArrowDownRight} label="Retirer" onClick={() => router.push('/withdraw')} color="neutral" />
            <SidebarAction icon={ArrowLeftRight} label="Transfert" onClick={() => router.push('/transfer')} color="accent" />
          </nav>
        </header>
        
        <footer className="mt-auto pt-10 text-[8px] font-black uppercase tracking-[0.3em] text-neutral-200 opacity-50">
           v4.1.0 Standard
        </footer>
      </aside>

      {/* ----------------- PORTRAIT HERO (TOP) ----------------- */}
      <header className="landscape:hidden bg-primary pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-12 px-6 rounded-b-[40px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0">
        <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-white/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-6">
          <div className="space-y-1">
            <p className="text-[9px] font-black uppercase tracking-[0.5em] text-white/50">Capital Global</p>
            <button onClick={togglePrivacy} className="active:scale-95 transition-transform outline-none group">
              <h1 className="text-white text-5xl font-[1000] tracking-tighter tabular-nums flex items-baseline justify-center gap-2">
                {isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()}
                <span className="text-xl font-bold opacity-30">{currency}</span>
              </h1>
            </button>
          </div>
          
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-3xl px-4 py-1.5 rounded-full border border-white/10">
            <TrendingUp size={12} className="text-accent" />
            <span className="text-[10px] font-black text-white tracking-wide uppercase">
              {stats.currentMonthSavings > 0 ? '+' : ''}{Math.round(stats.currentMonthSavings).toLocaleString()} {currency} ce mois
            </span>
          </div>
        </div>

        {/* Floating Actions Capsule */}
        <div className="absolute bottom-[-24px] left-1/2 -translate-x-1/2 w-[80%] bg-white rounded-[24px] p-1.5 shadow-2xl flex items-center justify-between border border-neutral-100">
          <PortraitAction icon={ArrowUpRight} label="Verser" onClick={() => router.push('/deposit')} active />
          <PortraitAction icon={ArrowDownRight} label="Retirer" onClick={() => router.push('/withdraw')} />
          <PortraitAction icon={ArrowLeftRight} label="Transfert" onClick={() => router.push('/transfer')} highlight />
        </div>
      </header>

      {/* ----------------- MAIN CONTENT AREA ----------------- */}
      <main className="flex-1 min-h-screen portrait:pt-14 portrait:px-5 portrait:pb-28 landscape:p-8 landscape:bg-[#F8FAFC] space-y-6 ios-scroll overflow-x-hidden">
        
        {/* TOP ROW: GLOBAL PROGRESS */}
        <section className="landscape:grid landscape:grid-cols-3 landscape:gap-4 portrait:space-y-4">
          <div className="col-span-2 bg-white rounded-[28px] p-6 shadow-sm border border-neutral-100 flex flex-col justify-between min-h-[160px]">
            <div className="flex justify-between items-start">
              <div className="space-y-0.5">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">Objectif Patrimoine</p>
                <h3 className="text-3xl font-[1000] tracking-tighter">
                  {Math.round(globalProgress)}% <span className="text-xs font-bold text-primary ml-1 uppercase">Validé</span>
                </h3>
              </div>
              <div className="h-11 w-11 rounded-2xl bg-primary/5 flex items-center justify-center text-primary">
                 <Target size={22} />
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="h-2 w-full bg-neutral-50 rounded-full overflow-hidden relative shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${globalProgress}%` }}
                  className="h-full bg-primary rounded-full"
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
              <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-neutral-400">
                <span>Reste : {Math.round(totalTarget - activeGoalsSaved).toLocaleString()} {currency}</span>
              </div>
            </div>
          </div>

          <div className="bg-accent rounded-[28px] p-6 shadow-md shadow-accent/10 flex flex-col justify-between overflow-hidden relative group active:scale-[0.98] transition-all cursor-pointer" onClick={() => router.push('/stats')}>
             <div className="space-y-0.5">
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-900/40">Projection</p>
                <h3 className="text-xl font-[1000] tracking-tighter text-neutral-900">
                  {Math.round(stats.projection).toLocaleString()} {currency}
                </h3>
             </div>
             <div className="flex items-center justify-between text-neutral-900 pt-4">
                <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Fin de mois estimée</p>
                <Zap size={16} className="fill-neutral-900" />
             </div>
          </div>
        </section>

        {/* MIDDLE ROW: CHART */}
        <section className="bg-white rounded-[28px] border border-neutral-100 p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
             <div className="space-y-0.5">
                <h3 className="text-base font-[1000] tracking-tighter">Évolution</h3>
                <p className="text-[9px] font-black text-neutral-300 uppercase tracking-widest">Performances</p>
             </div>
             <div className="flex bg-neutral-50 p-1 rounded-xl border border-neutral-100">
                {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                  <button key={r} onClick={() => setTimeRange(r)} className={cn(
                    "px-3 py-1 rounded-lg text-[9px] font-black transition-all",
                    timeRange === r ? "bg-white text-primary shadow-sm" : "text-neutral-400"
                  )}>
                    {r}
                  </button>
                ))}
             </div>
          </div>

          <div className="h-48 xl:h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorBal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#168FFF" stopOpacity={0.15}/>
                    <stop offset="95%" stopColor="#168FFF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" hide />
                <YAxis hide domain={['dataMin - 50', 'dataMax + 50']} />
                <RechartsTooltip content={({ active, payload }) => {
                  if (active && payload?.length) {
                    return (
                      <div className="bg-neutral-900 px-3 py-2 rounded-xl shadow-xl text-center">
                        <p className="text-xs font-black text-white tabular-nums">{Math.round(Number(payload[0].value)).toLocaleString()} {currency}</p>
                      </div>
                    );
                  }
                  return null;
                }} />
                <Area type="monotone" dataKey="value" stroke="#168FFF" strokeWidth={3} fillOpacity={1} fill="url(#colorBal)" animationDuration={1500} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* BOTTOM ROW: RECENT ACTIVITY */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-[1000] tracking-tighter">Activité Récente</h2>
            <button onClick={() => router.push('/history')} className="text-[9px] font-black uppercase tracking-wider text-primary">
              Voir tout
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5">
            <AnimatePresence mode="popLayout">
              {transactions.slice(0, 4).map((t, idx) => {
                const isPositive = t.amount > 0;
                const isTransfer = t.type === 'transfer';
                return (
                  <motion.div 
                    key={t.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => router.push(`/goal/${t.goalId}`)}
                    className="bg-white p-4 rounded-[22px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer group"
                  >
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center",
                        isTransfer ? "bg-blue-50 text-primary" : isPositive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                      )}>
                        {isTransfer ? <ArrowLeftRight size={18} /> : isPositive ? <ArrowUpRight size={18} /> : <ArrowDownRight size={18} />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[12px] font-black tracking-tight text-neutral-900 truncate max-w-[140px]">
                          {t.goalName}
                        </p>
                        <p className="text-[8px] font-bold text-neutral-300 uppercase">
                          {format(t.timestamp, 'dd MMM', { locale: fr })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-sm font-[1000] tabular-nums tracking-tighter",
                        isTransfer ? "text-neutral-900" : isPositive ? 'text-emerald-500' : 'text-rose-500'
                      )}>
                        {(isPositive && !isTransfer ? '+' : isTransfer ? '' : '-') + Math.abs(Math.round(t.amount)).toLocaleString()}
                      </p>
                      <span className="text-[7px] font-black text-neutral-200 uppercase">{currency}</span>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}

/* ----------------- COMPONENTS ----------------- */

function SidebarAction({ icon: Icon, label, onClick, color }: { icon: any, label: string, onClick: () => void, color: 'primary' | 'neutral' | 'accent' }) {
  const styles = {
    primary: "bg-primary text-white shadow-primary/20",
    neutral: "bg-neutral-50 text-neutral-900 border border-neutral-100",
    accent: "bg-accent text-neutral-900"
  };
  return (
    <button onClick={onClick} className={cn("w-full flex items-center gap-3 p-3.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-[0.97]", styles[color])}>
       <Icon size={16} strokeWidth={3} />
       {label}
       <ArrowRight size={12} className="ml-auto opacity-40" />
    </button>
  );
}

function PortraitAction({ icon: Icon, label, onClick, active = false, highlight = false }: { icon: any, label: string, onClick: () => void, active?: boolean, highlight?: boolean }) {
  return (
    <button onClick={onClick} className="flex-1 flex flex-col items-center gap-1.5 py-3 active:scale-90 transition-transform">
      <div className={cn(
        "h-10 w-10 rounded-xl flex items-center justify-center transition-all",
        highlight ? "bg-accent text-neutral-900" : active ? "bg-primary text-white" : "bg-neutral-50 text-neutral-400"
      )}>
        <Icon size={18} strokeWidth={2.5} />
      </div>
      <span className={cn("text-[8px] font-black uppercase tracking-widest", active || highlight ? "text-neutral-900" : "text-neutral-300")}>{label}</span>
    </button>
  );
}
