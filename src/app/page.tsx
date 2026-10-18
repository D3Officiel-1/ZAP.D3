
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
      className="mx-auto w-full max-w-5xl space-y-6 sm:space-y-10 pb-8"
    >
      <header className="relative flex flex-col px-1 pt-2">
        <div className="flex items-center justify-between mb-8">
           <div className="flex items-center gap-2 bg-neutral-100/50 px-3 py-1.5 rounded-full border border-neutral-200/50">
              <div className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
              <span className="text-[9px] font-black uppercase tracking-widest text-neutral-500">Système D3 • PWA</span>
           </div>
           <div className="flex items-center gap-2">
              <span className="text-[10px] font-black text-neutral-900 tabular-nums">{goals.length}</span>
              <span className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest">Actifs</span>
           </div>
        </div>

        <div className="space-y-1">
          <h1 className="text-[3.5rem] font-[1000] tracking-tighter text-neutral-900 leading-[0.8] sm:text-7xl">
            Pilote ton <br /> <span className="text-orange-500">Épargne.</span>
          </h1>
        </div>
      </header>

      <section className="relative overflow-hidden rounded-[2.5rem] bg-[#15191f] p-7 text-white shadow-2xl shadow-black/20 sm:p-8">
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-500/20 blur-[100px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-32 left-1/3 h-56 w-56 rounded-full bg-amber-300/10 blur-[80px]" />
        
        <div className="relative space-y-8">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-white/40">
                <CircleDollarSign className="h-3 w-3 text-orange-400" />
                Capital Total
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl sm:text-5xl font-[1000] tracking-tighter tabular-nums">{money(totalSaved, currency).split(' ')[0]}</span>
                <span className="text-xs font-black text-orange-400 uppercase tracking-widest">{currency}</span>
              </div>
            </div>
            
            <div className="h-12 w-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-md">
              <Target className="h-5 w-5 text-orange-500" />
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-white/40">Progression Globale</span>
              <span className="text-xs font-[1000] text-orange-400 tabular-nums">{Math.round(overallProgress)}%</span>
            </div>
            <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden p-0.5">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${overallProgress}%` }}
                className="h-full rounded-full bg-gradient-to-r from-orange-600 via-orange-400 to-amber-200"
                transition={{ duration: 1, ease: [0.23, 1, 0.32, 1] }}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="space-y-1">
              <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Objectif</p>
              <p className="text-sm font-[1000] tracking-tight">{money(totalTarget, currency)}</p>
            </div>
            <div className="space-y-1 text-right">
              <p className="text-[9px] font-black text-white/30 uppercase tracking-widest">Restant</p>
              <p className="text-sm font-[1000] tracking-tight text-orange-300">{money(remaining, currency)}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3 px-1">
        <Metric icon={Target} label="Objectifs" value={String(goals.length - completed)} detail="En cours" />
        <Metric icon={Check} label="Réussites" value={String(completed)} detail="Terminés" />
        <Metric icon={Wallet} label="Balance" value={money(remaining, currency)} detail="À collecter" />
      </section>

      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 px-1">
          <div className="space-y-1">
            <h2 className="text-lg font-[1000] tracking-tighter uppercase">Mes Dossiers</h2>
            <div className="h-1 w-8 bg-orange-500 rounded-full" />
          </div>
          
          <div className="flex items-center gap-2">
            <label className="flex h-11 w-11 items-center justify-center rounded-2xl border bg-white shadow-sm active:scale-95 transition-all">
              <Search className="h-4 w-4 text-neutral-400" />
              <input
                aria-label="Rechercher"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="hidden"
              />
            </label>
            <select
              aria-label="Catégorie"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="h-11 rounded-2xl border bg-white px-4 text-[10px] font-black uppercase tracking-widest outline-none shadow-sm"
            >
              <option value="Toutes">Toutes</option>
              {CATEGORIES.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </div>
        </div>

        {visibleGoals.length === 0 ? (
          <div className="rounded-[2.5rem] border border-dashed border-neutral-200 bg-neutral-50/50 py-20 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-3xl bg-white shadow-sm text-orange-500">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-black uppercase tracking-widest">Aucun Dossier</h3>
            <p className="mt-2 text-xs text-neutral-400 font-medium">Modifie tes filtres ou crée un projet.</p>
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

function Metric({ icon: Icon, label, value, detail }: {
  icon: React.ElementType; label: string; value: string; detail: string;
}) {
  return (
    <div className="rounded-[2rem] border bg-white p-6 shadow-sm flex flex-col justify-between min-h-[140px]">
      <div className="flex items-center justify-between">
        <span className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300">{label}</span>
        <div className="h-8 w-8 rounded-xl bg-neutral-50 flex items-center justify-center">
          <Icon className="h-4 w-4 text-neutral-400" />
        </div>
      </div>
      <div className="space-y-1">
        <p className="text-2xl font-[1000] tracking-tighter text-neutral-900 tabular-nums leading-none">{value}</p>
        <p className="text-[8px] font-black text-orange-500/60 uppercase tracking-widest">{detail}</p>
      </div>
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
      className="group rounded-[2.5rem] border bg-white p-6 shadow-sm transition-all hover:shadow-xl hover:-translate-y-1"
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
          <div className="flex flex-wrap items-center gap-2 mb-1">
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
              <DialogTitle className="text-xl font-[1000] tracking-tighter">Paramètres du Dossier</DialogTitle>
            </DialogHeader>
            <div className="space-y-5 py-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Nom du projet</label>
                <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="h-14 rounded-2xl bg-neutral-50 border-none font-bold" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Objectif</label>
                  <Input type="number" value={editTarget} onChange={(e) => setEditTarget(e.target.value)} className="h-14 rounded-2xl bg-neutral-50 border-none font-bold" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Date</label>
                  <Input type="date" value={editDate} onChange={(e) => setEditDate(e.target.value)} className="h-14 rounded-2xl bg-neutral-50 border-none font-bold" />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Button onClick={handleSave} className="h-14 rounded-2xl orange-gradient text-sm font-black uppercase tracking-widest shadow-xl">Valider les changements</Button>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" onClick={handleDelete} className="h-12 rounded-2xl border-rose-100 text-rose-500 font-bold hover:bg-rose-50">Supprimer</Button>
                <DialogClose asChild><Button variant="ghost" className="h-12 rounded-2xl font-bold">Annuler</Button></DialogClose>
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

