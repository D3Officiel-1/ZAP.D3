'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownUp, ArrowUpRight, BriefcaseBusiness, CalendarDays, Check,
  ChevronRight, CircleDollarSign, Clock3, Heart, House, Plane, Plus,
  Search, Sparkles, Target, Trash2, Wallet, X, PencilLine,
} from 'lucide-react';
import { format, isPast, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useSavingsGoals, SavingsGoal } from '@/lib/savings-store';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const CATEGORIES = [
  { id: 'Personnel', label: 'Personnel', icon: Heart },
  { id: 'Voyage', label: 'Voyage', icon: Plane },
  { id: 'Maison', label: 'Maison', icon: House },
  { id: 'Business', label: 'Business', icon: BriefcaseBusiness },
  { id: 'Autre', label: 'Autre', icon: Sparkles },
] as const;

type Filter = 'Tous' | 'En cours' | 'Terminés';

const money = (amount: number, currency: string) =>
  `${Math.round(Number.isFinite(amount) ? amount : 0).toLocaleString('fr-FR')} ${currency}`;

export default function HomePage() {
  const {
    goals, updateAmount, updateGoal, deleteGoal,
    totalSaved, totalTarget, currency, isLoaded,
  } = useSavingsGoals();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('Tous');
  const [category, setCategory] = useState('Toutes');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'amount'>('recent');
  const reduceMotion = useReducedMotion();

  const completed = goals.filter((goal) => goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount).length;
  const overallProgress = totalTarget > 0 ? Math.min(100, (totalSaved / totalTarget) * 100) : 0;
  const remaining = Math.max(0, totalTarget - totalSaved);

  const visibleGoals = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('fr');
    return [...goals]
      .filter((goal) => goal.name.toLocaleLowerCase('fr').includes(normalizedQuery))
      .filter((goal) => category === 'Toutes' || goal.category === category)
      .filter((goal) => {
        const done = goal.targetAmount > 0 && goal.currentAmount >= goal.targetAmount;
        if (filter === 'Terminés') return done;
        if (filter === 'En cours') return !done;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'progress') {
          return (b.targetAmount > 0 ? b.currentAmount / b.targetAmount : 0) -
            (a.targetAmount > 0 ? a.currentAmount / a.targetAmount : 0);
        }
        if (sortBy === 'amount') return b.currentAmount - a.currentAmount;
        return 0;
      });
  }, [goals, query, filter, category, sortBy]);

  if (!isLoaded) {
    return (
      <div className="mx-auto max-w-5xl space-y-5 p-4 sm:p-6">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-muted" />
        <div className="h-56 animate-pulse rounded-[2rem] bg-muted" />
        <div className="h-28 animate-pulse rounded-3xl bg-muted" />
        <div className="h-28 animate-pulse rounded-3xl bg-muted" />
      </div>
    );
  }

  return (
    <motion.main
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="mx-auto w-full max-w-5xl space-y-10 pb-8"
    >
      <header className="relative flex flex-col gap-6 px-1 py-2">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="space-y-4">
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/5 border border-orange-500/10"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
              </span>
              <span className="text-[10px] font-black uppercase tracking-[0.15em] text-orange-600">Tableau de bord</span>
            </motion.div>
            
            <h1 className="text-5xl font-[1000] tracking-tighter text-neutral-900 leading-[0.8] sm:text-7xl">
              D3 Objectif<span className="text-orange-500">.</span>
            </h1>
            
            <p className="text-sm font-medium text-neutral-400 max-w-md leading-relaxed">
              Chaque contribution est un pas de plus vers la concrétisation de vos ambitions.
            </p>
          </div>
          
          <div className="flex items-center self-start sm:self-auto">
            <div className="h-16 px-6 rounded-[28px] bg-white border border-neutral-100 shadow-sm flex items-center gap-4">
              <div className="h-10 w-10 rounded-2xl bg-orange-500/10 flex items-center justify-center">
                <Wallet className="h-5 w-5 text-orange-500" />
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] font-black text-neutral-300 uppercase tracking-widest leading-none">Projets</span>
                <span className="text-2xl font-[1000] text-neutral-900 leading-none mt-1">{goals.length}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden rounded-[2rem] bg-[#15191f] p-6 text-white shadow-xl shadow-black/10 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-500/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-56 w-56 rounded-full bg-amber-300/10 blur-3xl" />
        <div className="relative grid gap-8 md:grid-cols-[1.2fr_0.8fr] md:items-end">
          <div>
            <div className="flex items-center gap-2 text-sm text-white/65">
              <CircleDollarSign className="h-4 w-4 text-orange-300" />
              Total épargné
            </div>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-4xl font-semibold tracking-[-0.05em] tabular-nums sm:text-5xl">{money(totalSaved, currency)}</span>
            </div>
            <p className="mt-3 text-sm text-white/55">Sur {money(totalTarget, currency)} d’objectifs définis</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="text-sm text-white/70">Progression globale</span>
              <span className="text-lg font-semibold tabular-nums">{Math.round(overallProgress)}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Progression globale de l’épargne"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(overallProgress)}
              className="h-2 overflow-hidden rounded-full bg-white/10"
            >
              <motion.div
                initial={reduceMotion ? false : { width: 0 }}
                animate={{ width: `${overallProgress}%` }}
                transition={{ duration: reduceMotion ? 0 : 0.7, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-to-r from-orange-400 to-amber-200"
              />
            </div>
            <div className="mt-3 flex justify-between gap-3 text-xs text-white/50">
              <span>{completed} objectif{completed > 1 ? 's' : ''} atteint{completed > 1 ? 's' : ''}</span>
              <span>{money(remaining, currency)} restants</span>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Metric icon={Target} label="Objectifs actifs" value={String(goals.length - completed)} detail="À poursuivre" />
        <Metric icon={Check} label="Objectifs atteints" value={String(completed)} detail="Réussites enregistrées" />
        <Metric icon={Wallet} label="Reste à épargner" value={money(remaining, currency)} detail="Tous les projets" />
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Mes projets</h2>
            <p className="mt-1 text-sm text-muted-foreground">Suivi détaillé et contributions rapides.</p>
          </div>
          <label className="flex h-10 w-full items-center gap-2 rounded-xl border bg-background px-3 sm:max-w-xs">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              aria-label="Rechercher un projet"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher un projet…"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
            />
            {query && <button type="button" onClick={() => setQuery('')} aria-label="Effacer la recherche"><X className="h-4 w-4 text-muted-foreground" /></button>}
          </label>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrer les objectifs">
            {(['Tous', 'En cours', 'Terminés'] as Filter[]).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                aria-pressed={filter === item}
                className={cn(
                  'rounded-full px-4 py-2 text-sm font-medium transition-colors',
                  filter === item ? 'bg-foreground text-background' : 'bg-muted/70 text-muted-foreground hover:bg-muted'
                )}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Filtrer par catégorie"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-10 min-w-0 flex-1 rounded-xl border bg-background px-3 text-sm sm:flex-none"
            >
              <option value="Toutes">Toutes les catégories</option>
              {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
            <button
              type="button"
              onClick={() => setSortBy((current) => current === 'recent' ? 'progress' : current === 'progress' ? 'amount' : 'recent')}
              className="inline-flex h-10 items-center gap-2 rounded-xl border bg-background px-3 text-sm hover:bg-muted"
              title="Changer le tri"
            >
              <ArrowDownUp className="h-4 w-4" />
              <span className="hidden sm:inline">{sortBy === 'recent' ? 'Par défaut' : sortBy === 'progress' ? 'Progression' : 'Montant'}</span>
            </button>
          </div>
        </div>

        {visibleGoals.length === 0 ? (
          <div className="rounded-[1.75rem] border border-dashed bg-muted/20 px-5 py-14 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-600">
              <Target className="h-7 w-7" />
            </div>
            <h3 className="font-semibold">{goals.length === 0 ? 'Commence par définir un objectif' : 'Aucun projet trouvé'}</h3>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              {goals.length === 0 ? 'Crée ton premier projet depuis la section de création de l’application.' : 'Essaie un autre terme ou modifie les filtres.'}
            </p>
            {(query || category !== 'Toutes' || filter !== 'Tous') && (
              <Button variant="outline" className="mt-4 rounded-xl" onClick={() => { setQuery(''); setCategory('Toutes'); setFilter('Tous'); }}>
                Réinitialiser les filtres
              </Button>
            )}
          </div>
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            <AnimatePresence mode="popLayout">
              {visibleGoals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  currency={currency}
                  onUpdateAmount={updateAmount}
                  onUpdateGoal={updateGoal}
                  onDelete={deleteGoal}
                  reduceMotion={!!reduceMotion}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>
    </motion.main>
  );
}

function Metric({ icon: Icon, label, value, detail }: {
  icon: React.ElementType; label: string; value: string; detail: string;
}) {
  return (
    <div className="rounded-2xl border bg-card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-muted text-foreground"><Icon className="h-4 w-4" /></span>
      </div>
      <p className="mt-3 break-words text-2xl font-semibold tracking-tight tabular-nums">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
    </div>
  );
}

function GoalCard({
  goal, currency, onUpdateAmount, onUpdateGoal, onDelete, reduceMotion,
}: {
  goal: SavingsGoal;
  currency: string;
  onUpdateAmount: (id: string, amount: number) => void;
  onUpdateGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  onDelete: (id: string) => void;
  reduceMotion: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [editName, setEditName] = useState(goal.name);
  const [editTarget, setEditTarget] = useState(String(goal.targetAmount));
  const [editDate, setEditDate] = useState(goal.targetDate ? format(new Date(goal.targetDate), 'yyyy-MM-dd') : '');
  const [editCategory, setEditCategory] = useState(goal.category);
  const [isOpen, setIsOpen] = useState(false);

  const target = Math.max(0, Number(goal.targetAmount) || 0);
  const saved = Math.max(0, Number(goal.currentAmount) || 0);
  const progress = target > 0 ? Math.min(100, (saved / target) * 100) : 0;
  const completed = target > 0 && saved >= target;
  const Icon = CATEGORIES.find((item) => item.id === goal.category)?.icon ?? Sparkles;
  const overdue = !!goal.targetDate && !completed && isPast(startOfDay(new Date(goal.targetDate)));

  const handleSave = () => {
    const targetValue = Number(editTarget);
    if (!editName.trim()) {
      toast({ variant: 'destructive', title: 'Nom requis', description: 'Saisis un nom pour ce projet.' });
      return;
    }
    if (!Number.isFinite(targetValue) || targetValue <= 0) {
      toast({ variant: 'destructive', title: 'Montant invalide', description: 'L’objectif doit être supérieur à zéro.' });
      return;
    }
    onUpdateGoal(goal.id, {
      name: editName.trim(),
      targetAmount: targetValue,
      targetDate: editDate ? new Date(`${editDate}T12:00:00`).getTime() : undefined,
      category: editCategory,
    });
    setIsOpen(false);
    toast({ title: 'Projet mis à jour' });
  };

  const handleDelete = () => {
    onDelete(goal.id);
    setIsOpen(false);
    toast({ variant: 'destructive', title: 'Projet supprimé' });
  };

  const contribute = (amount: number) => {
    onUpdateAmount(goal.id, amount);
    toast({ title: `+${money(amount, currency)} ajoutés` });
  };

  return (
    <motion.article
      layout={!reduceMotion}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.2 }}
      className="group rounded-[1.75rem] border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5"
    >
      <div className="flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.push(`/goal/${goal.id}`)}
          aria-label={`Voir le projet ${goal.name}`}
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-600 transition-colors hover:bg-orange-500 hover:text-white"
        >
          <Icon className="h-5 w-5" />
        </button>
        <button type="button" onClick={() => router.push(`/goal/${goal.id}`)} className="min-w-0 flex-1 text-left">
          <span className="flex flex-wrap items-center gap-2">
            <span className="truncate font-semibold">{goal.name}</span>
            {completed && <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-600">Atteint</span>}
            {overdue && <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-600">En retard</span>}
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span>{goal.category}</span>
            {goal.targetDate && <><span aria-hidden="true">·</span><CalendarDays className="h-3 w-3" /><span>{format(new Date(goal.targetDate), 'd MMM yyyy', { locale: fr })}</span></>}
          </span>
        </button>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label={`Modifier ${goal.name}`} className="h-9 w-9 shrink-0 rounded-xl text-muted-foreground">
              <PencilLine className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto rounded-[1.75rem] p-5 sm:p-6">
            <DialogHeader>
              <DialogTitle className="text-xl">Modifier le projet</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="space-y-2">
                <label htmlFor={`goal-name-${goal.id}`} className="text-sm font-medium">Nom du projet</label>
                <Input id={`goal-name-${goal.id}`} value={editName} onChange={(event) => setEditName(event.target.value)} maxLength={80} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <label htmlFor={`goal-target-${goal.id}`} className="text-sm font-medium">Objectif ({currency})</label>
                <Input id={`goal-target-${goal.id}`} type="number" min="1" step="1" value={editTarget} onChange={(event) => setEditTarget(event.target.value)} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <label htmlFor={`goal-date-${goal.id}`} className="text-sm font-medium">Date cible (facultatif)</label>
                <Input id={`goal-date-${goal.id}`} type="date" value={editDate} onChange={(event) => setEditDate(event.target.value)} className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Catégorie</p>
                <div className="grid grid-cols-5 gap-2">
                  {CATEGORIES.map((item) => {
                    const CategoryIcon = item.icon;
                    const active = editCategory === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setEditCategory(item.id)}
                        aria-pressed={active}
                        className={cn('flex flex-col items-center gap-2 rounded-xl border p-2 text-[11px] transition-colors', active ? 'border-orange-500 bg-orange-500/10 text-orange-700' : 'border-transparent bg-muted/50 text-muted-foreground hover:border-border')}
                      >
                        <CategoryIcon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button onClick={handleSave} className="flex-1 rounded-xl bg-orange-500 text-white hover:bg-orange-600">Enregistrer</Button>
              <Button variant="outline" onClick={handleDelete} className="rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700">
                <Trash2 className="mr-2 h-4 w-4" /> Supprimer
              </Button>
              <DialogClose asChild><Button variant="ghost" className="rounded-xl">Annuler</Button></DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <button type="button" onClick={() => router.push(`/goal/${goal.id}`)} className="mt-5 block w-full text-left" aria-label={`Ouvrir le suivi de ${goal.name}`}>
        <div className="mb-2 flex items-end justify-between gap-3">
          <div>
            <p className="text-2xl font-semibold tracking-tight tabular-nums">{money(saved, currency)}</p>
            <p className="mt-1 text-xs text-muted-foreground">sur {money(target, currency)}</p>
          </div>
          <span className={cn('text-sm font-semibold tabular-nums', completed ? 'text-emerald-600' : 'text-orange-600')}>{Math.round(progress)}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-label={`Progression de ${goal.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
          <motion.div
            initial={reduceMotion ? false : { width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: reduceMotion ? 0 : 0.55, ease: 'easeOut' }}
            className={cn('h-full rounded-full', completed ? 'bg-emerald-500' : 'bg-gradient-to-r from-orange-500 to-amber-400')}
          />
        </div>
        <div className="mt-2 flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>{completed ? 'Objectif atteint' : `${money(Math.max(0, target - saved), currency)} à réunir`}</span>
          {goal.targetDate && !completed && <span className="inline-flex items-center gap-1"><Clock3 className="h-3 w-3" />{overdue ? 'Échéance dépassée' : 'Date cible'}</span>}
        </div>
      </button>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
        <div className="flex gap-2">
          {[1000, 5000].map((amount) => (
            <Button key={amount} type="button" size="sm" variant="outline" onClick={() => contribute(amount)} className="h-9 rounded-xl border-orange-500/20 px-3 text-orange-700 hover:bg-orange-500/10 hover:text-orange-800">
              <Plus className="mr-1 h-3.5 w-3.5" />{amount.toLocaleString('fr-FR')}
            </Button>
          ))}
        </div>
        <Button type="button" variant="ghost" size="sm" onClick={() => router.push(`/goal/${goal.id}`)} className="h-9 rounded-xl text-muted-foreground">
          Détails <ArrowUpRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
    </motion.article>
  );
}
