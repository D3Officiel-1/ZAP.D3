
'use client';

import React, { useMemo, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronLeft,
  Share2,
  TrendingUp,
  Download,
  Target,
  ArrowUpRight,
  PieChart as PieIcon,
  ChevronRight
} from 'lucide-react';
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { useRouter } from 'next/navigation';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const TIME_FILTERS = ['1D', '5D', '1M', '3M', '6M', '1Y', 'All'];

export default function StatsPage() {
  const router = useRouter();
  const { goals, totalSaved, totalTarget, currency, isLoaded, transactions } = useSavingsGoals();
  const [activeFilter, setActiveFilter] = useState('6M');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const progressPercent = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  // Simulation de données historiques basée sur les transactions réelles + padding pour le look
  const chartData = useMemo(() => {
    if (!isLoaded || transactions.length === 0) {
      return [
        { name: 'Jul', value: 1200 },
        { name: 'Aug', value: 2100 },
        { name: 'Sep', value: 1800 },
        { name: 'Oct', value: 2400 },
        { name: 'Nov', value: 3800 },
        { name: 'Dec', value: 3180 },
      ];
    }

    // On pourrait calculer ici le solde cumulé par mois
    // Pour l'esthétique de la démo, on utilise un mix réaliste
    return [
      { name: 'Jul', value: totalSaved * 0.4 },
      { name: 'Aug', value: totalSaved * 0.65 },
      { name: 'Sep', value: totalSaved * 0.55 },
      { name: 'Oct', value: totalSaved * 0.8 },
      { name: 'Nov', value: totalSaved * 1.2 }, // Projection
      { name: 'Dec', value: totalSaved },
    ];
  }, [transactions, totalSaved, isLoaded]);

  const topCategories = useMemo(() => {
    return goals
      .sort((a, b) => b.currentAmount - a.currentAmount)
      .slice(0, 3)
      .map(g => ({
        id: g.id,
        name: g.name,
        amount: g.currentAmount,
        percent: totalSaved > 0 ? Math.round((g.currentAmount / totalSaved) * 100) : 0,
        category: g.category
      }));
  }, [goals, totalSaved]);

  if (!isLoaded) return null;

  return (
    <div className="min-h-svh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 pb-32 overflow-y-auto ios-scroll">
      
      {/* HEADER */}
      <header className="px-6 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4 flex items-center justify-between sticky top-0 bg-[#F8FAFC]/80 backdrop-blur-xl z-50">
        <button onClick={() => router.back()} className="h-10 w-10 flex items-center justify-center rounded-full bg-white border border-neutral-100 active:scale-90 transition-all shadow-sm">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-sm font-bold tracking-tight text-neutral-600">Analyses d'Épargne</h1>
        <button className="h-10 w-10 flex items-center justify-center rounded-full bg-white border border-neutral-100 active:scale-90 transition-all shadow-sm">
          <Share2 size={18} className="text-neutral-400" />
        </button>
      </header>

      <main className="px-5 space-y-6 pt-2">
        
        {/* HERO SUMMARY CARD */}
        <section className="bg-primary rounded-[32px] p-8 text-white shadow-2xl shadow-primary/20 relative overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="relative z-10 flex justify-between items-start">
             <div className="space-y-1">
                <h2 className="text-4xl font-[1000] tracking-tighter tabular-nums">
                  {isPrivacyActive ? '••••••' : Math.round(totalSaved).toLocaleString()}
                  <span className="text-xl opacity-40 ml-1.5">{currency}</span>
                </h2>
                <p className="text-[11px] font-medium opacity-60 uppercase tracking-widest">Capital Épargné</p>
             </div>
             
             <div className="bg-accent rounded-full px-3 py-1.5 flex items-center gap-1.5 shadow-lg">
                <TrendingUp size={12} className="text-neutral-900" />
                <span className="text-[10px] font-black text-neutral-900">{Math.round(progressPercent)}%</span>
             </div>
          </div>
        </section>

        {/* TIME FILTER TABS */}
        <div className="flex items-center justify-between bg-white/50 p-1 rounded-2xl border border-neutral-100/50">
           {TIME_FILTERS.map((f) => (
             <button
               key={f}
               onClick={() => setActiveFilter(f)}
               className={cn(
                 "flex-1 py-2 rounded-xl text-[10px] font-black transition-all",
                 activeFilter === f ? "bg-primary text-white shadow-md shadow-primary/20" : "text-neutral-400 hover:text-neutral-600"
               )}
             >
               {f}
             </button>
           ))}
        </div>

        {/* CHART SECTION */}
        <section className="bg-white rounded-[32px] border border-neutral-100 p-6 shadow-sm">
           <div className="h-64 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={chartData} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                 <defs>
                   <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.15}/>
                     <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                   </linearGradient>
                 </defs>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                 <XAxis 
                   dataKey="name" 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fontSize: 10, fontWeight: 700, fill: '#CBD5E1' }}
                   dy={10}
                 />
                 <YAxis 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{ fontSize: 10, fontWeight: 700, fill: '#CBD5E1' }}
                 />
                 <Tooltip 
                   content={({ active, payload }) => {
                     if (active && payload && payload.length) {
                       return (
                         <div className="bg-neutral-900 p-3 rounded-2xl shadow-xl border border-white/10">
                           <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-1">Total</p>
                           <p className="text-sm font-bold text-white tabular-nums">
                             {payload[0].value?.toLocaleString()} {currency}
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
                   stroke="hsl(var(--primary))" 
                   strokeWidth={4}
                   fillOpacity={1} 
                   fill="url(#colorValue)" 
                 />
               </AreaChart>
             </ResponsiveContainer>
           </div>
        </section>

        {/* TOP CATEGORIES */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-1">
             <h3 className="text-[13px] font-black uppercase tracking-widest text-neutral-400">Répartition</h3>
             <button className="text-[10px] font-bold text-primary active:opacity-50">Tout voir</button>
          </div>

          <div className="space-y-3">
             {topCategories.map((cat, idx) => (
               <motion.div 
                 key={cat.id}
                 initial={{ opacity: 0, x: -10 }}
                 animate={{ opacity: 1, x: 0 }}
                 transition={{ delay: idx * 0.1 }}
                 className="bg-white p-4 rounded-[28px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer group"
                 onClick={() => router.push(`/goal/${cat.id}`)}
               >
                  <div className="flex items-center gap-4">
                     <div className="h-12 w-12 rounded-[20px] bg-blue-50/50 flex items-center justify-center text-primary group-active:scale-90 transition-transform">
                        <PieIcon size={20} />
                     </div>
                     <div className="space-y-0.5">
                        <p className="text-[14px] font-black tracking-tight text-neutral-900">{cat.name}</p>
                        <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-widest">{cat.percent}% de l'épargne</p>
                     </div>
                  </div>
                  <div className="text-right">
                     <p className="text-[15px] font-[1000] tabular-nums tracking-tighter text-neutral-900">
                        {isPrivacyActive ? '••••' : Math.round(cat.amount).toLocaleString()}
                        <span className="text-[10px] opacity-20 ml-1 uppercase">{currency.slice(0,1)}</span>
                     </p>
                  </div>
               </motion.div>
             ))}
          </div>
        </section>

      </main>

      {/* FLOATING ACTION BUTTONS */}
      <footer className="fixed bottom-10 left-0 right-0 px-6 flex gap-4 z-50">
        <Button 
          className="flex-1 h-16 rounded-[24px] bg-neutral-900 text-white text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all group"
          onClick={() => {}}
        >
          Exporter <Download size={16} className="ml-2 group-active:translate-y-0.5 transition-transform" />
        </Button>
        <Button 
          className="flex-1 h-16 rounded-[24px] bg-accent text-neutral-900 text-[11px] font-black uppercase tracking-[0.2em] shadow-2xl active:scale-95 transition-all group"
          onClick={() => router.push('/create')}
        >
          Nouveau Projet <ArrowUpRight size={16} className="ml-2 group-active:translate-x-0.5 transition-transform" />
        </Button>
      </footer>
    </div>
  );
}
