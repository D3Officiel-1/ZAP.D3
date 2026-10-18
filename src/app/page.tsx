'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  PiggyBank, 
  Wallet, 
  ChevronRight, 
  Target,
  Calendar as CalendarIcon,
  Heart,
  Plane,
  Home,
  Briefcase,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogClose
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useSavingsGoals, SavingsGoal } from '@/lib/savings-store';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

const CATEGORY_ICONS: Record<string, any> = {
  'Personnel': Heart,
  'Voyage': Plane,
  'Maison': Home,
  'Business': Briefcase,
  'Autre': Sparkles,
};

const CATEGORIES = [
  { id: 'Personnel', icon: Heart },
  { id: 'Voyage', icon: Plane },
  { id: 'Maison', icon: Home },
  { id: 'Business', icon: Briefcase },
  { id: 'Autre', icon: Sparkles },
];

export default function HomePage() {
  const { 
    goals, 
    updateAmount, 
    updateGoal,
    deleteGoal, 
    totalSaved, 
    totalTarget, 
    currency,
    isLoaded 
  } = useSavingsGoals();
  
  if (!isLoaded) return null;

  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <motion.div 
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="orange-gradient rounded-[32px] p-6 text-white shadow-2xl relative border border-white/20 overflow-hidden">
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-white/20 blur-[60px] rounded-full" />
        
        <div className="relative z-10 flex justify-between items-start mb-6">
          <div className="space-y-1">
            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50">Fortune Épargnée</p>
            <div className="flex items-baseline gap-2">
              <h2 className="text-4xl font-[1000] tracking-tighter tabular-nums leading-none">
                {totalSaved.toLocaleString()}
              </h2>
              <span className="text-[11px] font-black text-white/40 uppercase tracking-widest">{currency}</span>
            </div>
          </div>
          <div className="h-10 w-10 ios-glass rounded-[14px] flex items-center justify-center border-white/30 shadow-lg">
            <Wallet className="h-5 w-5 text-white" />
          </div>
        </div>
        
        <div className="relative z-10 ios-glass rounded-2xl p-4 border-white/20">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-white/80">Progression Globale</span>
            <span className="text-xs font-[1000] tabular-nums">{Math.round(overallProgress)}%</span>
          </div>
          <div className="relative h-2 w-full bg-white/10 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, overallProgress)}%` }}
              className="h-full bg-white rounded-full shadow-[0_0_12px_rgba(255,255,255,0.5)]"
            />
          </div>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex justify-between items-center px-1">
           <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400">Portefeuille Projets</p>
           <span className="text-[9px] font-bold text-neutral-300 uppercase tracking-tighter">{goals.length} Actifs</span>
        </div>
        
        {goals.length === 0 ? (
          <div className="py-16 text-center ios-glass rounded-[40px] border border-dashed border-neutral-200">
            <PiggyBank className="h-10 w-10 text-neutral-200 mx-auto mb-4" />
            <p className="text-[11px] font-black text-neutral-400 uppercase tracking-widest">Lance ton premier défi</p>
          </div>
        ) : (
          <div className="space-y-3">
            {goals.map((goal) => (
              <GoalCompactCard 
                key={goal.id} 
                goal={goal} 
                currency={currency}
                onUpdateAmount={updateAmount}
                onUpdateGoal={updateGoal}
                onDelete={deleteGoal}
              />
            ))}
          </div>
        )}
      </section>
    </motion.div>
  );
}

