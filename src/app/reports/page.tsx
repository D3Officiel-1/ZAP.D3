
'use client';

import React, { useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { 
  FileText, 
  Calendar, 
  Printer, 
  Share2, 
  ChevronLeft, 
  ChevronRight, 
  Download,
  Target,
  Trophy,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  TrendingUp,
  BarChart3,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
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
  subDays,
  subMonths,
  subYears
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { 
  Area, 
  AreaChart, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase/auth/use-user';

type ReportType = 'summary' | 'goals' | 'challenges' | 'movements';
type PeriodType = 'day' | 'week' | 'month' | 'year' | 'custom';

const COLORS = ['#168FFF', '#34C759', '#FF9500', '#FF3B30', '#AF52DE'];

export default function ReportsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user } = useUser();
  const { goals, transactions, challenges, currency, activeGoalsSaved, isLoaded } = useSavingsGoals();
  const reportRef = useRef<HTMLDivElement>(null);

  const [reportType, setReportType] = useState<ReportType>('summary');
  const [period, setPeriod] = useState<PeriodType>('month');
  const [isGenerating, setIsGenerating] = useState(false);

  const currentInterval = useMemo(() => {
    const now = new Date();
    switch (period) {
      case 'day': return { start: startOfDay(now), end: endOfDay(now) };
      case 'week': return { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) };
      case 'month': return { start: startOfMonth(now), end: endOfMonth(now) };
      case 'year': return { start: startOfYear(now), end: endOfYear(now) };
      default: return { start: startOfMonth(now), end: endOfMonth(now) };
    }
  }, [period]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => 
      isWithinInterval(new Date(t.timestamp), currentInterval)
    );
  }, [transactions, currentInterval]);

  const stats = useMemo(() => {
    const deposits = filteredTransactions.filter(t => t.amount > 0 && t.type !== 'transfer');
    const withdrawals = filteredTransactions.filter(t => t.amount < 0 && t.type !== 'transfer');
    
    return {
      totalDeposits: deposits.reduce((s, t) => s + t.amount, 0),
      totalWithdrawals: Math.abs(withdrawals.reduce((s, t) => s + t.amount, 0)),
      count: filteredTransactions.length,
      net: filteredTransactions.reduce((s, t) => s + t.amount, 0)
    };
  }, [filteredTransactions]);

  const chartData = useMemo(() => {
    // Agrégation simple pour le graphique du rapport
    const data: any[] = [];
    const groups: Record<string, number> = {};
    
    filteredTransactions.forEach(t => {
      const label = format(t.timestamp, period === 'year' ? 'MMM' : 'dd/MM');
      groups[label] = (groups[label] || 0) + t.amount;
    });

    return Object.entries(groups).map(([name, value]) => ({ name, value }));
  }, [filteredTransactions, period]);

  const handlePrint = () => {
    window.print();
  };

  const handleShare = async () => {
    if (!navigator.share) {
      toast({ title: "Action non supportée", description: "Le partage n'est pas disponible sur ce navigateur." });
      return;
    }

    try {
      await navigator.share({
        title: `Rapport Financier - ${format(new Date(), 'dd MMMM yyyy')}`,
        text: `Voici mon bilan Elite Financial : ${Math.round(stats.totalDeposits).toLocaleString()} ${currency} épargnés ce mois-ci.`,
        url: window.location.href
      });
    } catch (e) {
      console.error(e);
    }
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] antialiased pb-20 print:bg-white print:pb-0">
      {/* HEADER PRINT HIDDEN */}
      <header className="fixed inset-x-0 top-0 z-50 bg-[#F2F2F7]/80 backdrop-blur-2xl border-b border-black/[0.05] pt-safe print:hidden">
        <div className="mx-auto flex h-12 max-w-xl items-center justify-between px-4">
          <button onClick={() => router.back()} className="flex items-center text-primary font-semibold">
            <ChevronLeft size={24} strokeWidth={2.5} className="-ml-1" /> Profil
          </button>
          <h1 className="text-[17px] font-bold">Centre de Rapports</h1>
          <div className="flex items-center gap-4">
             <button onClick={handleShare} className="text-primary"><Share2 size={20} /></button>
             <button onClick={handlePrint} className="text-primary"><Printer size={20} /></button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-4 pt-[calc(env(safe-area-inset-top)+64px)] print:pt-0 print:max-w-none">
        
        {/* CONTROLS - HIDDEN ON PRINT */}
        <section className="space-y-6 mb-8 print:hidden">
           <div className="space-y-3">
              <p className="text-[11px] font-black uppercase tracking-widest text-neutral-400 px-1">Type de Document</p>
              <div className="flex bg-neutral-200/50 p-1 rounded-2xl">
                 {[
                   { id: 'summary', label: 'Bilan', icon: FileText },
                   { id: 'goals', label: 'Projets', icon: Target },
                   { id: 'movements', label: 'Flux', icon: BarChart3 }
                 ].map(t => (
                   <button 
                     key={t.id} 
                     onClick={() => setReportType(t.id as ReportType)}
                     className={cn(
                       "flex-1 py-2 rounded-xl flex items-center justify-center gap-2 text-[12px] font-bold transition-all",
                       reportType === t.id ? "bg-white shadow-sm text-neutral-900" : "text-neutral-500"
                     )}
                   >
                     <t.icon size={14} /> {t.label}
                   </button>
                 ))}
              </div>
           </div>

           <div className="space-y-3">
              <p className="text-[11px] font-black uppercase tracking-widest text-neutral-400 px-1">Période d'Analyse</p>
              <div className="flex gap-2 overflow-x-auto hide-scrollbar -mx-4 px-4">
                 {[
                   { id: 'day', label: 'Aujourd\'hui' },
                   { id: 'week', label: 'Semaine' },
                   { id: 'month', label: 'Mois' },
                   { id: 'year', label: 'Année' }
                 ].map(p => (
                   <button 
                     key={p.id} 
                     onClick={() => setPeriod(p.id as PeriodType)}
                     className={cn(
                       "shrink-0 px-4 py-2 rounded-full text-[13px] font-bold transition-all",
                       period === p.id ? "bg-neutral-900 text-white" : "bg-white text-neutral-400 border border-neutral-100"
                     )}
                   >
                     {p.label}
                   </button>
                 ))}
              </div>
           </div>
        </section>

        {/* THE REPORT DOCUMENT */}
        <div ref={reportRef} className="bg-white rounded-[32px] p-8 shadow-apple border border-neutral-100 print:shadow-none print:border-none print:p-0">
           {/* DOCUMENT HEADER */}
           <div className="flex justify-between items-start mb-12">
              <div className="space-y-1">
                 <h2 className="text-2xl font-[1000] tracking-tighter uppercase">Elite Financial<span className="text-primary">.</span></h2>
                 <p className="text-[10px] font-black uppercase tracking-[0.4em] text-neutral-300">Rapport de Gestion Privée</p>
              </div>
              <div className="text-right">
                 <p className="text-[13px] font-bold">{format(new Date(), 'dd MMM yyyy', { locale: fr })}</p>
                 <p className="text-[10px] font-medium text-neutral-400 uppercase tracking-widest">Ref: D3-{Date.now().toString().slice(-6)}</p>
              </div>
           </div>

           {/* REPORT TITLE */}
           <div className="mb-10">
              <h3 className="text-3xl font-black tracking-tight leading-tight">
                {reportType === 'summary' ? 'Bilan de Patrimoine' : 
                 reportType === 'goals' ? 'Suivi des Objectifs' : 'Analyse des Flux'}
              </h3>
              <p className="text-sm font-medium text-neutral-400 mt-1">
                Période du {format(currentInterval.start, 'dd MMMM', { locale: fr })} au {format(currentInterval.end, 'dd MMMM yyyy', { locale: fr })}
              </p>
           </div>

           {/* KEY FIGURES */}
           <div className="grid grid-cols-2 gap-6 mb-12">
              <div className="p-5 bg-neutral-50 rounded-3xl space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Total Versé</p>
                 <p className="text-2xl font-[1000] tracking-tighter text-emerald-500">
                    +{Math.round(stats.totalDeposits).toLocaleString()} <span className="text-xs uppercase opacity-40">{currency}</span>
                 </p>
              </div>
              <div className="p-5 bg-neutral-50 rounded-3xl space-y-1">
                 <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Total Retiré</p>
                 <p className="text-2xl font-[1000] tracking-tighter text-rose-500">
                    -{Math.round(stats.totalWithdrawals).toLocaleString()} <span className="text-xs uppercase opacity-40">{currency}</span>
                 </p>
              </div>
           </div>

           {/* MAIN CHART */}
           <div className="mb-12">
              <div className="flex items-center gap-2 mb-6">
                 <TrendingUp size={16} className="text-primary" />
                 <h4 className="text-[12px] font-black uppercase tracking-widest">Courbe de Performance</h4>
              </div>
              <div className="h-[240px] w-full">
                 <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                       <defs>
                          <linearGradient id="reportColor" x1="0" y1="0" x2="0" y2="1">
                             <stop offset="5%" stopColor="#168FFF" stopOpacity={0.3}/>
                             <stop offset="95%" stopColor="#168FFF" stopOpacity={0}/>
                          </linearGradient>
                       </defs>
                       <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700 }} />
                       <YAxis hide />
                       <Area 
                          type="monotone" 
                          dataKey="value" 
                          stroke="#168FFF" 
                          strokeWidth={4} 
                          fillOpacity={1} 
                          fill="url(#reportColor)" 
                       />
                    </AreaChart>
                 </ResponsiveContainer>
              </div>
           </div>

           {/* DETAILED DATA BASED ON TYPE */}
           <div className="space-y-8">
              {reportType === 'summary' && (
                <>
                  <div className="space-y-4">
                     <h4 className="text-[12px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100 pb-2">État Global</h4>
                     <div className="flex justify-between items-baseline">
                        <span className="text-sm font-bold text-neutral-500">Patrimoine Actuel</span>
                        <span className="text-xl font-black">{Math.round(activeGoalsSaved).toLocaleString()} {currency}</span>
                     </div>
                     <div className="flex justify-between items-baseline">
                        <span className="text-sm font-bold text-neutral-500">Nombre d'opérations</span>
                        <span className="text-xl font-black">{stats.count}</span>
                     </div>
                     <div className="flex justify-between items-baseline">
                        <span className="text-sm font-bold text-neutral-500">Variation Nette</span>
                        <span className={cn("text-xl font-black", stats.net >= 0 ? "text-emerald-500" : "text-rose-500")}>
                           {stats.net >= 0 ? '+' : ''}{Math.round(stats.net).toLocaleString()} {currency}
                        </span>
                     </div>
                  </div>
                </>
              )}

              {reportType === 'goals' && (
                <div className="space-y-4">
                   <h4 className="text-[12px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100 pb-2">Répartition des Objectifs</h4>
                   <div className="space-y-4">
                      {goals.filter(g => g.currentAmount > 0).map(g => (
                        <div key={g.id} className="flex items-center gap-4">
                           <div className="h-10 w-10 rounded-xl flex items-center justify-center text-white shrink-0" style={{ backgroundColor: g.color || '#168FFF' }}>
                              <Target size={20} />
                           </div>
                           <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold truncate">{g.name}</p>
                              <div className="h-1.5 w-full bg-neutral-100 rounded-full mt-1.5 overflow-hidden">
                                 <div className="h-full" style={{ width: `${Math.min(100, (g.currentAmount/g.targetAmount)*100)}%`, backgroundColor: g.color || '#168FFF' }} />
                              </div>
                           </div>
                           <p className="text-sm font-black tabular-nums">{Math.round((g.currentAmount/g.targetAmount)*100)}%</p>
                        </div>
                      ))}
                   </div>
                </div>
              )}

              {reportType === 'movements' && (
                <div className="space-y-4">
                   <h4 className="text-[12px] font-black uppercase tracking-widest text-neutral-400 border-b border-neutral-100 pb-2">Derniers Flux de la Période</h4>
                   <div className="divide-y divide-neutral-50">
                      {filteredTransactions.slice(0, 10).map(t => (
                        <div key={t.id} className="py-3 flex justify-between items-center">
                           <div className="flex items-center gap-3">
                              {t.amount > 0 ? <ArrowUpRight size={14} className="text-emerald-500" /> : <ArrowDownRight size={14} className="text-rose-500" />}
                              <div>
                                 <p className="text-[13px] font-bold">{t.goalName}</p>
                                 <p className="text-[10px] text-neutral-400">{format(t.timestamp, 'dd MMM, HH:mm')}</p>
                              </div>
                           </div>
                           <p className={cn("text-[13px] font-black tabular-nums", t.amount > 0 ? "text-emerald-500" : "text-neutral-900")}>
                              {t.amount > 0 ? '+' : ''}{Math.round(t.amount).toLocaleString()}
                           </p>
                        </div>
                      ))}
                   </div>
                </div>
              )}
           </div>

           {/* DOCUMENT FOOTER */}
           <div className="mt-16 pt-8 border-t border-dashed border-neutral-200">
              <div className="flex items-center gap-3 p-4 bg-primary/5 rounded-2xl">
                 <Info size={16} className="text-primary shrink-0" />
                 <p className="text-[10px] font-medium text-primary/70 leading-relaxed">
                    Ce document est une synthèse générée automatiquement par Elite Financial. Il ne constitue pas un relevé bancaire officiel mais un outil d'aide à la décision patrimoniale.
                 </p>
              </div>
              <p className="text-center text-[9px] font-bold text-neutral-300 mt-8 uppercase tracking-[0.3em]">Certification Elite Financial D3</p>
           </div>
        </div>

        <div className="mt-8 pb-20 print:hidden text-center">
           <p className="text-[12px] font-bold text-neutral-400 uppercase tracking-widest">Fin du document</p>
        </div>
      </main>

      {/* FAB FOR PRINT (Mobile friendly) */}
      <div className="fixed bottom-24 right-6 print:hidden">
         <button 
           onClick={handlePrint}
           className="h-16 w-16 rounded-full bg-primary text-white shadow-2xl flex items-center justify-center active:scale-90 transition-all"
         >
            <Printer size={24} />
         </button>
      </div>

      <NavigationDock />
    </div>
  );
}
