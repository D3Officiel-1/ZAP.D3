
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

  const heroOpacity = useTransform(scrollY, [0, 80], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 80], [1, 0.98]);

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
      
      {/* HERO SECTION - TIGHTER */}
      <header className="relative h-[200px] w-full shrink-0 overflow-hidden px-6 pt-6">
        <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-primary/10 rounded-full blur-[90px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col h-full pt-[env(safe-area-inset-top)]">
          <motion.div 
            style={{ opacity: heroOpacity, scale: heroScale }}
            className="flex-1 flex flex-col items-center justify-center pb-6"
          >
            <button 
              onClick={() => router.push('/')}
              className="absolute left-0 top-0 h-10 w-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center active:scale-90 transition-all"
            >
              <ArrowLeft size={18} className="text-white" />
            </button>

            <div className="text-center space-y-1">
              <h1 className="text-white text-4xl font-[1000] tracking-tighter leading-none">
                Coffre<span className="text-primary">.</span>
              </h1>
              <p className="text-neutral-500 text-[10px] font-black uppercase tracking-[0.3em]">
                {isPrivacyActive ? '••••' : Math.ceil(totalDailyTarget).toLocaleString()} {currency} / jour
              </p>
            </div>
          </motion.div>
        </div>
      </header>

      {/* CONTENT SHEET - SLEEKER CARDS */}
      <main className="relative z-20 px-4 -mt-8 flex-1 bg-white rounded-t-[40px] text-neutral-900 shadow-[0_-20px_50px_rgba(0,0,0,0.4)] pb-safe overflow-visible min-h-[75dvh]">
        <div className="max-w-md mx-auto space-y-6 pt-8 pb-20">
          
          {/* TOOLBAR */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-300" />
                <Input 
                  placeholder="Rechercher..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 pl-9 pr-8 bg-neutral-50 border-none rounded-2xl text-[11px] font-bold"
                />
              </div>
              <AddGoalDialog onAddGoal={addGoal} />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="relative">
                <SlidersHorizontal size={12} className="absolute left-3 top-1/2 -translate-y-1/2 text-primary pointer-events-none" />
                <select 
                  value={sortBy} 
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full h-9 bg-neutral-50 border-none rounded-xl text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500 pl-8 pr-6 appearance-none outline-none"
                >
                  <option value="recent">Date</option>
                  <option value="progress">%</option>
                  <option value="target">Cible</option>
                  <option value="name">A-Z</option>
                </select>
                <ChevronDown size={10} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-300 pointer-events-none" />
              </div>

              <div className="relative">
                <select 
                  value={filterCategory} 
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="w-full h-9 bg-neutral-50 border-none rounded-xl text-[9px] font-black uppercase tracking-[0.2em] text-neutral-500 px-4 pr-6 appearance-none outline-none"
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>
                      {cat === 'all' ? 'Toutes' : cat}
                    </option>
                  ))}
                </select>
                <ChevronDown size={10} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-300 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* COMPACT LIST */}
          <div className="space-y-2">
            <AnimatePresence mode="popLayout">
              {filteredAndSortedGoals.length === 0 ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-20 flex flex-col items-center text-center">
                  <Target size={24} className="text-neutral-200 mb-4" />
                  <h3 className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">Aucun projet</h3>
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
                      transition={{ delay: index * 0.02 }}
                      onClick={() => router.push(`/goal/${goal.id}`)}
                      className="group relative bg-white border border-neutral-100 rounded-[28px] p-4 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-[18px] bg-primary/5 flex items-center justify-center shrink-0">
                            <Target size={18} className="text-primary" />
                          </div>
                          <div className="min-w-0">
                            <span className="text-[7px] font-black text-primary uppercase tracking-widest mb-0.5 block opacity-60">
                              {goal.category}
                            </span>
                            <h3 className="text-[13px] font-bold tracking-tight text-neutral-900 truncate pr-2">{goal.name}</h3>
                          </div>
                        </div>
                        
                        <div className="text-right shrink-0">
                          <p className="text-lg font-[900] tracking-tighter text-neutral-900 tabular-nums leading-none">
                            {Math.round(progress)}<span className="text-[10px] text-neutral-300 ml-0.5">%</span>
                          </p>
                          <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest mt-0.5">
                            {isPrivacyActive ? '••••' : Math.round(goal.currentAmount).toLocaleString()}
                          </p>
                        </div>
                      </div>
                      
                      {/* PROGRESS MINI BAR */}
                      <div className="mt-4 relative h-1 w-full bg-neutral-50 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${progress}%` }} className="absolute inset-y-0 left-0 bg-primary rounded-full" />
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
