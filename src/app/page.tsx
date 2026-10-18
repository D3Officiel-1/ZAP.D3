'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  BriefcaseBusiness, Check, CircleDollarSign, House, Plane,
  Search, Sparkles, Target, Wallet, PencilLine, X,
} from 'lucide-react';
import { format, isPast, startOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useSavingsGoals, SavingsGoal } from '@/lib/savings-store';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Heart } from 'lucide-react';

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
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [filter, setFilter] = useState<Filter>('Tous');
  const [category, setCategory] = useState('Toutes');
  const [sortBy, setSortBy] = useState<'recent' | 'progress' | 'amount'>('recent');
  const reduceMotion = useReducedMotion();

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
      className="mx-auto w-full max-w-5xl space-y-4 sm:space-y-6 pb-8"
    >
      {/* Header Compact Style Apple */}
      <header className="flex items-center justify-between px-1 pt-2">
        <div className="flex flex-col">
          <h1 className="text-2xl sm:text-4xl font-[1000] tracking-tighter text-neutral-900 leading-none">
            D3 OBJECTIF<span className="text-orange-500">.</span>
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-[1000] text-neutral-900 tabular-nums leading-none">{goals.length}</p>
            <p className="text-[8px] font-bold text-neutral-300 uppercase tracking-widest leading-none">épargnes</p>
          </div>
          <div className="h-10 w-10 rounded-2xl bg-white border border-neutral-100 shadow-sm flex items-center justify-center">
             <Target className="h-5 w-5 text-orange-500" />
          </div>
        </div>
      </header>

      {/* Section Résumé Ultra-Compacte Apple Dashboard - MODE CLAIR */}
      <section className="relative overflow-hidden rounded-[2.2rem] bg-white border border-neutral-100 p-5 text-neutral-900 shadow-xl shadow-neutral-200/40">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-orange-500/10 blur-[60px]" />
        
        <div className="relative space-y-5">
          {/* Ligne Principale: Titre et Montant */}
          <div className="flex justify-between items-end">
            <div className="space-y-0.5">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400">Capital Total</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-[1000] tracking-tighter tabular-nums">{money(totalSaved, currency).split(' ')[0]}</span>
                <span className="text-[10px] font-black text-orange-500 uppercase tracking-widest">{currency}</span>
              </div>
            </div>
            <div className="text-right pb-1">
              <div className="flex flex-col items-end">
                <span className="text-lg font-[1000] text-orange-500 tabular-nums leading-none">{Math.round(overallProgress)}%</span>
                <span className="text-[7px] font-black text-neutral-400 uppercase tracking-[0.2em]">Atteint</span>
              </div>
            </div>
          </div>

          {/* Barre de Progression Slim */}
          <div className="h-1.5 w-full bg-neutral-100 rounded-full overflow-hidden p-[1px]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${overallProgress}%` }}
              className="h-full rounded-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-200"
              transition={{ duration: 1, ease: [0.23, 1, 0.32, 1] }}
            />
          </div>

          {/* Micro-Stats Grid */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-3">
              <div className="space-y-0.5">
                <p className="text-[7px] font-black text-neutral-400 uppercase tracking-[0.2em]">Objectif global</p>
                <p className="text-[10px] font-bold tracking-tight text-neutral-600 tabular-nums">{money(totalTarget, currency)}</p>
              </div>
              <div className="h-4 w-px bg-neutral-100" />
              <div className="space-y-0.5">
                <p className="text-[7px] font-black text-neutral-400 uppercase tracking-[0.2em]">Reste à épargner</p>
                <p className="text-[10px] font-bold tracking-tight text-orange-600 tabular-nums">{money(remaining, currency)}</p>
              </div>
            </div>
            <div className="h-7 w-7 rounded-xl bg-neutral-50 border border-neutral-100 flex items-center justify-center shadow-sm shrink-0">
              <Wallet className="h-3.5 w-3.5 text-orange-500" />
            </div>
          </div>
        </div>
      </section>

      {/* Mes Dossiers Section - REINVENTED FOR MOBILE APPLE STYLE */}
      <section className="space-y-4">
        <div className="flex items-center justify-between px-1 h-12 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {!isSearchActive ? (
              <motion.div
                key="title"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-3"
              >
                <div className="space-y-0.5">
                  <h2 className="text-lg font-[1000] tracking-tighter uppercase leading-none">Dossiers</h2>
                  <div className="h-1 w-6 bg-orange-500 rounded-full" />
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="search-input"
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: '100%' }}
                exit={{ opacity: 0, width: 0 }}
                className="flex-1 flex items-center bg-neutral-100/60 backdrop-blur-xl rounded-2xl px-4 h-10 border border-neutral-200/50"
              >
                <Search className="h-4 w-4 text-neutral-400 mr-2 shrink-0" />
                <input
                  autoFocus
                  placeholder="Rechercher..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="flex-1 bg-transparent border-none outline-none text-base font-medium placeholder:text-neutral-400 text-neutral-900 h-full placeholder:text-sm ring-0 focus:ring-0"
                />
                {query && (
                  <button onClick={() => setQuery('')} className="p-1">
                    <X className="h-3 w-3 text-neutral-400" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="flex items-center gap-2 ml-4">
            <button
              onClick={() => {
                setIsSearchActive(!isSearchActive);
                if (isSearchActive) setQuery('');
              }}
              className={cn(
                "h-10 w-10 flex items-center justify-center rounded-2xl border transition-all active:scale-90",
                isSearchActive ? "bg-orange-500 border-orange-600 text-white" : "bg-white border-neutral-100 text-neutral-400 shadow-sm"
              )}
            >
              {isSearchActive ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
            </button>
            <div className="relative">
              <select
                aria-label="Catégorie"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="h-10 w-24 rounded-2xl border bg-white px-3 pr-8 text-[9px] font-black uppercase tracking-widest outline-none shadow-sm appearance-none border-neutral-100 text-neutral-500"
              >
                <option value="Toutes">Toutes</option>
                {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                <div className="h-1.5 w-1.5 border-r-2 border-b-2 border-neutral-300 rotate-45" />
              </div>
            </div>
          </div>
        </div>

        {visibleGoals.length === 0 ? (
          <div className="rounded-[2.5rem] border border-dashed border-neutral-200 bg-neutral-50/50 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-white shadow-sm text-orange-500">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-widest text-neutral-900">Aucun résultat</h3>
            <p className="mt-2 text-[10px] text-neutral-400 font-bold uppercase tracking-wider px-10">
              Ajuste ta recherche ou tes filtres pour trouver tes épargnes.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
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
      className="group rounded-[2.5rem] border bg-white p-6 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1 border-neutral-100"
    >
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={() => router.push(`/goal/${goal.id}`)}
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[20px] bg-neutral-50 text-neutral-400 transition-all group-hover:bg-orange-500 group-hover:text-white group-hover:shadow-lg group-hover:shadow-orange-500/20"
        >
          <Icon className="h-6 w-6" />
        </button>
        
        <div className="flex-1 min-w-0" onClick={() => router.push(`/goal/${goal.id}`)} role="button">
          <div className="flex wrap items-center gap-2 mb-1">
            <h3 className="text-base font-black tracking-tight text-neutral-900 truncate">{goal.name}</h3>
            {completed && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
          </div>
          <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest leading-none">
            {goal.category} {goal.targetDate && `• ${format(new Date(goal.targetDate), 'd MMM', { locale: fr })}`}
          </p>
        </div>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" className="h-10 w-10 rounded-xl bg-neutral-50/50 hover:bg-neutral-100">
              <PencilLine className="h-4 w-4 text-neutral-400" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto rounded-[2.5rem] p-8 border-none bg-white">
            <DialogHeader>
              <DialogTitle className="text-xl font-[1000] tracking-tighter text-neutral-900">Paramètres du Dossier</DialogTitle>
            </DialogHeader>
            <div className="space-y-5 py-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Nom du projet</label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="h-13 rounded-2xl bg-neutral-50 border-none font-bold text-neutral-900" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Objectif</label>
                  <Input type="number" value={editTarget} onChange={(e) => setEditTarget(e.target.value)} className="h-13 rounded-2xl bg-neutral-50 border-none font-bold text-neutral-900" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Date</label>
                  <Input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="h-13 rounded-2xl bg-neutral-50 border-none font-bold text-neutral-900" />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Button onClick={handleSave} className="h-14 rounded-2xl orange-gradient text-sm font-black uppercase tracking-widest shadow-xl">Valider les changements</Button>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={handleDelete} className="h-12 rounded-2xl border-rose-100 text-rose-500 font-bold hover:bg-rose-50">Supprimer</Button>
                <DialogClose asChild><Button variant="ghost" className="h-12 rounded-2xl font-bold text-neutral-400">Annuler</Button></DialogClose>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-8 space-y-4" onClick={() => router.push(`/goal/${goal.id}`)} role="button">
        <div className="flex items-end justify-between">
          <div className="space-y-1">
            <p className="text-3xl font-[1000] tracking-tighter tabular-nums text-neutral-900 leading-none">
              {money(saved, currency).split(' ')[0]}
            </p>
            <p className="text-[10px] font-black text-neutral-300 uppercase tracking-widest">
              sur {money(target, currency)}
            </p>
          </div>
          <div className="text-right">
             <span className={cn(
               "text-xl font-[1000] tabular-nums tracking-tighter",
               completed ? "text-emerald-500" : "text-orange-500"
             )}>
               {Math.round(progress)}%
             </span>
          </div>
        </div>

        <div className="h-1.5 w-full bg-neutral-50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className={cn(
              "h-full rounded-full transition-all duration-500",
              completed ? "bg-emerald-500" : "bg-orange-500"
            )}
          />
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between gap-3 pt-6 border-t border-neutral-50">
        <div className="flex gap-2">
          {[1000, 5000].map((amount) => (
            <button 
              key={amount} 
              onClick={() => contribute(amount)}
              className="h-10 px-4 rounded-xl bg-orange-50 text-[10px] font-black text-orange-600 uppercase tracking-widest hover:bg-orange-100 active:scale-95 transition-all"
            >
              +{amount.toLocaleString()}
            </button>
          ))}
        </div>
        <button 
          onClick={() => router.push(`/goal/${goal.id}`)}
          className="h-10 px-4 rounded-xl bg-neutral-50 text-[10px] font-black text-neutral-400 uppercase tracking-widest hover:bg-neutral-100 active:scale-95 transition-all"
        >
          Détails
        </button>
      </div>
    </motion.article>
  );
}
