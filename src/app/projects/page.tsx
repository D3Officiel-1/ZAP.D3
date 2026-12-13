
'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  Target, 
  ArrowLeft,
  Search,
  SlidersHorizontal,
  X,
  ChevronDown
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import { Input } from '@/components/ui/input';
import { differenceInDays } from 'date-fns';

export default function ProjectsListPage() {
  const { goals, addGoal, currency, isLoaded } = useSavingsGoals();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'target' | 'name'>('recent');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);

  const { scrollY } = useScroll();

  const heroOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 100], [1, 0.9]);

  useEffect(() => {
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.backgroundColor = '#070809';
    
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');

    return () => {
      document.documentElement.style.overscrollBehavior = 'auto';
      document.body.style.backgroundColor = '#ffffff';
    };
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(goals.map(g => g.category));
    return ['all', ...Array.from(cats)];
  }, [goals]);

  const filteredAndSortedGoals = useMemo(() => {
    let result = goals.filter(goal => {
      const matchesSearch = goal.name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = filterCategory === 'all' || goal.category === filterCategory;
      return matchesSearch && matchesCategory;
    });

    switch (sortBy) {
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'progress':
        result.sort((a, b) => {
          const progA = a.targetAmount > 0 ? a.currentAmount / a.targetAmount : 0;
          const progB = b.targetAmount > 0 ? b.currentAmount / b.targetAmount : 0;
          return progB - progA;
        });
        break;
      case 'target':
        result.sort((a, b) => b.targetAmount - a.targetAmount);
        break;
      case 'recent':
      default:
        result.sort((a, b) => b.createdAt - a.createdAt);
        break;
    }

    return result;
  }, [goals, searchQuery, sortBy, filterCategory]);

  const totalDailyTarget = useMemo(() => {
    return goals.reduce((acc, goal) => {
      if (!goal.targetDate || goal.currentAmount >= goal.targetAmount) return acc;
      const daysLeft = differenceInDays(new Date(goal.targetDate), new Date());
      if (daysLeft <= 0) return acc;
      const remaining = goal.targetAmount - goal.currentAmount;
      return acc + (remaining / daysLeft);
    }, 0);
  }, [goals]);

  if (!isLoaded) return null;

  return (
    <div ref={containerRef} className="relative min-h-dvh w-full bg-[#070809] font-sans flex flex-col text-white selection:bg-primary/30 hide-scrollbar overflow-y-auto overflow-x-hidden">
      
      {/* HERO SECTION */}
      <header className="relative h-[240px] w-full shrink-0 overflow-hidden px-6 pt-6">
        <div className="absolute top-[-20%] right-[-10%] w-[350px] h-[350px] bg-primary/10 rounded-full blur-[100px]" />
        
        <div className="relative z-10 flex flex-col h-full pt-[env(safe-area-inset-top)]">
          <motion.div 
            style={{ opacity: heroOpacity, scale: heroScale }}
            className="flex-1 flex flex-col items-center justify-center pb-8"
          >
            <button 
              onClick={() => router.push('/')}
              className="absolute left-0 top-0 h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center active:scale-90 transition-all"
            >
              <ArrowLeft size={18} className="text-white" />
            </button>

            <div className="text-center space-y-2">
              <h1 className="text-white text-5xl font-[1000] tracking-tighter leading-none drop-shadow-2xl">
                Coffre<span className="text-primary">.</span>
              </h1>
              <div className="flex flex-col items-center">
                <p className="text-neutral-400 text-[9px] font-black uppercase tracking-[0.4em] mb-1">
                  À épargner aujourd'hui
                </p>
                <p className="text-primary text-sm font-black uppercase tracking-widest">
                  {isPrivacyActive ? '••••••' : Math.ceil(totalDailyTarget).toLocaleString()} {currency} / jour
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </header>

      {/* CONTENT SHEET */}
      <main className="relative z-20 px-6 -mt-10 flex-1 bg-white rounded-t-[48px] text-neutral-900 shadow-[0_-20px_50px_rgba(0,0,0,0.4)] pb-safe overflow-visible min-h-[70dvh]">
        <div className="max-w-md mx-auto space-y-5 pt-10 pb-20">
          
          {/* TOOLBAR COMPACT */}
          <div className="space-y-3 px-2">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-300" />
                <Input 
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 pl-9 pr-8 bg-neutral-50 border-none rounded-2xl text-[11px] font-bold"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                    <X className="h-3 w-3 text-neutral-400" />
                  </button>
                )}
              </div>
              <AddGoalDialog onAddGoal={addGoal} />
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <SlidersHorizontal size={12} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-primary pointer-events-none" />
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full h-9 bg-neutral-50 border-none rounded-xl text-[9px] font-black uppercase tracking-widest text-neutral-500 pl-8 pr-6 appearance-none outline-none focus:ring-1 focus:ring-primary/20"
                >
                  <option value="recent">Plus récents</option>
                  <option value="progress">Progression</option>
                  <option value="target">Cible</option>
                  <option value="name">A-Z</option>
                </select>
                <ChevronDown size={10} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-300 pointer-events-none" />
              </div>

              <div className="relative flex-1">
                <select 
                  value={filterCategory} 
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full h-9 bg-neutral-50 border-none rounded-xl text-[9px] font-black uppercase tracking-widest text-neutral-500 px-4 pr-6 appearance-none outline-none focus:ring-1 focus:ring-primary/20"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? 'Toutes catégories' : cat.toUpperCase()}
                    </option>
                  ))}
                </select>
                <ChevronDown size={10} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-300 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* LIST COMPACT */}
          <div className="grid grid-cols-1 gap-2.5">
            <AnimatePresence mode="popLayout">
              {filteredAndSortedGoals.length === 0 ? (
                <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 flex flex-col items-center text-center">
                  <div className="h-16 w-16 bg-neutral-50 rounded-[24px] flex items-center justify-center mb-4 border border-neutral-100/50">
                    <Target size={24} className="text-neutral-200" />
                  </div>
                  <h3 className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">Aucun résultat</h3>
                </motion.div>
              ) : (
                filteredAndSortedGoals.map((goal, index) => {
                  const progress = goal.targetAmount > 0 ? Math.min(100, Math.max(0, (goal.currentAmount / goal.targetAmount) * 100)) : 0;
                  return (
                    <motion.div
                      key={goal.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => router.push(`/goal/${goal.id}`)}
                      className="group relative overflow-hidden bg-white border border-neutral-100 rounded-[24px] p-4 shadow-sm active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-3">
                            <div className="h-9 w-9 rounded-xl bg-primary/5 flex items-center justify-center">
                              <Target size={16} className="text-primary" />
                            </div>
                            <div>
                              <span className="text-[7px] font-black text-primary uppercase tracking-widest mb-0.5 block">
                                {goal.category}
                              </span>
                              <h3 className="text-xs font-[1000] tracking-tight text-neutral-900">{goal.name}</h3>
                            </div>
                          </div>
                          <span className="text-lg font-[1000] tracking-tighter text-neutral-900 tabular-nums">
                            {Math.round(progress)}<span className="text-[9px] text-neutral-300 ml-0.5">%</span>
                          </span>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between items-end">
                            <p className="text-[12px] font-[1000] tracking-tight tabular-nums text-neutral-900">
                              {isPrivacyActive ? '••••••' : goal.currentAmount.toLocaleString()} <span className="text-[8px] font-bold text-neutral-400 ml-0.5">{currency}</span>
                            </p>
                            <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest">
                              {isPrivacyActive ? '••••••' : goal.targetAmount.toLocaleString()}
                            </p>
                          </div>
                          <div className="relative h-1 w-full bg-neutral-50 rounded-full overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="absolute inset-y-0 left-0 bg-primary rounded-full" />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
