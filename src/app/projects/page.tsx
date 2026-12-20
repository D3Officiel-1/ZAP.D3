'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  X,
  Eye,
  EyeOff,
  ArrowUpDown,
  Inbox,
  Star,
  Shield,
  Plus,
  ArchiveRestore,
  ChevronRight,
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { NavigationDock } from '@/components/NavigationDock';
import {
  IOS_FONT,
  haptic,
  NavBar,
  LargeTitle,
  SegmentedControl,
  EmptyState,
  useScrolled,
} from '@/components/ios-ui';

/* =========================================================
   MES COFFRES — iOS 27
   ========================================================= */

type SortKey = 'priority' | 'recent' | 'progress' | 'name';
type View = 'active' | 'archived';

const SORT_LABELS: Record<SortKey, string> = {
  priority: 'Priorité',
  recent: 'Récents',
  progress: 'Progression',
  name: 'Nom',
};

const VIEW_OPTIONS = [
  { value: 'active', label: 'Actifs' },
  { value: 'archived', label: 'Archives' },
] as const;

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const pct = (current: number, target: number) => (target > 0 ? (current / target) * 100 : 0);

export default function ProjectsListPage() {
  const { goals, archivedGoals, updateGoal, currency, isLoaded, activeGoalsSaved, totalTarget } =
    useSavingsGoals();
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useScrolled(40);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('priority');
  const [view, setView] = useState<View>('active');
  const [isPrivacyActive, setIsPrivacyActive] = useState(false);
  const [restoringId, setRestoringId] = useState<string | null>(null);

  useEffect(() => {
    setIsPrivacyActive(localStorage.getItem('app-privacy-mode') === 'true');
  }, []);

  const togglePrivacy = () => {
    haptic('light');
    const next = !isPrivacyActive;
    setIsPrivacyActive(next);
    localStorage.setItem('app-privacy-mode', String(next));
  };

  const showArchived = view === 'archived';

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

  const handleRestore = async (id: string) => {
    haptic('medium');
    setRestoringId(id);
    try {
      await updateGoal(id, { isArchived: false });
      haptic('success');
      toast({ title: 'Coffre restauré' });
    } catch {
      toast({ variant: 'destructive', title: 'Restauration impossible' });
    } finally {
      setRestoringId(null);
    }
  };

  if (!isLoaded) return null;

  return (
    <div
      className="pb-tabbar relative min-h-[100dvh] w-full bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar
        title={showArchived ? 'Archives' : 'Mes coffres'}
        backLabel="Accueil"
        onBack={() => router.push('/home')}
        scrolled={scrolled}
        rightItem={
          <button
            type="button"
            onClick={() => {
              haptic('light');
              router.push('/create');
            }}
            aria-label="Nouveau coffre"
            className="liquid-glass press flex h-9 w-9 items-center justify-center rounded-full text-primary"
          >
            <Plus size={19} strokeWidth={2.4} />
          </button>
        }
      />

      <main className="stagger mx-auto w-full max-w-[640px] space-y-5 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle>{showArchived ? 'Archives' : 'Mes coffres'}</LargeTitle>

        <SegmentedControl label="Affichage" options={VIEW_OPTIONS} value={view} onChange={setView} />

        {/* ---------- RECHERCHE ---------- */}
        <div className="flex h-[40px] items-center rounded-[12px] bg-[var(--fill)] px-3">
          <Search size={17} strokeWidth={2.2} className="shrink-0 text-muted-foreground" />
          <input
            type="search"
            placeholder="Rechercher un coffre"
            aria-label="Rechercher un coffre"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="ml-2 w-full bg-transparent text-[17px] outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Effacer la recherche"
              onClick={() => setSearchQuery('')}
              className="ml-1 flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full bg-muted-foreground/60 text-background"
            >
              <X size={11} strokeWidth={3.5} />
            </button>
          )}
        </div>

        {/* ---------- PATRIMOINE ---------- */}
        {!showArchived && (
          <section className="relative pt-3">
            <div aria-hidden className="absolute inset-x-6 top-0 h-full rounded-[24px] bg-primary/25" />
            <div aria-hidden className="absolute inset-x-3 top-1.5 h-full rounded-[24px] bg-primary/45" />

            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push('/stats')}
              onKeyDown={(e) => e.key === 'Enter' && router.push('/stats')}
              className="hero-card press relative mt-3 cursor-pointer"
            >
              <div className="relative z-10 space-y-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-[13px] font-medium text-white/70">Patrimoine total</p>
                    <p className="mt-1.5 flex items-baseline gap-1.5">
                      <span className="text-[40px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                        {isPrivacyActive ? '••••••' : fmt(activeGoalsSaved)}
                      </span>
                      <span className="text-[17px] font-semibold text-white/60">{currency}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      togglePrivacy();
                    }}
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15"
                    aria-label={isPrivacyActive ? 'Afficher les montants' : 'Masquer les montants'}
                  >
                    {isPrivacyActive ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="text-white/70">Progression globale</span>
                    <span className="font-semibold tabular-nums">{Math.round(globalProgress)} %</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${globalProgress}%` }}
                      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                      className="h-full rounded-full bg-accent"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ---------- LISTE ---------- */}
        <section className="space-y-2">
          <div className="flex items-baseline justify-between px-1">
            <h2 className="text-[22px] font-bold tracking-[-0.018em]">
              {filteredAndSortedGoals.length} {showArchived ? 'archivé' : 'coffre'}
              {filteredAndSortedGoals.length > 1 ? 's' : ''}
            </h2>
            <div className="relative">
              <span className="flex items-center gap-1 text-[15px] font-medium text-primary">
                {SORT_LABELS[sortBy]} <ArrowUpDown size={14} />
              </span>
              <select
                value={sortBy}
                aria-label="Trier par"
                onChange={(e) => {
                  haptic('selection');
                  setSortBy(e.target.value as SortKey);
                }}
                className="absolute inset-0 cursor-pointer opacity-0"
              >
                {(Object.keys(SORT_LABELS) as SortKey[]).map((k) => (
                  <option key={k} value={k}>
                    {SORT_LABELS[k]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="card-apple">
            {filteredAndSortedGoals.length === 0 ? (
              <EmptyState
                icon={Inbox}
                title={showArchived ? 'Aucune archive' : 'Aucun coffre'}
                description={
                  showArchived
                    ? 'Les coffres que vous archivez apparaîtront ici.'
                    : searchQuery
                    ? 'Aucun coffre ne correspond à votre recherche.'
                    : 'Créez votre premier coffre pour commencer à épargner.'
                }
              />
            ) : (
              filteredAndSortedGoals.map((goal, i, arr) => {
                const progress = pct(goal.currentAmount, goal.targetAmount);
                const hidden = isPrivacyActive || goal.isPrivate;
                const color = goal.color || 'hsl(var(--primary))';

                const content = (
                  <>
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-[13px]">
                      {goal.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={goal.image} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <span
                          className="flex h-full w-full items-center justify-center text-[20px] font-bold text-white"
                          style={{ backgroundColor: color }}
                        >
                          {goal.name.charAt(0).toUpperCase()}
                        </span>
                      )}
                      {goal.isPrivate && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-white backdrop-blur-sm">
                          <Shield size={18} />
                        </span>
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5">
                        <span className="truncate text-[17px] leading-tight tracking-[-0.01em]">{goal.name}</span>
                        {goal.isPriority && <Star size={12} fill="#FF9500" className="shrink-0 text-[#FF9500]" />}
                      </span>
                      <span className="block text-[13px] text-muted-foreground">
                        {Math.round(progress)} % · {goal.category}
                      </span>
                      <span className="mt-1.5 block h-1 w-full overflow-hidden rounded-full bg-[var(--fill)]">
                        <span
                          className="block h-full rounded-full"
                          style={{ width: `${Math.min(100, progress)}%`, backgroundColor: color }}
                        />
                      </span>
                    </span>

                    {showArchived ? (
                      <span
                        className={cn(
                          'flex shrink-0 items-center gap-1 rounded-full bg-primary/[0.12] px-3 py-1.5 text-[14px] font-medium text-primary',
                          restoringId === goal.id && 'opacity-50'
                        )}
                      >
                        <ArchiveRestore size={14} /> Restaurer
                      </span>
                    ) : (
                      <span className="flex shrink-0 items-center gap-1.5">
                        <span className="text-right">
                          <span className="block text-[17px] font-semibold tabular-nums tracking-[-0.01em]">
                            {hidden ? '••••' : fmt(goal.currentAmount)}
                          </span>
                          <span className="block text-[12px] tabular-nums text-muted-foreground">
                            / {hidden ? '••••' : fmt(goal.targetAmount)}
                          </span>
                        </span>
                        <ChevronRight size={15} strokeWidth={2.6} className="text-muted-foreground/50" />
                      </span>
                    )}

                    {i < arr.length - 1 && (
                      <span
                        aria-hidden
                        className="absolute bottom-0 left-[76px] right-0 h-[0.5px] bg-[var(--separator)]"
                      />
                    )}
                  </>
                );

                return (
                  <button
                    key={goal.id}
                    type="button"
                    disabled={restoringId === goal.id}
                    onClick={() => (showArchived ? handleRestore(goal.id) : router.push(`/goal/${goal.id}`))}
                    className="row-press relative flex w-full items-center gap-3 px-4 py-3 text-left"
                  >
                    {content}
                  </button>
                );
              })
            )}
          </div>

          {showArchived && filteredAndSortedGoals.length > 0 && (
            <p className="px-4 pt-1 text-[13px] text-muted-foreground">
              Touchez un coffre archivé pour le restaurer.
            </p>
          )}
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}