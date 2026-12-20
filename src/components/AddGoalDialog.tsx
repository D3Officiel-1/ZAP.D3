'use client';

import React, { useState } from 'react';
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
  Shield,
  Star,
  Image as ImageIcon,
  Car,
  Lock,
  Target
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
import { PlaceHolderImages } from '@/lib/placeholder-images';

interface AddGoalDialogProps {
  onAddGoal: (data: any) => void;
  variant?: 'default' | 'minimal';
}

const CATEGORIES = [
  { id: 'Principal', icon: Target, color: '#007AFF' },
  { id: 'Urgence', icon: Shield, color: '#FF3B30' },
  { id: 'Immo', icon: Home, color: '#34C759' },
  { id: 'Voyage', icon: Plane, color: '#5856D6' },
  { id: 'Auto', icon: Car, color: '#FF9500' },
  { id: 'Pro', icon: Briefcase, color: '#5AC8FA' },
  { id: 'Perso', icon: Heart, color: '#FF2D55' },
  { id: 'Autre', icon: Sparkles, color: '#AF52DE' },
];

const COLORS = ['#007AFF', '#FF3B30', '#34C759', '#FF9500', '#5856D6', '#5AC8FA', '#AF52DE', '#1C1C1E'];

export function AddGoalDialog({ onAddGoal, variant = 'default' }: AddGoalDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [category, setCategory] = useState('Principal');
  const [date, setDate] = useState<string>('');
  const [unlockDate, setUnlockDate] = useState<string>('');
  const [color, setColor] = useState(COLORS[0]);
  const [image, setImage] = useState('');
  const [isPriority, setIsPriority] = useState(false);
  const [isPrivate, setIsPrivate] = useState(false);
  const [isMain, setIsMain] = useState(false);
  const [minDeposit, setMinDeposit] = useState('');

  const { toast } = useToast();
  const { currency } = useSavingsGoals();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = parseFloat(target);
    if (!name.trim() || isNaN(parsedTarget) || parsedTarget <= 0) return;
    
    onAddGoal({
      name: name.trim(),
      targetAmount: parsedTarget,
      category,
      targetDate: date ? new Date(date).getTime() : undefined,
      unlockDate: unlockDate ? new Date(unlockDate).getTime() : undefined,
      color,
      image,
      isPriority,
      isPrivate,
      isMain,
      minDeposit: parseFloat(minDeposit) || 0
    });

    toast({ title: "Coffre initialisé 🚀" });
    setName(''); setTarget(''); setCategory('Principal'); setDate(''); setUnlockDate(''); setImage(''); setIsPriority(false); setIsPrivate(false); setIsMain(false); setMinDeposit('');
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {variant === 'minimal' ? (
          <button className="h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center active:scale-90 transition-all border-[8px] border-[#F2F2F7] shadow-none">
            <Plus size={28} strokeWidth={3} />
          </button>
        ) : (
          <Button className="h-9 w-9 rounded-xl bg-primary text-white flex items-center justify-center p-0 shadow-lg shadow-primary/20 active:scale-95 transition-all">
            <Plus size={18} />
          </Button>
        )}
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-white max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col pt-[calc(env(safe-area-inset-top)+1rem)] px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)] overflow-hidden">
          <div className="flex justify-between items-center mb-6">
            <div className="space-y-0.5">
              <h2 className="text-2xl font-[1000] tracking-tighter text-neutral-900">Initialisation</h2>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300">Nouveau Coffre d'épargne</p>
            </div>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 bg-neutral-50 active:scale-90">
                <X size={16} className="text-neutral-400" />
              </Button>
            </DialogClose>
          </div>

          <div className="space-y-7 flex-1 overflow-y-auto hide-scrollbar pb-10">
            {/* Nom & Cible */}
            <div className="space-y-4">
               <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Désignation</label>
                  <Input 
                    placeholder="Ex: Réserve de sécurité"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="h-14 text-lg font-bold bg-neutral-50 border-none rounded-[20px] px-5"
                  />
               </div>
               <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Objectif ({currency})</label>
                    <Input 
                      type="text"
                      inputMode="numeric"
                      value={target}
                      onChange={e => setTarget(e.target.value.replace(/\D/g, ''))}
                      required
                      className="h-14 text-xl font-bold bg-neutral-50 border-none rounded-[20px] px-5 tabular-nums"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Date cible</label>
                    <Input 
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="h-14 bg-neutral-50 border-none rounded-[20px] px-4 font-bold text-neutral-900"
                    />
                  </div>
               </div>
            </div>

            {/* Catégorie & Couleur */}
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Configuration Type</label>
              <div className="flex items-center gap-2.5 overflow-x-auto pb-2 -mx-1 px-1 hide-scrollbar">
                {CATEGORIES.map((cat) => {
                  const Icon = cat.icon;
                  const isActive = category === cat.id;
                  return (
                    <button 
                      key={cat.id} 
                      type="button" 
                      onClick={() => { setCategory(cat.id); setColor(cat.color); }} 
                      className={cn(
                        "flex flex-col items-center gap-1.5 shrink-0 p-3 rounded-[22px] transition-all min-w-[76px]",
                        isActive ? "bg-neutral-900 text-white shadow-xl" : "bg-neutral-50 text-neutral-400"
                      )}
                    >
                      <Icon size={22} />
                      <span className="text-[9px] font-black uppercase tracking-widest">{cat.id}</span>
                    </button>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 px-1">
                {COLORS.map(c => (
                  <button 
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={cn(
                      "h-8 w-8 rounded-full border-4 transition-all",
                      color === c ? "border-neutral-200 scale-110" : "border-transparent"
                    )}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {/* Verrouillage temporaire */}
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Déblocage sécurisé</label>
              <div className="bg-neutral-50 p-4 rounded-[24px] space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center">
                    <Lock size={18} />
                  </div>
                  <div className="flex-1">
                    <p className="text-[13px] font-bold">Verrouillage Elite</p>
                    <p className="text-[10px] text-neutral-400">Aucun retrait possible avant la date choisie.</p>
                  </div>
                </div>
                <Input 
                  type="date"
                  value={unlockDate}
                  onChange={e => setUnlockDate(e.target.value)}
                  className="h-12 bg-white border-none rounded-xl px-4 font-bold text-neutral-900"
                />
              </div>
            </div>

            {/* Image de couverture */}
            <div className="space-y-3">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Style Visuel</label>
              <div className="grid grid-cols-4 gap-2 px-1">
                {PlaceHolderImages.slice(0, 8).map(img => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setImage(img.imageUrl)}
                    className={cn(
                      "aspect-square rounded-xl overflow-hidden border-2 transition-all",
                      image === img.imageUrl ? "border-primary scale-95" : "border-transparent opacity-60"
                    )}
                  >
                    <img src={img.imageUrl} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Paramètres avancés */}
            <div className="space-y-4">
              <label className="text-[10px] font-black uppercase tracking-widest text-neutral-400 ml-1">Status du Coffre</label>
              <div className="bg-neutral-50 rounded-[28px] p-2 space-y-1">
                <button 
                  type="button"
                  onClick={() => setIsPriority(!isPriority)}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/50 rounded-2xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", isPriority ? "bg-amber-100 text-amber-600" : "bg-neutral-200 text-neutral-400")}>
                      <Star size={16} fill={isPriority ? "currentColor" : "none"} />
                    </div>
                    <span className="text-[14px] font-bold">Patrimoine prioritaire</span>
                  </div>
                  <div className={cn("h-6 w-11 rounded-full transition-colors relative", isPriority ? "bg-emerald-500" : "bg-neutral-300")}>
                    <div className={cn("absolute top-1 h-4 w-4 bg-white rounded-full transition-all", isPriority ? "left-6" : "left-1")} />
                  </div>
                </button>

                <button 
                  type="button"
                  onClick={() => setIsPrivate(!isPrivate)}
                  className="w-full flex items-center justify-between p-4 hover:bg-white/50 rounded-2xl transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className={cn("h-8 w-8 rounded-lg flex items-center justify-center", isPrivate ? "bg-indigo-100 text-indigo-600" : "bg-neutral-200 text-neutral-400")}>
                      <Shield size={16} />
                    </div>
                    <span className="text-[14px] font-bold">Mode Privé</span>
                  </div>
                  <div className={cn("h-6 w-11 rounded-full transition-colors relative", isPrivate ? "bg-emerald-500" : "bg-neutral-300")}>
                    <div className={cn("absolute top-1 h-4 w-4 bg-white rounded-full transition-all", isPrivate ? "left-6" : "left-1")} />
                  </div>
                </button>

                <div className="p-4 space-y-3">
                  <div className="flex items-center gap-3">
                     <div className="h-8 w-8 rounded-lg bg-neutral-200 text-neutral-400 flex items-center justify-center">
                        <Plus size={16} />
                     </div>
                     <span className="text-[14px] font-bold">Versement minimum ({currency})</span>
                  </div>
                  <Input 
                    type="text"
                    inputMode="numeric"
                    placeholder="0 (aucune restriction)"
                    value={minDeposit}
                    onChange={e => setMinDeposit(e.target.value.replace(/\D/g, ''))}
                    className="h-12 bg-white/80 border-none rounded-xl px-4 font-bold tabular-nums"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-auto">
            <Button 
              type="submit" 
              className="w-full h-16 rounded-[24px] text-[12px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 bg-primary text-white active:scale-95 transition-transform"
            >
              Déployer le coffre <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
