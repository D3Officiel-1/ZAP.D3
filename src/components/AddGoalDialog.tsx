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
import { useSavingsGoals } from '@/lib/savings-store';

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
  const { currency } = useSavingsGoals();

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
        <motion.button 
          whileTap={{ scale: 0.9, rotate: 5 }}
          className="h-11 w-11 rounded-[16px] orange-gradient flex items-center justify-center shadow-[0_8px_16px_rgba(255,149,0,0.25)] border-2 border-white/50 z-50 relative shrink-0"
        >
          <Plus className="h-5 w-5 stroke-[3]" />
        </motion.button>
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-white max-w-none w-screen h-[100dvh] flex flex-col rounded-none overflow-hidden [&>button]:hidden">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-6 safe-area-all">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-lg font-[1000] tracking-tighter leading-none text-neutral-900">
              Nouveau Projet<span className="text-orange-500">.</span>
            </h2>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 bg-neutral-100 hover:bg-neutral-200 border-none shrink-0">
                <X className="h-4 w-4 text-neutral-500" />
              </Button>
            </DialogClose>
          </div>

          <div className="space-y-4 flex-1">
            <Input 
              placeholder="Nom du projet"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="h-12 text-sm font-bold bg-neutral-50 border-none shadow-none rounded-2xl px-5 focus-visible:ring-orange-500/10"
            />

            <Input 
              type="number"
              placeholder={`Objectif (${currency})`}
              value={target}
              onChange={e => setTarget(e.target.value)}
              required
              className="h-12 text-xl font-[1000] tracking-tighter bg-neutral-50 border-none shadow-none rounded-2xl px-5 tabular-nums focus-visible:ring-orange-500/10"
            />

            <div className="relative">
              <CalendarIcon className="absolute left-5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400 pointer-events-none z-10" />
              <Input 
                type="date"
                value={date ? format(date, 'yyyy-MM-dd') : ''}
                onChange={e => {
                  const val = e.target.value;
                  setDate(val ? new Date(val) : undefined);
                }}
                className={cn(
                  "h-12 pl-12 pr-5 text-sm font-bold bg-neutral-50 border-none shadow-none rounded-2xl focus-visible:ring-orange-500/10 appearance-none",
                  !date && "text-transparent"
                )}
              />
              {!date && (
                <span className="absolute left-12 top-1/2 -translate-y-1/2 text-sm font-bold text-neutral-400 pointer-events-none">
                  Date cible (facultatif)
                </span>
              )}
            </div>

            <div className="space-y-4 pt-4">
              <div className="grid grid-cols-5 gap-2 px-1">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className="flex flex-col items-center gap-2 outline-none"
                    >
                      <motion.div
                        animate={{ 
                          scale: isActive ? 1.1 : 1,
                          backgroundColor: isActive ? 'rgb(255, 149, 0)' : 'rgb(248, 248, 248)' 
                        }}
                        className={cn(
                          "h-11 w-11 rounded-full flex items-center justify-center",
                          isActive && "shadow-lg shadow-orange-500/20"
                        )}
                      >
                        <Icon className={cn(
                          "h-5 w-5",
                          isActive ? "text-white" : "text-neutral-400"
                        )} />
                      </motion.div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 pb-2">
            <Button 
              type="submit" 
              className="w-full h-13 rounded-[20px] text-sm font-black shadow-xl orange-gradient border border-white/20"
            >
              Créer le projet
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
