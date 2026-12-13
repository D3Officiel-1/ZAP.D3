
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
import { format } from 'date-fns';

interface AddGoalDialogProps {
  onAddGoal: (name: string, target: number, category: string, targetDate?: number) => void;
}

const CATEGORIES = [
  { id: 'Personnel', icon: Heart },
  { id: 'Voyage', icon: Plane },
  { id: 'Maison', icon: Home },
  { id: 'Business', icon: Briefcase },
  { id: 'Autre', icon: Sparkles },
];

export function AddGoalDialog({ onAddGoal }: AddGoalDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState('Personnel');
  const [date, setDate] = useState<Date | undefined>(undefined);
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !target) return;
    
    onAddGoal(name, parseFloat(target), category, date?.getTime());
    
    toast({
      title: "C'est parti ! 🇨🇮",
      description: `Ton nouveau projet "${name}" est prêt.`,
    });

    // Reset
    setName('');
    setTarget('');
    setCategory('Personnel');
    setDate(undefined);
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="h-11 w-11 rounded-2xl orange-gradient flex items-center justify-center p-0 shadow-lg shadow-orange-500/20">
          <Plus className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-white max-w-none w-screen h-[100dvh] flex flex-col rounded-none overflow-hidden [&>button]:hidden">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-6">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-xl font-[1000] tracking-tighter text-neutral-900 leading-none">
              Nouveau Projet<span className="text-orange-500">.</span>
            </h2>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-10 w-10 bg-neutral-100 hover:bg-neutral-200">
                <X className="h-4 w-4 text-neutral-500" />
              </Button>
            </DialogClose>
          </div>

          <div className="space-y-6 flex-1">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Nom du projet</label>
              <Input 
                placeholder="Ex: Voyage à Paris"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="h-14 text-lg font-bold bg-neutral-50 border-none shadow-none rounded-2xl px-5"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Objectif financier</label>
              <Input 
                type="number"
                placeholder="0.00"
                value={target}
                onChange={e => setTarget(e.target.value)}
                required
                className="h-14 text-2xl font-[1000] tracking-tighter bg-neutral-50 border-none shadow-none rounded-2xl px-5 tabular-nums"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Date cible (facultatif)</label>
              <div className="relative">
                <CalendarIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400 pointer-events-none" />
                <Input 
                  type="date"
                  value={date ? format(date, 'yyyy-MM-dd') : ''}
                  onChange={e => setDate(e.target.value ? new Date(e.target.value) : undefined)}
                  className="h-14 pl-14 bg-neutral-50 border-none shadow-none rounded-2xl pr-5 font-bold"
                />
              </div>
            </div>

            <div className="space-y-4 pt-4">
              <label className="text-[10px] font-black uppercase tracking-[0.2em] text-neutral-400 ml-1">Catégorie</label>
              <div className="grid grid-cols-5 gap-3">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className="flex flex-col items-center gap-2"
                    >
                      <motion.div
                        animate={{ 
                          scale: isActive ? 1.1 : 1,
                          backgroundColor: isActive ? 'rgb(255, 149, 0)' : 'rgb(245, 245, 245)' 
                        }}
                        className={cn(
                          "h-12 w-12 rounded-2xl flex items-center justify-center transition-all",
                          isActive && "shadow-lg shadow-orange-500/20"
                        )}
                      >
                        <Icon className={cn(
                          "h-5 w-5",
                          isActive ? "text-white" : "text-neutral-400"
                        )} />
                      </motion.div>
                      <span className={cn(
                        "text-[8px] font-black uppercase tracking-widest",
                        isActive ? "text-orange-500" : "text-neutral-300"
                      )}>{cat.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-6 pb-2">
            <Button 
              type="submit" 
              className="w-full h-14 rounded-2xl text-base font-black shadow-xl orange-gradient border border-white/20"
            >
              Créer le projet
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
