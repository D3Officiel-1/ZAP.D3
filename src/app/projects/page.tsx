'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  Target, 
  ChevronLeft,
  Search,
  SlidersHorizontal,
  ChevronDown,
  Plus,
  PieChart,
  EyeOff,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import { Input } from '@/components/ui/input';
import { differenceInDays } from 'date-fns';
import { useUser } from '@/firebase/auth/use-user';

export default function ProjectsListPage() {
  const { goals, addGoal, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const { user } = useUser();
  const router = useRouter();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'target' | 'name'>('recent');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const filteredAndSortedGoals = useMemo(() => {
    let result = goals.filter(goal => {
      const matchesSearch = goal.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'all' || goal.category === filterCategory;
      return matchesSearch && matchesCategory;
    });

    switch (sortBy) {
      case 'name': result.sort((a, b) => a.name.localeCompare(b.name)); break;
      case 'progress': result.sort((a, b) => (b.currentAmount / b.targetAmount) - (a.currentAmount / a.targetAmount)); break;
      case 'target': result.sort((a, b) => b.targetAmount - a.targetAmount); break;
      default: result.sort((a, b) => b.createdAt - a.createdAt); break;
    }
    return result;
  }, [goals, searchQuery, sortBy, filterCategory]);

  const globalProgress = totalTarget > 0 ? Math.min(100, (activeGoalsSaved / totalTarget) * 100) : 0;

  if (!isLoaded) return null;

  return (
    <div className="min-h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 pb-32 overflow-y-auto ios-scroll">
      
      {/* HEADER */}
      <header className="px-6 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4 flex items-center justify-between sticky top-0 bg-[#F8FAFC]/80 backdrop-blur-xl z-50">
        <button onClick={() => router.push('/home')} className="h-10 w-10 flex items-center justify-center rounded-full bg-white border border-neutral-100 active:scale-90 transition-all shadow-sm">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-lg font-bold tracking-tight">Mes Coffres</h1>
        <AddGoalDialog onAddGoal={addGoal} />
      </header>

      <main className="px-5 space-y-8">
        
        {/* PREMIUM CARD (VIRTUAL CARD FEEL) */}
        <section className="relative h-[220px] w-full rounded-[32px] blue-gradient shadow-2xl shadow-primary/30 overflow-hidden p-7 flex flex-col justify-between group active:scale-[0.98] transition-all">
          <div className="absolute top-[-10%] right-[-10%] w-48 h-48 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 p-6 opacity-20 group-active:opacity-40 transition-opacity">
             <div className="flex -space-x-4">
                <div className="h-12 w-12 rounded-full bg-white/80" />
                <div className="h-12 w-12 rounded-full bg-[#FFEE00]" />
             </div>
          </div>

          <div className="relative z-10 flex justify-between items-start">
             <div className="space-y-1">
                <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">D3 ELITE PLATINUM</p>
                <div className="h-8 w-11 bg-accent rounded-md flex items-center justify-center shadow-inner overflow-hidden">
                   <div className="w-full h-[1px] bg-black/10 my-0.5" />
                </div>
             </div>
             <p className="text-[10px] font-black uppercase tracking-widest bg-white/20 px-3 py-1 rounded-full border border-white/10">Épargne</p>
          </div>

          <div className="relative z-10 space-y-4">
             <p className="text-2xl font-mono tracking-[0.25em] text-white/90">
               {isPrivacyActive ? '•••• •••• •••• 8821' : '4022 1823 0922 4821'}
             </p>
             <div className="flex justify-between items-end">
                <div className="space-y-1">
                   <p className="text-[8px] font-black uppercase tracking-widest opacity-50">Solde Global</p>
                   <p className="text-2xl font-[1000] tracking-tighter tabular-nums">
                     {isPrivacyActive ? '••••••' : Math.round(activeGoalsSaved).toLocaleString()} <span className="text-sm opacity-40">{currency}</span>
                   </p>
                </div>
                <div className="text-right">
                   <p className="text-[8px] font-black uppercase tracking-widest opacity-50">Membre</p>
                   <p className="text-[11px] font-bold tracking-tight uppercase">{user?.displayName?.split(' ')[0] || 'ELITE'}</p>
                </div>
             </div>
          </div>
        </section>

        {/* QUICK ACTIONS ROW */}
        <section className="grid grid-cols-4 gap-4 px-2">
          <ActionButton icon={PieChart} label="Analyses" onClick={() => router.push('/stats')} active />
          <ActionButton icon={Search} label="Chercher" onClick={() => {}} />
          <ActionButton icon={SlidersHorizontal} label="Filtrer" onClick={() => {}} />
          <ActionButton icon={EyeOff} label="Discret" onClick={() => {
            const newState = !isPrivacyActive;
            setIsPrivacyActive(newState);
            localStorage.setItem('app-privacy-mode', String(newState));
          }} highlight={isPrivacyActive} />
        </section>

        {/* PROGRESS SECTION */}
        <section className="bg-white rounded-[28px] border border-neutral-100 p-6 shadow-sm space-y-4">
          <div className="flex justify-between items-center">
             <p className="text-[11px] font-black uppercase tracking-widest text-neutral-400">Objectif Total</p>
             <p className="text-[13px] font-bold text-primary">
                {isPrivacyActive ? '••••' : Math.round(activeGoalsSaved).toLocaleString()} / {isPrivacyActive ? '••••' : Math.round(totalTarget).toLocaleString()} <span className="text-[9px] opacity-40">{currency}</span>
             </p>
          </div>
          <div className="h-2 w-full bg-neutral-50 rounded-full overflow-hidden">
             <motion.div 
               initial={{ width: 0 }}
               animate={{ width: `${globalProgress}%` }}
               className="h-full bg-primary rounded-full shadow-[0_0_15px_rgba(22,143,255,0.4)]" 
               transition={{ duration: 1.2, ease: "easeOut" }}
             />
          </div>
          <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">
            {Math.round(globalProgress)}% du capital total atteint • {isPrivacyActive ? '••••' : Math.round(totalTarget - activeGoalsSaved).toLocaleString()} {currency} restant
          </p>
        </section>

        {/* PROJECT ACTIVITY LIST */}
        <section className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h2 className="text-[12px] font-black uppercase tracking-[0.2em] text-neutral-400">Activité des Coffres</h2>
            <button className="text-[10px] font-bold text-primary active:opacity-50">Voir tout</button>
          </div>

          <div className="space-y-3">
             <AnimatePresence mode="popLayout">
               {filteredAndSortedGoals.map((goal, idx) => {
                 const progress = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
                 return (
                   <motion.div 
                     key={goal.id}
                     initial={{ opacity: 0, y: 10 }}
                     animate={{ opacity: 1, y: 0 }}
                     transition={{ delay: idx * 0.05 }}
                     onClick={() => router.push(`/goal/${goal.id}`)}
                     className="bg-white p-4 rounded-[28px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer group"
                   >
                      <div className="flex items-center gap-4">
                         <div className={cn(
                           "h-12 w-12 rounded-[20px] flex items-center justify-center text-lg font-black shrink-0 shadow-inner",
                           progress >= 100 ? "bg-emerald-50 text-emerald-500" : "bg-blue-50 text-primary"
                         )}>
                            {goal.name.charAt(0)}
                         </div>
                         <div className="space-y-0.5">
                            <p className="text-[14px] font-black tracking-tight text-neutral-900 truncate max-w-[140px]">{goal.name}</p>
                            <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-widest">{goal.category}</p>
                         </div>
                      </div>

                      <div className="text-right space-y-1">
                         <p className="text-[16px] font-[1000] tabular-nums tracking-tighter leading-none text-neutral-900">
                           {Math.round(goal.currentAmount).toLocaleString()}
                         </p>
                         <p className="text-[9px] font-black text-neutral-200 uppercase tracking-widest">{Math.round(progress)}% complété</p>
                      </div>
                   </motion.div>
                 );
               })}
             </AnimatePresence>
          </div>
        </section>

      </main>
    </div>
  );
}

function ActionButton({ icon: Icon, label, onClick, active = false, highlight = false }: { icon: any, label: string, onClick: () => void, active?: boolean, highlight?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center gap-2.5 transition-all active:scale-90 group"
    >
      <div className={cn(
        "h-12 w-12 rounded-2xl flex items-center justify-center shadow-sm border transition-all",
        active ? "bg-white border-neutral-100 text-primary" : 
        highlight ? "bg-accent text-neutral-900 border-accent" : 
        "bg-white border-neutral-100 text-neutral-400"
      )}>
        <Icon size={20} strokeWidth={2.5} />
      </div>
      <span className={cn(
        "text-[9px] font-black uppercase tracking-[0.1em]",
        active || highlight ? "text-neutral-900" : "text-neutral-400"
      )}>{label}</span>
    </button>
  );
}
