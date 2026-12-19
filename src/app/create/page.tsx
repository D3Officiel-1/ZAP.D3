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
  ChevronLeft,
  Target,
  Euro,
  CircleDollarSign
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';

const CATEGORIES = [
  { id: 'Perso', icon: Heart, color: '#FF3B30', bg: 'rgba(255, 59, 48, 0.1)' },
  { id: 'Voyage', icon: Plane, color: '#5856D6', bg: 'rgba(88, 86, 214, 0.1)' },
  { id: 'Immo', icon: Home, color: '#34C759', bg: 'rgba(52, 199, 89, 0.1)' },
  { id: 'Business', icon: Briefcase, color: '#FF9500', bg: 'rgba(255, 149, 0, 0.1)' },
  { id: 'Autre', icon: Sparkles, color: '#AF52DE', bg: 'rgba(175, 82, 222, 0.1)' },
];

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';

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
    router.push('/projects');
  };

  const currentCat = CATEGORIES.find(c => c.id === category) || CATEGORIES[0];

  return (
    <div 
      className="relative flex min-h-[100dvh] w-full flex-col bg-[#F2F2F7] text-[#1C1C1E] antialiased ios-scroll"
      style={{ fontFamily: SF_FONT }}
    >
      {/* ---------- HEADER ---------- */}
      <header className="fixed inset-x-0 top-0 z-40 glass-header pt-safe">
        <div className="relative flex h-11 items-center justify-between px-4">
          <button
            onClick={() => router.back()}
            className="-ml-1 px-1 py-2 text-[17px] text-primary transition-opacity active:opacity-40"
          >
            Annuler
          </button>

          <h1 className="pointer-events-none absolute inset-x-0 text-center text-[17px] font-semibold tracking-[-0.01em]">
            Nouveau projet
          </h1>

          <div className="w-14" />
        </div>
      </header>

      <main className="flex flex-1 flex-col px-5 pb-[calc(env(safe-area-inset-bottom)+24px)] pt-[calc(env(safe-area-inset-top)+64px)]">
        
        <form onSubmit={handleSubmit} className="flex flex-1 flex-col space-y-7">
          
          {/* ZONE TITRE & MONTANT */}
          <section className="flex flex-col items-center justify-center py-6 text-center">
            <div className="relative mb-6">
              <motion.div 
                key={category}
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="flex h-20 w-20 items-center justify-center rounded-[24px] shadow-xl"
                style={{ backgroundColor: currentCat.color, color: 'white' }}
              >
                <currentCat.icon size={40} strokeWidth={2.2} />
              </motion.div>
              <div className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-sm ring-4 ring-[#F2F2F7]">
                <Target size={14} className="text-[#8E8E93]" />
              </div>
            </div>

            <div className="space-y-1 w-full max-w-[280px]">
              <input 
                type="text"
                placeholder="Nom du projet"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full bg-transparent text-center text-[28px] font-bold tracking-tight outline-none placeholder:text-[#C7C7CC]"
                autoFocus
              />
              <p className="text-[13px] font-medium text-[#8E8E93] uppercase tracking-wider">Identité du coffre</p>
            </div>

            <div className="mt-8 flex flex-col items-center">
              <div className="flex items-baseline justify-center gap-2">
                <input 
                  type="number"
                  placeholder="0"
                  value={target}
                  onChange={e => setTarget(e.target.value)}
                  className="w-full max-w-[240px] bg-transparent text-center text-[64px] font-light leading-none tracking-[-0.045em] tabular-nums outline-none placeholder:text-[#E5E5EA]"
                />
                <span className="text-[22px] font-medium text-[#8E8E93]">{currency}</span>
              </div>
              <p className="mt-1 text-[13px] font-medium text-[#8E8E93]">Objectif de capital</p>
            </div>
          </section>

          {/* SÉLECTEUR DE CATÉGORIE */}
          <section className="space-y-3">
            <h3 className="px-1 text-[13px] font-normal uppercase tracking-[0.02em] text-[#8E8E93]">Catégorie</h3>
            <div className="hide-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={cn(
                      'flex min-w-[95px] flex-col items-center gap-2 rounded-[22px] p-4 transition-all duration-200 active:scale-95',
                      active 
                        ? 'bg-white shadow-[0_8px_20px_rgba(0,0,0,0.08)] ring-1 ring-black/5' 
                        : 'bg-black/[0.03] text-[#8E8E93]'
                    )}
                  >
                    <div 
                      className="flex h-11 w-11 items-center justify-center rounded-[14px]"
                      style={{ backgroundColor: active ? cat.bg : 'transparent' }}
                    >
                      <cat.icon size={22} style={{ color: active ? cat.color : undefined }} />
                    </div>
                    <span className={cn('text-[12px] font-semibold tracking-tight', active ? 'text-[#1C1C1E]' : 'text-[#8E8E93]')}>
                      {cat.id}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* OPTIONS ADDITIONNELLES */}
          <section className="space-y-3">
            <h3 className="px-1 text-[13px] font-normal uppercase tracking-[0.02em] text-[#8E8E93]">Détails</h3>
            <div className="overflow-hidden rounded-[20px] bg-white shadow-[0_0_0_0.5px_rgba(0,0,0,0.05),0_1px_3px_rgba(0,0,0,0.04)]">
              <div className="relative flex items-center gap-3 px-4 py-3.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-black/[0.05] text-[#8E8E93]">
                  <CalendarIcon size={18} strokeWidth={2.4} />
                </div>
                <span className="flex-1 text-[17px] tracking-[-0.01em]">Échéance</span>
                <input 
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="bg-transparent text-[17px] font-medium text-primary outline-none"
                />
              </div>
            </div>
          </section>

          {/* ACTION FINALE */}
          <div className="mt-auto pt-8">
            <button
              onClick={handleSubmit}
              disabled={!name || !target}
              className={cn(
                'flex h-[56px] w-full items-center justify-center gap-2 rounded-full text-[17px] font-semibold tracking-[-0.01em] text-white transition-all duration-300',
                name && target 
                  ? 'bg-primary shadow-[0_12px_28px_-8px_rgba(22,143,255,0.7),inset_0_1px_0_rgba(255,255,255,0.3)] active:scale-[0.98]' 
                  : 'bg-black/[0.07] text-black/20'
              )}
            >
              Lancer le projet
              <ChevronRight size={19} strokeWidth={2.5} />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
