'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  X, 
  Sparkles, 
  Briefcase, 
  Heart, 
  Home, 
  Plane,
  Calendar as CalendarIcon,
  ChevronRight,
  ArrowLeftRight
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
  variant?: 'default' | 'minimal';
}

const CATEGORIES = [
  { id: 'Perso', icon: Heart, color: 'bg-rose-50 text-rose-500' },
  { id: 'Voyage', icon: Plane, color: 'bg-blue-50 text-blue-500' },
  { id: 'Immo', icon: Home, color: 'bg-emerald-50 text-emerald-500' },
  { id: 'Business', icon: Briefcase, color: 'bg-amber-50 text-amber-500' },
  { id: 'Autre', icon: Sparkles, color: 'bg-purple-50 text-purple-500' },
];

export function AddGoalDialog({ onAddGoal, variant = 'default' }: AddGoalDialogProps) {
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
    toast({ title: "Projet lancé 🚀" });
    setName(''); setTarget(''); setCategory('Perso'); setDate('');
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {variant === 'minimal' ? (
          <button className="h-16 w-16 rounded-full bg-primary text-white flex items-center justify-center shadow-[0_15px_30px_rgba(22,143,255,0.4)] active:scale-90 transition-all border-[6px] border-[#F8FAFC]">
            <ArrowLeftRight size={26} strokeWidth={2.5} />
          </button>
        ) : (
          <Button className="h-10 w-10 rounded-2xl bg-primary text-white flex items-center justify-center p-0 shadow-lg shadow-primary/20 active:scale-95 transition-all">
            <Plus size={20} />
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-white max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden z-[200]">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col pt-[calc(env(safe-area-inset-top)+1rem)] px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          <div className="flex justify-between items-center mb-8">
            <div className="space-y-0.5">
              <h2 className="text-3xl font-[1000] tracking-tighter text-neutral-900">Nouveau Projet</h2>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-300">Phase d'initialisation</p>
            </div>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 bg-neutral-50 active:scale-90">
                <X size={18} className="text-neutral-400" />
              </Button>
            </DialogClose>
          </div>

          <div className="space-y-8 flex-1 overflow-y-auto hide-scrollbar">
            <div className="space-y-4">
              <label className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Catégorie du projet</label>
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
                        "flex flex-col items-center gap-2 shrink-0 p-3 rounded-[24px] transition-all min-w-[80px]",
                        isActive ? "bg-primary text-white shadow-xl shadow-primary/10" : "bg-neutral-50 text-neutral-400"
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

            <div className="space-y-2">
              <label className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Nom du projet</label>
              <Input 
                placeholder="Ex: Villa de rêve"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                autoFocus
                className="h-16 text-xl font-bold bg-neutral-50 border-none rounded-[24px] px-6 focus:bg-neutral-100 transition-all placeholder:text-neutral-200"
              />
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Montant Cible ({currency})</label>
                <div className="relative">
                  <Input 
                    type="number"
                    placeholder="0"
                    value={target}
                    onChange={e => setTarget(e.target.value)}
                    required
                    className="h-16 text-4xl font-[1000] tracking-tighter bg-neutral-50 border-none rounded-[24px] px-6 tabular-nums placeholder:text-neutral-200"
                  />
                  <div className="absolute right-6 top-1/2 -translate-y-1/2 text-sm font-black text-neutral-300 uppercase">{currency}</div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[9px] font-black uppercase tracking-[0.3em] text-neutral-300 ml-1">Échéance souhaitée</label>
                <div className="relative">
                  <CalendarIcon className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-300 pointer-events-none" />
                  <Input 
                    type="date"
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="h-16 pl-16 bg-neutral-50 border-none rounded-[24px] pr-6 font-bold text-neutral-900"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6">
            <Button 
              type="submit" 
              className="w-full h-16 rounded-[28px] text-[12px] font-black uppercase tracking-[0.3em] shadow-2xl shadow-primary/20 bg-primary text-white active:scale-95 transition-transform"
            >
              Lancer le projet <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
