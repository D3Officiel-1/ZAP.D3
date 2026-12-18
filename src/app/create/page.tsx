'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  X, 
  Sparkles, 
  Briefcase, 
  Heart, 
  Home, 
  Plane,
  Calendar as CalendarIcon,
  ChevronRight,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';

const CATEGORIES = [
  { id: 'Perso', icon: Heart, color: 'bg-rose-50 text-rose-500' },
  { id: 'Voyage', icon: Plane, color: 'bg-blue-50 text-blue-500' },
  { id: 'Immo', icon: Home, color: 'bg-emerald-50 text-emerald-500' },
  { id: 'Business', icon: Briefcase, color: 'bg-amber-50 text-amber-500' },
  { id: 'Autre', icon: Sparkles, color: 'bg-purple-50 text-purple-500' },
];

export default function CreateGoalPage() {
  const router = useRouter();
  const { addGoal, currency, isLoaded } = useSavingsGoals();
  const { toast } = useToast();

  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState('Perso');
  const [date, setDate] = useState<string>('');

  if (!isLoaded) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !target) return;
    
    await addGoal(name, parseFloat(target), category, date ? new Date(date).getTime() : undefined);
    toast({ title: "Projet lancé 🚀" });
    router.push('/home');
  };

  return (
    <div className="min-h-svh w-full bg-white flex flex-col font-sans text-neutral-900 pb-safe pt-safe overflow-hidden">
      {/* HEADER */}
      <header className="px-6 py-4 flex items-center justify-between">
        <button onClick={() => router.back()} className="h-10 w-10 flex items-center justify-center rounded-full bg-neutral-50 active:scale-90 transition-all">
          <ChevronLeft size={20} className="text-neutral-400" />
        </button>
        <h1 className="text-lg font-bold tracking-tight">Nouveau Projet</h1>
        <div className="w-10" />
      </header>

      <main className="flex-1 flex flex-col px-6 space-y-8 overflow-y-auto hide-scrollbar pt-2">
        <div className="space-y-1">
          <h2 className="text-2xl font-[1000] tracking-tighter text-neutral-900 leading-none">Configuration</h2>
          <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">Définissez vos objectifs</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8 pb-10">
          {/* CATEGORIES */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300 ml-1">Catégorie</label>
            <div className="flex items-center gap-3 overflow-x-auto pb-2 -mx-1 px-1 hide-scrollbar">
              {CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const isActive = category === cat.id;
                return (
                  <button 
                    key={cat.id} 
                    type="button" 
                    onClick={() => setCategory(cat.id)} 
                    className={cn(
                      "flex flex-col items-center gap-2 shrink-0 p-4 rounded-[28px] transition-all min-w-[85px] border-2",
                      isActive ? "bg-primary border-primary text-white shadow-xl shadow-primary/20" : "bg-neutral-50 border-transparent text-neutral-400"
                    )}
                  >
                    <Icon size={24} />
                    <span className={cn(
                      "text-[9px] font-black uppercase tracking-widest",
                      isActive ? "text-white" : "text-neutral-300"
                    )}>{cat.id}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* NAME */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300 ml-1">Nom du projet</label>
            <Input 
              placeholder="Ex: Voyage au Japon"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="h-16 text-xl font-bold bg-neutral-50 border-none rounded-[24px] px-6 focus:bg-neutral-100 transition-all placeholder:text-neutral-200 shadow-none"
            />
          </div>

          {/* TARGET AMOUNT */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300 ml-1">Montant Cible ({currency})</label>
            <div className="relative">
              <Input 
                type="number"
                placeholder="0"
                value={target}
                onChange={e => setTarget(e.target.value)}
                required
                className="h-16 text-4xl font-[1000] tracking-tighter bg-neutral-50 border-none rounded-[24px] px-6 tabular-nums placeholder:text-neutral-200 shadow-none"
              />
              <div className="absolute right-6 top-1/2 -translate-y-1/2 text-sm font-black text-neutral-300 uppercase tracking-widest">{currency}</div>
            </div>
          </div>

          {/* DATE */}
          <div className="space-y-3">
            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300 ml-1">Échéance (Optionnel)</label>
            <div className="relative">
              <CalendarIcon className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-300 pointer-events-none" />
              <Input 
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="h-16 pl-14 bg-neutral-50 border-none rounded-[24px] pr-6 font-bold text-neutral-900 shadow-none"
              />
            </div>
          </div>
        </form>
      </main>

      {/* FOOTER ACTION */}
      <footer className="px-6 pb-6 pt-2">
        <Button 
          onClick={handleSubmit}
          disabled={!name || !target}
          className="w-full h-16 rounded-[22px] bg-primary text-white text-[14px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 flex items-center justify-center gap-2 group"
        >
          Lancer le projet <ChevronRight size={18} className="group-active:translate-x-1 transition-transform" />
        </Button>
      </footer>
    </div>
  );
}
