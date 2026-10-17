'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  X, 
  Target, 
  Sparkles, 
  Briefcase, 
  Heart, 
  Home, 
  Plane 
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

interface AddGoalDialogProps {
  onAddGoal: (name: string, target: number, category: string) => void;
}

const CATEGORIES = [
  { id: 'Personnel', icon: Heart, color: 'bg-pink-500' },
  { id: 'Voyage', icon: Plane, color: 'bg-blue-500' },
  { id: 'Maison', icon: Home, color: 'bg-orange-500' },
  { id: 'Business', icon: Briefcase, color: 'bg-purple-500' },
  { id: 'Autre', icon: Sparkles, color: 'bg-emerald-500' },
];

export function AddGoalDialog({ onAddGoal }: AddGoalDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState('Personnel');
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !target) return;
    
    onAddGoal(name, parseFloat(target), category);
    
    toast({
      title: "C'est parti ! 🇨🇮",
      description: `Ton nouveau rêve "${name}" est prêt.`,
    });

    // Reset
    setName('');
    setTarget('');
    setCategory('Personnel');
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <motion.button 
          whileTap={{ scale: 0.9, rotate: 5 }}
          className="h-14 w-14 rounded-[22px] orange-gradient flex items-center justify-center shadow-[0_15px_30px_rgba(255,149,0,0.4)] border-2 border-white/50 portrait:-mt-6 landscape:-mx-3 z-50 relative"
        >
          <Plus className="h-7 w-7 stroke-[3]" />
        </motion.button>
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-neutral-50/95 backdrop-blur-3xl max-w-none w-screen h-[100dvh] flex flex-col rounded-none overflow-hidden">
        <div className="absolute top-0 right-0 p-6 z-50">
          <DialogClose asChild>
            <Button variant="ghost" size="icon" className="rounded-full h-12 w-12 ios-glass border-white/20">
              <X className="h-6 w-6" />
            </Button>
          </DialogClose>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-8 pt-20 safe-area-all">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2 mb-10"
          >
            <div className="h-12 w-12 rounded-2xl orange-gradient flex items-center justify-center mb-4 shadow-lg">
              <Target className="h-6 w-6" />
            </div>
            <h2 className="text-5xl font-[1000] tracking-tighter leading-none text-neutral-900">
              Nouveau<br /><span className="text-orange-500">Rêve.</span>
            </h2>
            <p className="text-sm font-bold text-neutral-400 uppercase tracking-widest">
              Étape 1 : Définir l'objectif
            </p>
          </motion.div>

          <div className="space-y-8 flex-1">
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500/70 ml-1">
                Quel est ton projet ?
              </label>
              <Input 
                placeholder="Ex: Ma première voiture"
                value={name}
                onChange={e => setName(e.target.value)}
                required
                className="h-16 text-xl font-bold bg-white border-none shadow-sm rounded-3xl px-6 focus-visible:ring-orange-500/20"
              />
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500/70 ml-1">
                Combien faut-il épargner ? (FCFA)
              </label>
              <Input 
                type="number"
                placeholder="0"
                value={target}
                onChange={e => setTarget(e.target.value)}
                required
                className="h-16 text-3xl font-[1000] tracking-tighter bg-white border-none shadow-sm rounded-3xl px-6 tabular-nums focus-visible:ring-orange-500/20"
              />
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-[0.3em] text-orange-500/70 ml-1">
                Catégorie
              </label>
              <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={cn(
                        "flex-shrink-0 flex flex-col items-center gap-2 p-4 rounded-3xl transition-all duration-300 min-w-[100px]",
                        isActive ? "bg-orange-500 text-white shadow-xl scale-105" : "bg-white text-neutral-400"
                      )}
                    >
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center",
                        isActive ? "bg-white/20" : cat.color + "/10"
                      )}>
                        <Icon className={cn("h-5 w-5", isActive ? "text-white" : "text-neutral-900")} />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-tight">{cat.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-6">
            <Button 
              type="submit" 
              className="w-full h-20 rounded-[32px] text-xl font-black shadow-2xl orange-gradient border-2 border-white/20 active:scale-95 transition-all"
            >
              Lancer le projet 🇨🇮
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
