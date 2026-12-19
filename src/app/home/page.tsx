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
      <aside className="hidden landscape:flex w-[35%] xl:w-[30%] min-h-screen bg-white border-r border-neutral-100 flex-col sticky top-0 z-50 p-10 overflow-y-auto hide-scrollbar">
        <header className="space-y-12">
          <div className="flex items-center gap-3">
             <div className="h-10 w-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-xl shadow-primary/30">
                <LayoutDashboard size={20} strokeWidth={2.5} />
             </div>
             <h2 className="text-xl font-[1000] tracking-tighter">ELITE CONSOLE<span className="text-primary">.</span></h2>
          </div>

          <div className="space-y-6">
            <div className="space-y-1">
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-300">Solde Consolidé</p>
              <button onClick={togglePrivacy} className="group flex items-baseline gap-3 active:scale-95 transition-transform text-left">
                <h1 className="text-5xl xl:text-6xl font-[1000] tracking-tighter tabular-nums leading-none">
                  {isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()}
                </h1>
                <span className="text-2xl font-bold text-primary opacity-40">{currency}</span>
                {isPrivacyActive ? <EyeOff size={20} className="text-primary ml-2" /> : <Eye size={20} className="text-neutral-200 ml-2" />}
              </button>
            </div>

            <div className="flex items-center gap-2 bg-emerald-50 px-4 py-2 rounded-2xl border border-emerald-100 w-fit">
              <TrendingUp size={14} className="text-emerald-500" />
              <span className="text-[11px] font-black text-emerald-600 uppercase tracking-tight">
                {stats.currentMonthSavings > 0 ? '+' : ''}{Math.round(stats.currentMonthSavings).toLocaleString()} {currency} CE MOIS
              </span>
            </div>
          </div>

          <nav className="space-y-3 pt-6">
            <p className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-2 mb-4">Opérations Directes</p>
            <SidebarAction icon={ArrowUpRight} label="Verser Capital" onClick={() => router.push('/deposit')} color="primary" />
            <SidebarAction icon={ArrowDownRight} label="Effectuer Retrait" onClick={() => router.push('/withdraw')} color="neutral" />
            <SidebarAction icon={ArrowLeftRight} label="Transfert Interne" onClick={() => router.push('/transfer')} color="accent" />
          </nav>

          <div className="pt-10 space-y-4">
             <div className="bg-primary/5 rounded-3xl p-6 border border-primary/10 space-y-3">
                <div className="flex justify-between items-center">
                  <p className="text-[10px] font-black uppercase tracking-widest text-primary">Discipline d'épargne</p>
                  <ShieldCheck size={16} className="text-primary opacity-40" />
                </div>
                <div className="space-y-1">
                   <p className="text-2xl font-black">{Math.round(globalProgress)}%</p>
                   <div className="h-1.5 w-full bg-primary/10 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${globalProgress}%` }} className="h-full bg-primary" transition={{ duration: 2 }} />
                   </div>
                </div>
             </div>
          </div>
        </header>
        
        <footer className="mt-auto pt-10 text-[9px] font-black uppercase tracking-[0.3em] text-neutral-200">
           Elite Core Systems v4.0.0
        </footer>
      </aside>

      {/* ----------------- PORTRAIT HERO (TOP) ----------------- */}
      <header className="landscape:hidden bg-primary pt-[calc(env(safe-area-inset-top)+2rem)] pb-16 px-8 rounded-b-[50px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0">
        <div className="absolute top-[-20%] right-[-10%] w-[400px] h-[400px] bg-white/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] left-[-20%] w-[300px] h-[300px] bg-black/10 rounded-full blur-[80px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-8">
          <div className="space-y-2">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white/50">Capital Elite</p>
            <button onClick={togglePrivacy} className="active:scale-95 transition-transform outline-none group">
              <h1 className="text-white text-giga tabular-nums flex items-baseline justify-center gap-3">
                {isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()}
                <span className="text-2xl font-bold opacity-30">{currency}</span>
              </h1>
            </button>
          </div>
          
          <div className="flex items-center gap-2 bg-white/10 backdrop-blur-3xl px-5 py-2 rounded-full border border-white/10 shadow-xl">
            <TrendingUp size={14} className="text-accent" />
            <span className="text-[12px] font-black text-white tracking-wide uppercase">
              {stats.currentMonthSavings > 0 ? '+' : ''}{Math.round(stats.currentMonthSavings).toLocaleString()} {currency} ce mois
            </span>
          </div>
        </div>

        {/* Floating Actions Capsule */}
        <div className="absolute bottom-[-28px] left-1/2 -translate-x-1/2 w-[85%] bg-white rounded-[32px] p-2 shadow-2xl flex items-center justify-between border border-neutral-100">
          <PortraitAction icon={ArrowUpRight} label="Verser" onClick={() => router.push('/deposit')} active />
          <PortraitAction icon={ArrowDownRight} label="Retirer" onClick={() => router.push('/withdraw')} />
          <PortraitAction icon={ArrowLeftRight} label="Transfert" onClick={() => router.push('/transfer')} highlight />
        </div>
      </header>

      {/* ----------------- MAIN CONTENT AREA ----------------- */}
      <main className="flex-1 min-h-screen portrait:pt-16 portrait:px-6 portrait:pb-32 landscape:p-10 landscape:bg-[#F8FAFC] space-y-8 ios-scroll overflow-x-hidden">
        
        {/* TOP ROW: GLOBAL PROGRESS (Landscape only as horizontal card) */}
        <section className="landscape:grid landscape:grid-cols-3 landscape:gap-6 portrait:space-y-6">
          <div className="col-span-2 bg-white portrait:bg-white rounded-[40px] p-8 portrait:p-6 shadow-xl shadow-neutral-200/40 border border-neutral-100 flex flex-col justify-between min-h-[180px]">
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-neutral-300">Patrimoine Global</p>
                <h3 className="text-4xl font-[1000] tracking-tighter">
                  {Math.round(globalProgress)}% <span className="text-lg font-bold text-primary ml-1 uppercase">Accompli</span>
                </h3>
              </div>
              <div className="h-14 w-14 rounded-3xl bg-primary/5 flex items-center justify-center text-primary">
                 <Target size={28} />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="h-3 w-full bg-neutral-50 rounded-full overflow-hidden relative shadow-inner">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${globalProgress}%` }}
                  className="h-full bg-primary rounded-full shadow-[0_0_20px_rgba(22,143,255,0.4)]"
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-neutral-400">
                <span>Reste : {Math.round(totalTarget - activeGoalsSaved).toLocaleString()} {currency}</span>
                <span className="text-primary">Objectif : {Math.round(totalTarget).toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-accent rounded-[40px] p-8 portrait:p-6 shadow-xl shadow-accent/20 flex flex-col justify-between overflow-hidden relative group active:scale-[0.98] transition-all cursor-pointer" onClick={() => router.push('/stats')}>
             <div className="absolute top-[-20%] right-[-10%] w-32 h-32 bg-white/20 rounded-full blur-2xl group-hover:scale-125 transition-transform" />
             <div className="space-y-1">
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-neutral-900/40">Projection</p>
                <h3 className="text-2xl font-[1000] tracking-tighter text-neutral-900">
                  Est. {Math.round(stats.projection).toLocaleString()} {currency}
                </h3>
             </div>
             <div className="flex items-center justify-between text-neutral-900 pt-4">
                <p className="text-[10px] font-black uppercase tracking-widest">Fin de mois</p>
                <Zap size={20} className="fill-neutral-900" />
             </div>
          </div>
        </section>

        {/* MIDDLE ROW: CHART & ANALYSIS */}
        <section className="grid grid-cols-1 landscape:grid-cols-2 gap-8">
           {/* Chart Bento */}
           <div className="bg-white rounded-[40px] border border-neutral-100 p-8 portrait:p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                 <div className="space-y-1">
                    <h3 className="text-lg font-[1000] tracking-tighter">Évolution Temporelle</h3>
                    <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">Performances historiques</p>
                 </div>
                 <div className="flex bg-neutral-50 p-1.5 rounded-2xl border border-neutral-100">
                    {(['7D', '30D', '12M'] as TimeRange[]).map((r) => (
                      <button key={r} onClick={() => setTimeRange(r)} className={cn(
                        "px-4 py-1.5 rounded-xl text-[10px] font-black transition-all",
                        timeRange === r ? "bg-white text-primary shadow-sm" : "text-neutral-400"
                      )}>
                        {r}
                      </button>
                    ))}
                 </div>
              </div>

              <div className="h-56 xl:h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="colorBal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#168FFF" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#168FFF" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" hide />
                    <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
                    <RechartsTooltip content={({ active, payload }) => {
                      if (active && payload?.length) {
                        return (
                          <div className="bg-neutral-900 px-4 py-3 rounded-2xl shadow-2xl border border-white/10 text-center">
                            <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">{payload[0].payload.name}</p>
                            <p className="text-lg font-black text-white tabular-nums">{Math.round(Number(payload[0].value)).toLocaleString()} {currency}</p>
                          </div>
                        );
                      }
                      return null;
                    }} />
                    <Area type="monotone" dataKey="value" stroke="#168FFF" strokeWidth={5} fillOpacity={1} fill="url(#colorBal)" animationDuration={2000} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
           </div>

           {/* Analysis Bento */}
           <div className="space-y-6">
              <div className="flex items-center gap-2 px-2">
                <PieChart size={18} className="text-primary" />
                <h2 className="text-lg font-[1000] tracking-tighter">Insights Stratégiques</h2>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                 <InsightCard 
                    icon={Wallet} 
                    title="Liquidités Totales" 
                    value={`${Math.round(stats.income).toLocaleString()} ${currency}`} 
                    desc="Cumul de tous vos dépôts validés."
                    color="primary"
                 />
                 <InsightCard 
                    icon={Calendar} 
                    title="Prochaine Échéance" 
                    value={goals[0]?.name || "Aucun projet"} 
                    desc={goals[0]?.targetDate ? `Prévu pour le ${format(goals[0].targetDate, 'dd MMM yyyy', { locale: fr })}` : "Définissez une date cible."}
                    color="neutral"
                    onClick={() => goals[0] && router.push(`/goal/${goals[0].id}`)}
                 />
              </div>
           </div>
        </section>

        {/* BOTTOM ROW: RECENT ACTIVITY */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <LayoutDashboard size={18} className="text-neutral-400" />
              <h2 className="text-lg font-[1000] tracking-tighter">Mouvements Récents</h2>
            </div>
            <button onClick={() => router.push('/history')} className="group flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-primary bg-primary/5 px-4 py-2 rounded-full hover:bg-primary/10 transition-all">
              Journal Complet <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          <div className="grid grid-cols-1 landscape:grid-cols-2 gap-3">
            <AnimatePresence mode="popLayout">
              {transactions.slice(0, 6).map((t, idx) => {
                const isPositive = t.amount > 0;
                const isTransfer = t.type === 'transfer';
                return (
                  <motion.div 
                    key={t.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => router.push(`/goal/${t.goalId}`)}
                    className="bg-white p-5 rounded-[32px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer relative overflow-hidden group"
                  >
                    <div className={cn(
                      "absolute left-0 top-5 bottom-5 w-1.5 rounded-r-full transition-all group-hover:w-2",
                      isTransfer ? "bg-primary" : isPositive ? "bg-emerald-500" : "bg-rose-500"
                    )} />
                    <div className="flex items-center gap-5 ml-2">
                      <div className={cn(
                        "h-12 w-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110",
                        isTransfer ? "bg-blue-50 text-primary" : isPositive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"
                      )}>
                        {isTransfer ? <ArrowLeftRight size={20} /> : isPositive ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />}
                      </div>
                      <div className="space-y-0.5">
                        <p className="text-[14px] font-black tracking-tight text-neutral-900 truncate max-w-[160px]">
                          {isTransfer && t.otherGoalName ? `${t.otherGoalName} ➔ ${t.goalName}` : t.goalName}
                        </p>
                        <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-[0.2em]">
                          {format(t.timestamp, 'dd MMM • HH:mm', { locale: fr })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={cn(
                        "text-lg font-[1000] tabular-nums tracking-tighter",
                        isTransfer ? "text-neutral-900" : isPositive ? 'text-emerald-500' : 'text-rose-500'
                      )}>
                        {(isPositive && !isTransfer ? '+' : isTransfer ? '' : '-') + Math.abs(Math.round(t.amount)).toLocaleString()}
                      </p>
                      <span className="text-[8px] font-black text-neutral-200 uppercase tracking-widest">{currency}</span>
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
    accent: "bg-accent text-neutral-900 shadow-accent/20"
  };
  return (
    <button onClick={onClick} className={cn("w-full flex items-center gap-4 p-4 rounded-[22px] font-black text-[11px] uppercase tracking-widest transition-all active:scale-[0.97] hover:brightness-105", styles[color])}>
       <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", color === 'primary' ? 'bg-white/10' : 'bg-black/5')}>
          <Icon size={18} strokeWidth={3} />
       </div>
       {label}
       <ArrowRight size={14} className="ml-auto opacity-40" />
    </button>
  );
}

function PortraitAction({ icon: Icon, label, onClick, active = false, highlight = false }: { icon: any, label: string, onClick: () => void, active?: boolean, highlight?: boolean }) {
  return (
    <button onClick={onClick} className="flex-1 flex flex-col items-center gap-2 py-4 active:scale-90 transition-transform">
      <div className={cn(
        "h-12 w-12 rounded-2xl flex items-center justify-center transition-all shadow-sm",
        highlight ? "bg-accent text-neutral-900" : active ? "bg-primary text-white" : "bg-neutral-50 text-neutral-400"
      )}>
        <Icon size={22} strokeWidth={2.5} />
      </div>
      <span className={cn("text-[9px] font-black uppercase tracking-widest", active || highlight ? "text-neutral-900" : "text-neutral-300")}>{label}</span>
    </button>
  );
}

function InsightCard({ icon: Icon, title, value, desc, color, onClick }: { icon: any, title: string, value: string, desc: string, color: 'primary' | 'neutral', onClick?: () => void }) {
  return (
    <div onClick={onClick} className={cn(
      "bg-white rounded-[32px] p-6 border border-neutral-100 shadow-sm flex items-center gap-5 transition-all group",
      onClick && "active:scale-[0.98] cursor-pointer"
    )}>
       <div className={cn(
         "h-14 w-14 rounded-3xl flex items-center justify-center shrink-0 transition-transform group-hover:rotate-6",
         color === 'primary' ? "bg-primary/10 text-primary" : "bg-neutral-50 text-neutral-400"
       )}>
          <Icon size={24} />
       </div>
       <div className="space-y-0.5 min-w-0">
          <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">{title}</p>
          <p className="text-xl font-[1000] tracking-tighter truncate">{value}</p>
          <p className="text-[9px] font-bold text-neutral-400 leading-tight line-clamp-1">{desc}</p>
       </div>
       {onClick && <ChevronRight size={18} className="ml-auto text-neutral-200" />}
    </div>
  );
}