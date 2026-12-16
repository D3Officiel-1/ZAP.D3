
'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  X, 
  Sparkles, 
  Briefcase, 
  Heart, 
  Home, 
  Plane,
  Calendar as CalendarIcon
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogTrigger,
  DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';

interface AddGoalDialogProps {
  onAddGoal: (name: string, target: number, category: string, targetDate?: number) => void;
}

const CATEGORIES = [
  { id: 'Perso', icon: Heart },
  { id: 'Voyage', icon: Plane },
  { id: 'Immo', icon: Home },
  { id: 'Business', icon: Briefcase },
  { id: 'Autre', icon: Sparkles },
];

export function AddGoalDialog({ onAddGoal }: AddGoalDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState('Perso');
  const [date, setDate] = useState<string>('');
  const { toast } = useToast();
  const { currency } = useSavingsGoals();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !target) return;
    onAddGoal(name, parseFloat(target), category, date ? new Date(date).getTime() : undefined);
    toast({ title: "Projet lancé 🇨Ì" });
    setName(''); setTarget(''); setCategory('Perso'); setDate('');
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="h-10 w-10 rounded-2xl bg-primary text-white flex items-center justify-center p-0 shadow-lg shadow-primary/20 active:scale-95 transition-all">
          <Plus size={20} />
        </Button>
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-white max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden z-[200]">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col pt-[calc(env(safe-area-inset-top)+1rem)] px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-2xl font-[1000] tracking-tighter text-neutral-900">Nouveau Projet</h2>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 bg-neutral-50">
                <X size={18} className="text-neutral-400" />
              </Button>
            </DialogClose>
          </div>

          <div className="space-y-8 flex-1 overflow-y-auto hide-scrollbar">
            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Désignation</label>
              <Input 
                placeholder="Ex: Investissement Immo"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="h-14 text-[15px] font-bold bg-neutral-50 border-none rounded-2xl px-5 focus:bg-neutral-100 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Cible ({currency})</label>
              <Input 
                type="number"
                placeholder="0"
                value={target}
                onChange={e => setTarget(e.target.value)}
                required
                className="h-14 text-3xl font-[1000] tracking-tighter bg-neutral-50 border-none rounded-2xl px-5 tabular-nums"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Date limite</label>
              <div className="relative">
                <CalendarIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-300 pointer-events-none" />
                <Input 
                  type="date"
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="h-14 pl-14 bg-neutral-50 border-none rounded-2xl pr-5 font-bold"
                />
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <label className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Type de projet</label>
              <div className="grid grid-cols-5 gap-3">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button key={cat.id} type="button" onClick={() => setCategory(cat.id)} className="flex flex-col items-center gap-2">
                      <div className={cn(
                        "h-12 w-12 rounded-[20px] flex items-center justify-center transition-all",
                        isActive ? "bg-primary text-white shadow-lg shadow-primary/20" : "bg-neutral-50 text-neutral-300"
                      )}>
                        <Icon size={20} />
                      </div>
                      <span className={cn(
                        "text-[8px] font-black uppercase tracking-widest",
                        isActive ? "text-primary" : "text-neutral-200"
                      )}>{cat.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-6">
            <Button 
              type="submit" 
              className="w-full h-15 rounded-[24px] text-[11px] font-black uppercase tracking-[0.3em] shadow-xl bg-primary text-white"
            >
              Initialiser
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
