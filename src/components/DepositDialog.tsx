'use client';

import React, { useState } from 'react';
import { 
  ArrowUpRight, 
  X, 
  ChevronRight,
  Target,
  Check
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

export function DepositDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'select' | 'amount'>('select');
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [amount, setAmount] = useState('');
  
  const { goals, updateAmount, currency, isLoaded } = useSavingsGoals();
  const { toast } = useToast();

  const handleSelectGoal = (id: string) => {
    setSelectedGoalId(id);
    setStep('amount');
  };

  const handleDeposit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId || !amount) return;

    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) {
      toast({ variant: 'destructive', title: "Montant invalide" });
      return;
    }

    updateAmount(selectedGoalId, val);
    toast({ title: "Dépôt effectué 💰" });
    
    // Reset and close
    setAmount('');
    setSelectedGoalId(null);
    setStep('select');
    setIsOpen(false);
  };

  const selectedGoal = goals.find(g => g.id === selectedGoalId);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <button className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform">
          <div className="h-10 w-10 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10">
            <ArrowUpRight size={18} />
          </div>
          <span className="text-white text-[9px] font-black uppercase tracking-widest">Verser</span>
        </button>
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-primary max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden z-[200]">
        <div className="flex-1 flex flex-col pt-[calc(env(safe-area-inset-top)+1rem)] px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          
          <header className="flex justify-between items-center mb-8">
            <div className="space-y-0.5">
              <h2 className="text-2xl font-[1000] tracking-tighter text-white">
                {step === 'select' ? 'Choisir un Coffre' : 'Montant du Dépôt'}
              </h2>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40">
                {step === 'select' ? 'Destination des fonds' : `Vers : ${selectedGoal?.name}`}
              </p>
            </div>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 bg-white/10 active:scale-90 hover:bg-white/20 transition-colors">
                <X size={16} className="text-white" />
              </Button>
            </DialogClose>
          </header>

          <div className="flex-1 overflow-y-auto hide-scrollbar">
            {step === 'select' ? (
              <div className="space-y-3">
                {goals.length === 0 ? (
                  <div className="py-20 text-center flex flex-col items-center gap-4">
                    <div className="h-16 w-16 rounded-full bg-white/5 flex items-center justify-center text-white/20">
                      <Target size={32} />
                    </div>
                    <p className="text-sm font-bold text-white/40">Aucun projet actif</p>
                    <Button variant="outline" className="rounded-2xl border-white/10 bg-white/5 text-white" onClick={() => setIsOpen(false)}>
                      Créer un projet d'abord
                    </Button>
                  </div>
                ) : (
                  goals.map((goal) => (
                    <button
                      key={goal.id}
                      onClick={() => handleSelectGoal(goal.id)}
                      className="w-full flex items-center justify-between p-5 rounded-[28px] bg-white/10 border border-white/10 active:scale-[0.98] active:bg-white/20 transition-all group"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-12 w-12 rounded-2xl bg-white/10 flex items-center justify-center text-white shadow-sm">
                          <Target size={22} />
                        </div>
                        <div className="text-left">
                          <p className="text-[13px] font-black tracking-tight text-white">{goal.name}</p>
                          <p className="text-[9px] font-bold text-white/40 uppercase tracking-widest">
                            {Math.round((goal.currentAmount / goal.targetAmount) * 100)}% complété
                          </p>
                        </div>
                      </div>
                      <ChevronRight size={18} className="text-white/20 group-active:text-white transition-colors" />
                    </button>
                  ))
                )}
              </div>
            ) : (
              <form onSubmit={handleDeposit} className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-white text-[10px] font-black uppercase tracking-widest">
                    <Target size={12} /> {selectedGoal?.name}
                  </div>
                  
                  <div className="relative">
                    <Input 
                      type="number"
                      placeholder="0"
                      value={amount}
                      onChange={e => setAmount(e.target.value)}
                      autoFocus
                      required
                      className="h-24 text-6xl font-[1000] tracking-tighter bg-transparent border-none text-white text-center focus-visible:ring-0 placeholder:text-white/20 tabular-nums p-0"
                    />
                    <div className="text-sm font-black text-white/30 uppercase tracking-widest mt-2">{currency}</div>
                  </div>
                </div>

                <div className="space-y-4 pt-12">
                  <Button 
                    type="submit" 
                    className="w-full h-16 rounded-[28px] bg-white text-primary text-[12px] font-[1000] uppercase tracking-[0.2em] shadow-2xl shadow-black/20 active:scale-95 transition-transform"
                  >
                    Confirmer le versement <Check className="ml-2 h-5 w-5" />
                  </Button>
                  <button 
                    type="button"
                    onClick={() => setStep('select')}
                    className="w-full text-[10px] font-black text-white/40 uppercase tracking-widest py-2 hover:text-white transition-colors"
                  >
                    Changer de coffre
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}