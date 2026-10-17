'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Home, 
  History, 
  LayoutGrid, 
  Settings, 
  Plus 
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

interface NavigationDockProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  onAddGoal: (name: string, target: number, category: string) => void;
}

export function NavigationDock({ activeTab, onTabChange, onAddGoal }: NavigationDockProps) {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newGoal, setNewGoal] = useState({ name: '', target: '', category: 'Personnel' });
  const { toast } = useToast();

  const handleAddGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGoal.name || !newGoal.target) return;
    
    onAddGoal(newGoal.name, parseFloat(newGoal.target), newGoal.category);
    
    toast({
      title: "C'est parti ! 🇨🇮",
      description: `Projet "${newGoal.name}" créé.`,
    });

    setNewGoal({ name: '', target: '', category: 'Personnel' });
    setIsAddDialogOpen(false);
  };

  return (
    <nav className={cn(
      "fixed z-50 ios-glass-strong rounded-[32px] border-white/50 shadow-2xl transition-all duration-500 ease-in-out flex items-center",
      // Portrait: Barre horizontale en bas
      "portrait:bottom-6 portrait:left-5 portrait:right-5 portrait:h-16 portrait:px-6 portrait:flex-row portrait:justify-between",
      // Paysage: Barre verticale à droite
      "landscape:right-6 landscape:top-10 landscape:bottom-10 landscape:w-16 landscape:py-8 landscape:flex-col landscape:justify-center landscape:gap-10"
    )}>
      
      {/* Groupe d'icônes 1 */}
      <div className="flex portrait:flex-row landscape:flex-col items-center gap-4 portrait:gap-8">
        <NavIcon active={activeTab === 'home'} icon={Home} onClick={() => onTabChange('home')} />
        <NavIcon active={activeTab === 'history'} icon={History} onClick={() => onTabChange('history')} />
      </div>
      
      {/* Bouton Plus Central */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogTrigger asChild>
          <motion.button 
            whileTap={{ scale: 0.9 }}
            className="h-12 w-12 rounded-2xl orange-gradient flex items-center justify-center shadow-lg border-2 border-white portrait:-mt-2 landscape:-mx-2"
          >
            <Plus className="h-6 w-6 stroke-[3]" />
          </motion.button>
        </DialogTrigger>
        <DialogContent className="rounded-[40px] border-none p-8 max-w-[90vw] mx-auto">
          <DialogHeader>
            <DialogTitle className="text-2xl font-[1000] tracking-tighter">Nouveau Rêve</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddGoal} className="space-y-6 pt-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-orange-500 ml-2">Nom du projet</Label>
              <Input 
                placeholder="Maison, Business..."
                value={newGoal.name}
                onChange={e => setNewGoal({...newGoal, name: e.target.value})}
                required
                className="rounded-2xl h-14 bg-neutral-50/50"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase tracking-widest text-orange-500 ml-2">Cible (FCFA)</Label>
              <Input 
                type="number"
                placeholder="Montant total"
                value={newGoal.target}
                onChange={e => setNewGoal({...newGoal, target: e.target.value})}
                required
                className="rounded-2xl h-14 bg-neutral-50/50"
              />
            </div>
            <Button type="submit" className="w-full h-14 rounded-2xl text-md font-black shadow-lg">
              C'est parti ! 🇨🇮
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      {/* Groupe d'icônes 2 */}
      <div className="flex portrait:flex-row landscape:flex-col items-center gap-4 portrait:gap-8">
        <NavIcon active={activeTab === 'stats'} icon={LayoutGrid} onClick={() => onTabChange('stats')} />
        <NavIcon active={activeTab === 'settings'} icon={Settings} onClick={() => onTabChange('settings')} />
      </div>
    </nav>
  );
}

function NavIcon({ icon: Icon, active, onClick }: { icon: any, active: boolean, onClick: () => void }) {
  return (
    <button onClick={onClick} className="relative p-2 transition-all active:scale-90 group">
      <Icon className={cn("h-5 w-5 transition-colors duration-300", active ? "text-orange-500 stroke-[2.5]" : "text-neutral-400 group-hover:text-neutral-600")} />
      {active && (
        <motion.div layoutId="nav-glow" className="absolute inset-0 bg-orange-500/10 blur-xl rounded-full -z-10" />
      )}
    </button>
  );
}
