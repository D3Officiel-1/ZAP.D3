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
      description: `Ton nouveau projet "${name}" est prêt.`,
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
          className="h-12 w-12 rounded-[18px] orange-gradient flex items-center justify-center shadow-[0_10px_20px_rgba(255,149,0,0.3)] border-2 border-white/50 portrait:-mt-6 landscape:-mx-3 z-50 relative"
        >
          <Plus className="h-6 w-6 stroke-[3]" />
        </motion.button>
      </DialogTrigger>
      
      {/* [&>button]:hidden masque le bouton X par défaut du DialogContent */}
      <DialogContent className="p-0 border-none bg-white max-w-none w-screen h-[100dvh] flex flex-col rounded-none overflow-hidden [&>button]:hidden">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-6 safe-area-all">
          {/* Header aligné : Titre à gauche, bouton X à droite */}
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
              placeholder="Nom du projet (ex: iPhone 16 Pro)"
              value={name}
              onChange={e => setName(e.target.value)}
              required
              className="h-12 text-sm font-bold bg-neutral-50 border-none shadow-none rounded-2xl px-5 focus-visible:ring-orange-500/10"
            />

            <Input 
              type="number"
              placeholder="Objectif (FCFA)"
              value={target}
              onChange={e => setTarget(e.target.value)}
              required
              className="h-12 text-xl font-[1000] tracking-tighter bg-neutral-50 border-none shadow-none rounded-2xl px-5 tabular-nums focus-visible:ring-orange-500/10"
            />

            <div className="space-y-4 pt-4">
              <label className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300 ml-1">
                Catégorie
              </label>
              <div className="grid grid-cols-5 gap-2 px-1">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className="flex flex-col items-center gap-2 group outline-none"
                    >
                      <motion.div
                        animate={{ 
                          scale: isActive ? 1.15 : 1,
                          backgroundColor: isActive ? 'rgb(255, 149, 0)' : 'rgb(248, 248, 248)' 
                        }}
                        transition={{ type: "spring", stiffness: 400, damping: 25 }}
                        className={cn(
                          "h-12 w-12 rounded-full flex items-center justify-center transition-shadow",
                          isActive ? "shadow-lg shadow-orange-500/20" : "hover:bg-neutral-100"
                        )}
                      >
                        <Icon className={cn(
                          "h-5 w-5 transition-colors duration-300",
                          isActive ? "text-white" : "text-neutral-400"
                        )} />
                      </motion.div>
                      <span className={cn(
                        "text-[7px] font-[1000] uppercase tracking-tight text-center transition-colors duration-300",
                        isActive ? "text-orange-500" : "text-neutral-300"
                      )}>
                        {cat.id}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-4 pb-2">
            <Button 
              type="submit" 
              className="w-full h-14 rounded-[20px] text-sm font-black shadow-xl orange-gradient border border-white/20 active:scale-[0.96] transition-all"
            >
              Créer le projet
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
