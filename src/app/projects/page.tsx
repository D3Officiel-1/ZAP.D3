'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Search, X, Eye, EyeOff, ArrowUpDown, Inbox } from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { AddGoalDialog } from '@/components/AddGoalDialog';
import { useUser } from '@/firebase/auth/use-user';
import { NavigationDock } from '@/components/NavigationDock';

type SortKey = 'recent' | 'progress' | 'target' | 'name';

const SORT_LABELS: Record<SortKey, string> = {
  recent: 'Récents',
  progress: 'Progression',
  target: 'Objectif',
  name: 'Nom',
};

const SECONDARY = '#8E8E93';
const GREEN = '#34C759';
const BLUE = '#168FFF';

const CARD = 'rounded-[22px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]';

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const pct = (current: number, target: number) => (target > 0 ? (current / target) * 100 : 0);

export default function ProjectsListPage() {
  const { goals, addGoal, currency, isLoaded, activeGoalsSaved, totalTarget } = useSavingsGoals();
  const { user } = useUser();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('recent');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const togglePrivacy = () => {
    const next = !isPrivacyActive;
    setIsPrivacyActive(next);
    localStorage.setItem('app-privacy-mode', String(next));
  };

  const categories = useMemo(
    () => Array.from(new Set(goals.map((g) => g.category).filter(Boolean))) as string[],
    [goals]
  );

  const filteredAndSortedGoals = useMemo(() => {
    const q = normalize(searchQuery.trim());
    const result = goals.filter((goal) => {
      const matchesSearch = !q || normalize(goal.name).includes(q);
      const matchesCategory = filterCategory === 'all' || goal.category === filterCategory;
      return matchesSearch && matchesCategory;
    });

    switch (sortBy) {
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name, 'fr'));
        break;
      case 'progress':
        result.sort((a, b) => pct(b.currentAmount, b.targetAmount) - pct(a.currentAmount, a.targetAmount));
        break;
      case 'target':
        result.sort((a, b) => b.targetAmount - a.targetAmount);
        break;
      default:
        result.sort((a, b) => b.createdAt - a.createdAt);
        break;
    }
    return result;
  }, [goals, searchQuery, sortBy, filterCategory]);

  const globalProgress = totalTarget > 0 ? Math.min(100, (activeGoalsSaved / totalTarget) * 100) : 0;
  const mask = (v: string) => (isPrivacyActive ? '••••' : v);
  const firstName = user?.displayName?.split(' ')[0] || 'Elite';
  const hasActiveFilter = filterCategory !== 'all' || searchQuery.trim() !== '';

  if (!isLoaded) return null;

  return (
    <div
      className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif' }}
    >
      {/* ---------- BARRE DE NAVIGATION ---------- */}
      <header
        className={cn(
          'fixed inset-x-0 top-0 z-40 pt-safe transition-[background-color,box-shadow] duration-300',
          scrolled
            ? 'bg-[#F2F2F7]/70 shadow-[0_0.5px_0_rgba(0,0,0,0.12)] backdrop-blur-2xl backdrop-saturate-[180%]'
            : 'bg-transparent'
        )}
      >
        <div className="relative mx-auto flex h-11 max-w-[640px] items-center justify-between px-3">
          <button
            onClick={() => router.push('/home')}
            className="flex items-center py-1 pr-2 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            <ChevronLeft size={24} strokeWidth={2.4} className="-ml-1" />
            Accueil
          </button>

          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <AnimatePresence>
              {scrolled && (
                <motion.h1
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.2 }}
                  className="text-[17px] font-semibold tracking-[-0.01em]"
                >
                  Mes coffres
                </motion.h1>
              )}
            </AnimatePresence>
          </div>

          <AddGoalDialog onAddGoal={addGoal} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        {/* ---------- GRAND TITRE ---------- */}
        <h1 className="pt-1 text-[34px] font-bold leading-[1.1] tracking-[-0.022em]">Mes coffres</h1>

        {/* ---------- RECHERCHE ---------- */}
        <div className="mt-3 flex h-[38px] items-center rounded-[11px] bg-[#767680]/[0.12] px-2.5">
          <Search size={16} strokeWidth={2.4} className="shrink-0" style={{ color: SECONDARY }} />
          <input
            type="text"
            inputMode="search"
            enterKeyHint="search"
            autoCapitalize="off"
            autoCorrect="off"
            placeholder="Rechercher un coffre"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-1.5 w-full bg-transparent text-[17px] leading-tight tracking-[-0.01em] outline-none placeholder:text-[#8E8E93]"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              aria-label="Effacer la recherche"
              className="ml-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[#8E8E93] text-white active:opacity-60"
            >
              <X size={10} strokeWidth={3.5} />
            </button>
          )}
        </div>

        {/* ---------- CARTE « WALLET » EN PILE ---------- */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-7"
        >
          <div className="absolute inset-x-6 -top-3 h-full rounded-[26px] bg-[#0A5FD6]/25" />
          <div className="absolute inset-x-3 -top-1.5 h-full rounded-[26px] bg-[#0A5FD6]/50" />

          <button
            onClick={() => router.push('/stats')}
            className="relative block aspect-[1.7/1] w-full overflow-hidden rounded-[26px] p-5 text-left text-white shadow-[0_24px_40px_-18px_rgba(10,95,214,0.65)] ring-1 ring-inset ring-white/20 transition-transform duration-200 active:scale-[0.985]"
            style={{ background: 'linear-gradient(150deg, #3AA7FF 0%, #168FFF 38%, #0A5FD6 100%)' }}
          >
            {/* Reflets */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: 'radial-gradient(120% 80% at 0% 0%, rgba(255,255,255,0.38), transparent 55%)' }}
            />
            <div className="pointer-events-none absolute -bottom-16 -right-10 h-48 w-48 rounded-full bg-[#FFEE00]/25 blur-3xl" />

            <div className="relative flex h-full flex-col justify-between">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-white/25 backdrop-blur-md">
                    <span className="h-2 w-2 rounded-full bg-white" />
                  </span>
                  <span className="text-[15px] font-semibold tracking-[-0.01em]">D3 Épargne</span>
                </div>

                <span
                  role="button"
                  tabIndex={0}
                  aria-label="Masquer les montants"
                  onClick={(e) => {
                    e.stopPropagation();
                    togglePrivacy();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.stopPropagation();
                      togglePrivacy();
                    }
                  }}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 backdrop-blur-md transition-transform active:scale-90"
                >
                  {isPrivacyActive ? <EyeOff size={15} strokeWidth={2.3} /> : <Eye size={15} strokeWidth={2.3} />}
                </span>
              </div>

              <div>
                <p className="text-[13px] font-medium text-white/70">Solde global</p>
                <p className="mt-0.5 text-[40px] font-semibold leading-none tracking-[-0.035em] tabular-nums">
                  {isPrivacyActive ? '••••••' : fmt(activeGoalsSaved)}
                  <span className="ml-1.5 text-[17px] font-medium text-white/60">{currency}</span>
                </p>

                <div className="mt-3 flex items-end justify-between text-[13px]">
                  <span className="font-medium text-white/80">{firstName}</span>
                  <span className="font-medium text-white/80">Elite</span>
                </div>
              </div>
            </div>
          </button>
        </motion.section>

        {/* ---------- OBJECTIF TOTAL ---------- */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className={cn(CARD, 'mt-6 p-4')}
        >
          <div className="flex items-baseline justify-between">
            <p className="text-[13px] font-medium" style={{ color: SECONDARY }}>Objectif total</p>
            <p className="text-[13px] tabular-nums" style={{ color: SECONDARY }}>
              {Math.round(globalProgress)} %
            </p>
          </div>

          <p className="mt-1 text-[22px] font-semibold tracking-tight tabular-nums">
            {mask(fmt(activeGoalsSaved))}
            <span className="text-[15px] font-medium" style={{ color: SECONDARY }}>
              {' '}sur {mask(fmt(totalTarget))} {currency}
            </span>
          </p>

          <div className="mt-3 h-[6px] w-full overflow-hidden rounded-full bg-[#168FFF]/[0.14]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${globalProgress}%` }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(90deg, #5AC8FA, #168FFF)' }}
            />
          </div>

          <p className="mt-2.5 text-[13px]" style={{ color: SECONDARY }}>
            Reste {mask(fmt(Math.max(0, totalTarget - activeGoalsSaved)))} {currency} à épargner
          </p>
        </motion.section>

        {/* ---------- CATÉGORIES ---------- */}
        {categories.length > 1 && (
          <div className="hide-scrollbar -mx-4 mt-6 flex gap-2 overflow-x-auto px-4">
            {['all', ...categories].map((cat) => {
              const active = filterCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={cn(
                    'shrink-0 rounded-full px-4 py-1.5 text-[15px] font-medium capitalize tracking-[-0.01em] transition-all duration-200 active:scale-95',
                    active
                      ? 'bg-[#1C1C1E] text-white'
                      : 'bg-white text-[#1C1C1E] shadow-[0_0_0_0.5px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.03)]'
                  )}
                >
                  {cat === 'all' ? 'Tous' : cat}
                </button>
              );
            })}
          </div>
        )}

        {/* ---------- LISTE DES COFFRES ---------- */}
        <section className="mt-6">
          <div className="flex items-baseline justify-between px-1 pb-2">
            <h2 className="text-[22px] font-bold tracking-[-0.02em]">
              Coffres
              <span className="ml-2 text-[17px] font-normal" style={{ color: SECONDARY }}>
                {filteredAndSortedGoals.length}
              </span>
            </h2>

            <div className="relative">
              <span className="flex items-center gap-1 text-[15px] text-primary">
                {SORT_LABELS[sortBy]}
                <ArrowUpDown size={14} strokeWidth={2.4} />
              </span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Trier les coffres"
                className="absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0"
              >
                {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                  <option key={key} value={key}>
                    {SORT_LABELS[key]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {filteredAndSortedGoals.length === 0 ? (
            <div className="flex flex-col items-center py-14 text-center">
              <Inbox size={44} strokeWidth={1.2} style={{ color: '#C7C7CC' }} />
              <p className="mt-3 text-[20px] font-semibold tracking-tight">Aucun coffre</p>
              <p className="mt-1 text-[15px]" style={{ color: SECONDARY }}>
                {hasActiveFilter
                  ? 'Aucun résultat pour ces critères.'
                  : 'Crée ton premier coffre avec le bouton en haut à droite.'}
              </p>
              {hasActiveFilter && (
                <button
                  onClick={() => {
                    setFilterCategory('all');
                    setSearchQuery('');
                  }}
                  className="mt-4 text-[17px] text-primary active:opacity-40"
                >
                  Réinitialiser
                </button>
              )}
            </div>
          ) : (
            <div className={cn(CARD, 'overflow-hidden')}>
              {filteredAndSortedGoals.map((goal, idx, arr) => {
                const progress = pct(goal.currentAmount, goal.targetAmount);
                const done = progress >= 100;
                const isLast = idx === arr.length - 1;

                return (
                  <motion.button
                    key={goal.id}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: Math.min(idx, 8) * 0.04 }}
                    onClick={() => router.push(`/goal/${goal.id}`)}
                    className="relative flex w-full items-center gap-3 py-3 pl-4 pr-3 text-left transition-colors duration-100 active:bg-black/[0.04]"
                  >
                    <GoalRing progress={progress} done={done} letter={goal.name.charAt(0).toUpperCase()} />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[16px] leading-tight tracking-[-0.01em]">{goal.name}</p>
                      <p className="text-[13px] capitalize" style={{ color: SECONDARY }}>
                        {done ? 'Objectif atteint' : `${goal.category || 'Coffre'} · ${Math.round(progress)} %`}
                      </p>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-[16px] font-medium leading-tight tabular-nums tracking-[-0.01em]">
                        {mask(fmt(goal.currentAmount))}
                      </p>
                      <p className="text-[12px] tabular-nums" style={{ color: SECONDARY }}>
                        sur {mask(fmt(goal.targetAmount))}
                      </p>
                    </div>
                    <ChevronRight size={15} strokeWidth={2.6} className="shrink-0" style={{ color: '#C7C7CC' }} />

                    {!isLast && <span className="absolute bottom-0 left-[68px] right-0 h-[0.5px] bg-black/[0.12]" />}
                  </motion.button>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}

/* ----------------- COMPOSANTS ----------------- */

function GoalRing({ progress, done, letter }: { progress: number; done: boolean; letter: string }) {
  const color = done ? GREEN : BLUE;
  const clamped = Math.min(100, Math.max(0, progress));

  return (
    <div className="relative h-10 w-10 shrink-0">
      <svg viewBox="0 0 40 40" className="h-full w-full -rotate-90">
        <circle cx="20" cy="20" r="17" fill="none" stroke={color} strokeOpacity="0.16" strokeWidth="3.5" />
        {clamped > 0 && (
          <motion.circle
            cx="20"
            cy="20"
            r="17"
            fill="none"
            stroke={color}
            strokeWidth="3.5"
            strokeLinecap="round"
            pathLength={1}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: clamped / 100 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          />
        )}
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center text-[15px] font-semibold"
        style={{ color }}
      >
        {letter}
      </span>
    </div>
  );
}
