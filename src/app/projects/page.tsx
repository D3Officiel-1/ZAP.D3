
'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import { 
  Target, 
  ArrowLeft,
  ChevronLeft,
  Search,
  SlidersHorizontal,
  X
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { differenceInDays } from 'date-fns';

export default function ProjectsListPage() {
  const { goals, addGoal, currency, isLoaded } = useSavingsGoals();
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'target' | 'name'>('recent');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const { scrollY } = useScroll();

  // Scroll animations
  const stickyHeaderOpacity = useTransform(scrollY, [100, 160], [0, 1]);
  const stickyHeaderY = useTransform(scrollY, [100, 160], [-20, 0]);
  
  const heroOpacity = useTransform(scrollY, [0, 100], [1, 0]);
  const heroScale = useTransform(scrollY, [0, 80], [1, 0.95]);

  useEffect(() => {
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.backgroundColor = '#070809';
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
    <div ref={containerRef} className="relative min-h-dvh w-full bg-[#070809] font-sans flex flex-col text-white selection:bg-orange-500/30 hide-scrollbar overflow-y-auto overflow-x-hidden">
      
      {/* STICKY HEADER */}
      <motion.div 
        style={{ opacity: stickyHeaderOpacity, y: stickyHeaderY }}
        className="fixed top-0 left-0 right-0 z-[110] bg-[#070809]/80 backdrop-blur-xl border-b border-white/5 px-6 h-[calc(env(safe-area-inset-top)+64px)] pt-[env(safe-area-inset-top)] flex items-center justify-between"
      >
        <button 
          onClick={() => router.push('/')}
          className="flex items-center gap-2 active:scale-95 transition-transform"
        >
          <ChevronLeft size={20} className="text-orange-500" />
          <span className="text-[10px] font-black uppercase tracking-widest text-white">Coffre</span>
        </button>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">{filteredAndSortedGoals.length} Affichés</span>
        </div>
      </motion.div>

      {/* HERO SECTION */}
      <header className="relative h-[240px] w-full shrink-0 overflow-hidden px-6 pt-6">
        <div className="absolute top-[-20%] right-[-10%] w-[350px] h-[350px] bg-orange-600/10 rounded-full blur-[100px]" />
        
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
                Coffre<span className="text-orange-500">.</span>
              </h1>
              <div className="flex flex-col items-center">
                <p className="text-neutral-400 text-[9px] font-black uppercase tracking-[0.4em] mb-1">
                  À épargner aujourd'hui
                </p>
                <p className="text-orange-500 text-sm font-black uppercase tracking-widest">
                  {Math.ceil(totalDailyTarget).toLocaleString()} {currency} / jour
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </header>

      {/* CONTENT SHEET */}
      <main className="relative z-20 px-6 -mt-10 flex-1 bg-white rounded-t-[48px] text-neutral-900 shadow-[0_-20px_50px_rgba(0,0,0,0.4)] pb-safe overflow-visible min-h-[70dvh]">
        <div className="max-w-md mx-auto space-y-6 pt-10 pb-20">
          
          {/* TOOLBAR */}
          <div className="space-y-4 px-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-neutral-300">Portefeuille</h2>
              <AddGoalDialog onAddGoal={addGoal} />
            </div>

            <div className="flex flex-col gap-3">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-300" />
                <Input 
                  placeholder="Rechercher un projet..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-11 pl-10 pr-10 bg-neutral-50 border-none rounded-2xl text-xs font-bold"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                  >
                    <X className="h-3 w-3 text-neutral-400" />
                  </button>
                )}
              </div>

              <div className="flex gap-2">
                <div className="flex-1">
                  <Select value={sortBy} onValueChange={(val: any) => setSortBy(val)}>
                    <SelectTrigger className="h-10 bg-neutral-50 border-none rounded-2xl text-[10px] font-black uppercase tracking-widest text-neutral-500 px-4">
                      <div className="flex items-center gap-2">
                        <SlidersHorizontal size={14} className="text-orange-500" />
                        <SelectValue placeholder="Trier par" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                      <SelectItem value="recent" className="text-[10px] font-black uppercase">Plus récents</SelectItem>
                      <SelectItem value="progress" className="text-[10px] font-black uppercase">Progression</SelectItem>
                      <SelectItem value="target" className="text-[10px] font-black uppercase">Plus gros montant</SelectItem>
                      <SelectItem value="name" className="text-[10px] font-black uppercase">Nom A-Z</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex-1">
                  <Select value={filterCategory} onValueChange={setFilterCategory}>
                    <SelectTrigger className="h-10 bg-neutral-50 border-none rounded-2xl text-[10px] font-black uppercase tracking-widest text-neutral-500 px-4">
                      <SelectValue placeholder="Catégorie" />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl border-none shadow-2xl">
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat} className="text-[10px] font-black uppercase">
                          {cat === 'all' ? 'Toutes catégories' : cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>

          {/* LIST */}
          <div className="grid grid-cols-1 gap-3">
            <AnimatePresence mode="popLayout">
              {filteredAndSortedGoals.length === 0 ? (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="py-24 flex flex-col items-center text-center"
                >
                  <div className="h-20 w-20 bg-neutral-50 rounded-[32px] flex items-center justify-center mb-6 border border-neutral-100/50">
                    <Target size={28} className="text-neutral-200" />
                  </div>
                  <h3 className="text-sm font-[1000] text-neutral-300 uppercase tracking-widest">
                    {goals.length === 0 ? 'Coffre vide' : 'Aucun résultat'}
                  </h3>
                  <p className="text-neutral-400 text-[10px] max-w-[180px] mt-2 leading-relaxed font-medium">
                    {goals.length === 0 
                      ? "Définissez vos ambitions financières pour commencer votre ascension."
                      : "Essayez d'ajuster vos filtres ou votre recherche."}
                  </p>
                </motion.div>
              ) : (
                filteredAndSortedGoals.map((goal, index) => {
                  const progress = goal.targetAmount > 0 ? Math.min(100, Math.max(0, (goal.currentAmount / goal.targetAmount) * 100)) : 0;
                  
                  return (
                    <motion.div
                      key={goal.id}
                      layout
                      initial={{ opacity: 0, y: 20, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ 
                        delay: index * 0.05,
                        duration: 0.4,
                        ease: [0.23, 1, 0.32, 1]
                      }}
                      onClick={() => router.push(`/goal/${goal.id}`)}
                      className="group relative overflow-hidden bg-white border border-neutral-100 rounded-[28px] p-5 shadow-sm hover:shadow-md transition-all active:scale-[0.98] cursor-pointer"
                    >
                      <div className="relative z-10 space-y-4">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-4">
                            <div className="h-10 w-10 rounded-2xl bg-orange-50 flex items-center justify-center transition-transform group-hover:scale-105">
                              <Target size={18} className="text-orange-500" />
                            </div>
                            <div>
                              <span className="text-[7px] font-black text-orange-500 uppercase tracking-[0.3em] mb-1 block">
                                {goal.category}
                              </span>
                              <h3 className="text-sm font-[1000] tracking-tight leading-tight text-neutral-900">{goal.name}</h3>
                            </div>
                          </div>
                          <div className="flex flex-col items-end">
                             <span className="text-xl font-[1000] tracking-tighter text-neutral-900 tabular-nums">
                               {Math.round(progress)}<span className="text-[10px] text-neutral-300 ml-0.5">%</span>
                             </span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <div className="flex justify-between items-end px-0.5">
                            <p className="text-[13px] font-[1000] tracking-tight tabular-nums text-neutral-900">
                              {goal.currentAmount.toLocaleString()} <span className="text-[9px] font-bold text-neutral-400 ml-0.5">{currency}</span>
                            </p>
                            <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest tabular-nums">
                              Cible: {goal.targetAmount.toLocaleString()}
                            </p>
                          </div>

                          <div className="relative h-1.5 w-full bg-neutral-50 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${progress}%` }}
                              transition={{ duration: 1.5, ease: "easeOut" }}
                              className="absolute inset-y-0 left-0 bg-orange-500 rounded-full"
                            />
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