function GoalCompactCard({ 
  goal, 
  currency,
  onUpdateAmount,
  onUpdateGoal,
  onDelete 
}: { 
  goal: SavingsGoal; 
  currency: string;
  onUpdateAmount: (id: string, amt: number) => void;
  onUpdateGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  onDelete: (id: string) => void;
}) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [editName, setEditName] = useState(goal.name);
  const [editTarget, setEditTarget] = useState(goal.targetAmount.toString());
  const [editDate, setEditDate] = useState(goal.targetDate ? format(new Date(goal.targetDate), 'yyyy-MM-dd') : '');
  const [editCategory, setEditCategory] = useState(goal.category);
  const [isOpen, setIsOpen] = useState(false);

  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const Icon = CATEGORY_ICONS[goal.category] || Target;

  const handleSave = () => {
    onUpdateGoal(goal.id, {
      name: editName,
      targetAmount: parseFloat(editTarget) || goal.targetAmount,
      targetDate: editDate ? new Date(editDate).getTime() : undefined,
      category: editCategory
    });
    setIsOpen(false);
    toast({ title: "Projet mis à jour 🚀" });
  };

  const handleDelete = () => {
    onDelete(goal.id);
    setIsOpen(false);
    toast({ variant: "destructive", title: "Projet supprimé" });
  };

  return (
    <motion.div
      layout
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className="ios-glass rounded-[28px] p-5 border-white/60 shadow-sm relative overflow-hidden group transition-all duration-300 active:bg-orange-500/[0.03]"
    >
      <div className="flex justify-between items-center mb-4">
        <div 
          className="flex gap-4 items-center cursor-pointer flex-1"
          onClick={() => router.push(`/goal/${goal.id}`)}
        >
          <div className="h-11 w-11 rounded-[18px] bg-orange-500/5 flex items-center justify-center border border-orange-500/10 group-hover:bg-orange-500 group-hover:text-white transition-all duration-500 shadow-sm">
            <Icon className="h-5 w-5 transition-transform duration-500 group-hover:scale-110" />
          </div>
          <div className="overflow-hidden space-y-0.5">
            <h4 className="font-[1000] text-base tracking-tight leading-none text-neutral-900 truncate">
              {goal.name}
            </h4>
            <div className="flex items-center gap-2">
              <span className="text-[8px] font-black uppercase tracking-[0.2em] text-orange-500/60">
                {goal.category}
              </span>
              {goal.targetDate && (
                <div className="flex items-center gap-1 text-[8px] font-black uppercase text-neutral-400">
                  <span className="h-1 w-1 rounded-full bg-neutral-200" />
                  <span>{format(new Date(goal.targetDate), 'd MMM yy', { locale: fr })}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="text-right pl-4">
          <p className="text-lg font-[1000] tracking-tighter leading-none text-neutral-900">
            {goal.currentAmount.toLocaleString()}
            <span className="text-[10px] font-medium opacity-20 ml-1">{currency}</span>
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div 
          className="relative h-1.5 w-full bg-neutral-100/50 rounded-full overflow-hidden cursor-pointer"
          onClick={() => router.push(`/goal/${goal.id}`)}
        >
           <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            className="h-full bg-orange-500 rounded-full"
           />
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-2">
            {[1000, 5000].map(amt => (
              <button 
                key={amt}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateAmount(goal.id, amt);
                  toast({ title: `+${amt.toLocaleString()} ${currency}` });
                }}
                className="h-7 px-3 rounded-xl bg-orange-500 text-white text-[9px] font-black shadow-lg shadow-orange-500/20 active:scale-90 transition-transform"
              >
                +{amt >= 1000 ? `${amt/1000}k` : amt}
              </button>
            ))}
          </div>
          
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-8 w-8 rounded-[12px] ios-glass border-neutral-100 active:scale-90 transition-transform">
                <ChevronRight className="h-4 w-4 text-neutral-400" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[40px] p-8 max-w-[95vw] border-none shadow-3xl bg-white/95 backdrop-blur-2xl [&>button]:hidden flex flex-col max-h-[90vh] overflow-y-auto hide-scrollbar">
              <DialogHeader className="mb-6">
                 <div className="flex justify-between items-center w-full">
                   <DialogTitle className="text-2xl font-[1000] tracking-tighter">Modifier Projet</DialogTitle>
                   <DialogClose asChild>
                     <Button variant="ghost" size="icon" className="rounded-full bg-neutral-100 h-8 w-8">
                       <X className="h-4 w-4 text-neutral-500" />
                     </Button>
                   </DialogClose>
                 </div>
              </DialogHeader>

              <div className="space-y-6 flex-1">
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 px-1">Nom du projet</p>
                    <Input 
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      className="rounded-[20px] h-13 border-neutral-100 bg-neutral-50/50 shadow-none font-bold text-sm"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 px-1">Objectif ({currency})</p>
                    <Input 
                      type="number"
                      value={editTarget}
                      onChange={e => setEditTarget(e.target.value)}
                      className="rounded-[20px] h-13 border-neutral-100 bg-neutral-50/50 shadow-none font-[1000] text-xl tracking-tighter"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 px-1">Date d'échéance</p>
                    <Input 
                      type="date"
                      value={editDate}
                      onChange={e => setEditDate(e.target.value)}
                      className="rounded-[20px] h-13 border-neutral-100 bg-neutral-50/50 shadow-none font-bold text-sm"
                    />
                  </div>

                  <div className="space-y-3">
                    <p className="text-[10px] font-black uppercase tracking-widest text-neutral-400 px-1">Catégorie</p>
                    <div className="grid grid-cols-5 gap-2 px-1">
                      {CATEGORIES.map((cat) => {
                        const CatIcon = cat.icon;
                        const isActive = editCategory === cat.id;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setEditCategory(cat.id)}
                            className="flex flex-col items-center gap-2 outline-none"
                          >
                            <motion.div
                              animate={{ 
                                scale: isActive ? 1.1 : 1,
                                backgroundColor: isActive ? 'rgb(255, 149, 0)' : 'rgb(248, 248, 248)' 
                              }}
                              className={cn(
                                "h-11 w-11 rounded-full flex items-center justify-center transition-shadow",
                                isActive && "shadow-lg shadow-orange-500/20"
                              )}
                            >
                              <CatIcon className={cn(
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
                
                <div className="pt-4 space-y-3">
                  <Button 
                    className="w-full rounded-[22px] font-black h-14 shadow-xl shadow-orange-500/20 text-md orange-gradient"
                    onClick={handleSave}
                  >
                    Enregistrer
                  </Button>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      variant="ghost"
                      className="rounded-[22px] font-black h-12 text-rose-500 hover:bg-rose-50/50 text-[10px] uppercase tracking-widest"
                      onClick={handleDelete}
                    >
                      <Trash2 className="mr-2 h-4 w-4" /> Supprimer
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="rounded-[22px] font-black h-12 text-orange-500 hover:bg-orange-50/50 text-[10px] uppercase tracking-widest"
                      onClick={() => router.push(`/goal/${goal.id}`)}
                    >
                      Voir Détails
                    </Button>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </motion.div>
  );
}
