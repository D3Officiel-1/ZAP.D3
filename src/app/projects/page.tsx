'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Search, X, Eye, EyeOff, ArrowUpDown, Inbox, Star, Shield, Archive } from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import { useUser } from '@/firebase/auth/use-user';
import { NavigationDock } from '@/components/NavigationDock';

type SortKey = 'priority' | 'recent' | 'progress' | 'name';

const SORT_LABELS: Record<SortKey, string> = {
  priority: 'Priorité',
  recent: 'Récents',
  progress: 'Progression',
  name: 'Nom',
};

const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const BLUE = '#168FFF';

const CARD = 'rounded-[28px] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04),0_0_0_0.5px_rgba(0,0,0,0.05)] overflow-hidden';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const pct = (current: number, target: number) => (target > 0 ? (current / target) * 100 : 0);

export default function ProjectsListPage() {
  const { goals, archivedGoals, addGoal, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const { user } = useUser();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('priority');
  const [showArchived, setShowArchived] = useState(false);
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const togglePrivacy = () => {
    const next = !isPrivacyActive;
    setIsPrivacyActive(next);
    localStorage.setItem('app-privacy-mode', String(next));
  };

  const filteredAndSortedGoals = useMemo(() => {
    const list = showArchived ? archivedGoals : goals;
    const q = normalize(searchQuery.trim());
    const result = list.filter((goal) => !q || normalize(goal.name).includes(q));

    result.sort((a, b) => {
      if (sortBy === 'priority') {
        if (a.isPriority && !b.isPriority) return -1;
        if (!a.isPriority && b.isPriority) return 1;
        return b.createdAt - a.createdAt;
      }
      if (sortBy === 'name') return a.name.localeCompare(b.name, 'fr');
      if (sortBy === 'progress') return pct(b.currentAmount, b.targetAmount) - pct(a.currentAmount, a.targetAmount);
      return b.createdAt - a.createdAt;
    });
    return result;
  }, [goals, archivedGoals, searchQuery, sortBy, showArchived]);

  const globalProgress = totalTarget > 0 ? Math.min(100, (activeGoalsSaved / totalTarget) * 100) : 0;
  const mask = (v: string) => (isPrivacyActive ? '••••' : v);

  if (!isLoaded) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif' }}>
      {/* ---------- HEADER ---------- */}
      <header className={cn(
          'fixed inset-x-0 top-0 z-40 pt-safe transition-all duration-300',
          scrolled ? 'bg-[#F2F2F7]/80 backdrop-blur-2xl border-b border-black/[0.05]' : 'bg-transparent'
        )}>
        <div className="relative mx-auto flex h-11 max-w-[640px] items-center justify-between px-3">
          <button onClick={() => router.push('/home')} className="flex items-center py-1 pr-2 text-[17px] text-primary active:opacity-40 transition-opacity">
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1" />
            Accueil
          </button>
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <AnimatePresence>
              {scrolled && (
                <motion.h1 initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} className="text-[17px] font-semibold tracking-[-0.01em]">
                  {showArchived ? 'Archives' : 'Mes coffres'}
                </motion.h1>
              )}
            </AnimatePresence>
          </div>
          <AddGoalDialog onAddGoal={addGoal} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <div className="flex justify-between items-baseline pt-1">
          <h1 className="text-[34px] font-[1000] tracking-tight leading-[1.1]">
            {showArchived ? 'Archives' : 'Mes coffres'}
          </h1>
          <button onClick={() => setShowArchived(!showArchived)} className="text-[13px] font-black text-primary uppercase tracking-widest">
            {showArchived ? 'Actifs' : 'Archives'}
          </button>
        </div>

        {/* ---------- SEARCH ---------- */}
        <div className="mt-4 flex h-[38px] items-center rounded-xl bg-black/[0.05] px-3">
          <Search size={16} strokeWidth={2.5} className="shrink-0 text-neutral-400" />
          <input
            type="text" placeholder="Rechercher un coffre" value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-2 w-full bg-transparent text-[17px] outline-none placeholder:text-neutral-400"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="ml-1 flex h-4 w-4 items-center justify-center rounded-full bg-neutral-300 text-white">
              <X size={10} strokeWidth={4} />
            </button>
          )}
        </div>

        {/* ---------- WALLET STACK ---------- */}
        {!showArchived && (
          <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="relative mt-8">
            <div className="absolute inset-x-6 -top-3 h-full rounded-[28px] bg-primary/20" />
            <div className="absolute inset-x-3 -top-1.5 h-full rounded-[28px] bg-primary/40" />
            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push('/stats')}
              onKeyDown={(e) => e.key === 'Enter' && router.push('/stats')}
              className="relative block aspect-[1.8/1] w-full overflow-hidden rounded-[28px] p-6 text-left text-white shadow-2xl transition-transform active:scale-[0.985] cursor-pointer"
              style={{ background: 'linear-gradient(150deg, #3AA7FF 0%, #168FFF 38%, #0A5FD6 100%)' }}
            >
              <div className="relative flex h-full flex-col justify-between z-10">
                <div className="flex justify-between items-start">
                   <div className="flex items-center gap-2">
                     <div className="h-8 w-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                        <Star size={18} fill="white" />
                     </div>
                     <span className="text-sm font-black uppercase tracking-widest">Patrimoine Elite</span>
                   </div>
                   <button 
                     onClick={(e) => { e.stopPropagation(); togglePrivacy(); }} 
                     className="h-8 w-8 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center relative z-20"
                     aria-label={isPrivacyActive ? "Afficher les montants" : "Masquer les montants"}
                   >
                      {isPrivacyActive ? <EyeOff size={16} /> : <Eye size={16} />}
                   </button>
                </div>
                <div>
                  <p className="text-[11px] font-black uppercase tracking-widest text-white/60">Solde Accumulé</p>
                  <p className="text-[44px] font-[1000] leading-none tracking-tighter tabular-nums mt-1">
                    {isPrivacyActive ? '••••••' : fmt(activeGoalsSaved)}
                    <span className="ml-2 text-xl font-bold opacity-40">{currency}</span>
                  </p>
                </div>
              </div>
              <div className="absolute top-0 right-0 h-48 w-48 bg-white/5 rounded-full -mr-16 -mt-16 blur-3xl" />
            </div>
          </motion.section>
        )}

        {/* ---------- SUMMARY CARD ---------- */}
        {!showArchived && (
          <div className={cn(CARD, 'mt-6 p-5 space-y-4')}>
            <div className="flex justify-between items-center text-[12px] font-black uppercase tracking-widest">
              <span className="text-neutral-400">Progression Globale</span>
              <span className="text-primary">{Math.round(globalProgress)}%</span>
            </div>
            <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden">
               <motion.div initial={{ width: 0 }} animate={{ width: `${globalProgress}%` }} className="h-full bg-primary" transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </div>
        )}

        {/* ---------- SORT & LIST ---------- */}
        <section className="mt-8 space-y-4">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-2xl font-black uppercase tracking-tight text-neutral-900">
               {filteredAndSortedGoals.length} {showArchived ? 'Archivés' : 'Coffres'}
            </h2>
            <div className="relative">
              <span className="flex items-center gap-1 text-[13px] font-black uppercase text-primary tracking-widest">
                {SORT_LABELS[sortBy]} <ArrowUpDown size={14} />
              </span>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortKey)} className="absolute inset-0 opacity-0 cursor-pointer">
                {Object.keys(SORT_LABELS).map(k => <option key={k} value={k}>{SORT_LABELS[k as SortKey]}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {filteredAndSortedGoals.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                 <Inbox size={48} className="mx-auto text-neutral-200" />
                 <p className="text-sm font-bold text-neutral-300 uppercase tracking-widest">Aucun projet trouvé</p>
              </div>
            ) : (
              filteredAndSortedGoals.map((goal) => {
                const progress = pct(goal.currentAmount, goal.targetAmount);
                const isPrivate = goal.isPrivate && isPrivacyActive;

                return (
                  <button key={goal.id} onClick={() => router.push(`/goal/${goal.id}`)} className={cn(CARD, "p-4 flex items-center gap-4 active:scale-[0.98] transition-all text-left relative")}>
                    <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl">
                       {goal.image ? (
                         <img src={goal.image} alt="" className="h-full w-full object-cover" />
                       ) : (
                         <div className="h-full w-full flex items-center justify-center text-white" style={{ backgroundColor: goal.color || BLUE }}>
                            <span className="text-2xl font-black">{goal.name.charAt(0)}</span>
                         </div>
                       )}
                       {goal.isPrivate && (
                         <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center text-white">
                            <Shield size={20} />
                         </div>
                       )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[17px] font-bold truncate leading-tight">{goal.name}</span>
                        {goal.isPriority && <Star size={12} fill="#FF9500" className="text-amber-500" />}
                      </div>
                      <p className="text-[11px] font-black uppercase text-neutral-400 tracking-widest mt-1">
                        {Math.round(progress)}% • {goal.category}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[17px] font-black tabular-nums tracking-tighter">
                        {isPrivate ? '••••' : fmt(goal.currentAmount)}
                      </p>
                      <p className="text-[10px] font-bold text-neutral-400 uppercase leading-none">
                        / {isPrivate ? '••••' : fmt(goal.targetAmount)}
                      </p>
                    </div>
                    <div className="absolute bottom-0 left-0 h-1 bg-primary/10 w-full overflow-hidden">
                       <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="h-full" style={{ backgroundColor: goal.color || BLUE }} />
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}
