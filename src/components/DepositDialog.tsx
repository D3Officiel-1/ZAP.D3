'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Target,
  Check,
  ChevronRight,
  ArrowUpRight,
  Delete
} from 'lucide-react';
import { 
  Dialog, 
  DialogContent, 
  DialogTrigger,
  DialogClose
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useSavingsGoals } from '@/lib/savings-store';

export function DepositDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState<'select' | 'amount'>('select');
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  
  const { goals, updateAmount, currency } = useSavingsGoals();
  const { toast } = useToast();

  const handleSelectGoal = (id: string) => {
    setSelectedGoalId(id);
    setStep('amount');
  };

  const handleKeyPress = (val: string) => {
    if (val === 'DEL') {
      setDisplayValue(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    } else {
      setDisplayValue(prev => {
        if (prev === '0') return val;
        if (prev.length >= 9) return prev; // Sécurité longueur
        return prev + val;
      });
    }
  };

  const handleConfirm = () => {
    if (!selectedGoalId || displayValue === '0') return;

    const val = parseFloat(displayValue);
    if (isNaN(val) || val <= 0) {
      toast({ variant: 'destructive', title: "Montant invalide" });
      return;
    }

    updateAmount(selectedGoalId, val);
    toast({ title: "Versement effectué ! 🚀" });
    
    // Reset and close
    setTimeout(() => {
      setIsOpen(false);
      // Attendre la fin de l'animation de sortie
      setTimeout(() => {
        setDisplayValue('0');
        setSelectedGoalId(null);
        setStep('select');
      }, 300);
    }, 100);
  };

  const selectedGoal = goals.find(g => g.id === selectedGoalId);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen} modal={true}>
      <DialogTrigger asChild>
        <button className="flex-1 flex flex-col items-center gap-1.5 py-2 active:scale-90 transition-transform">
          <div className="h-10 w-10 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10 shadow-lg">
            <ArrowUpRight size={18} />
          </div>
          <span className="text-white text-[9px] font-black uppercase tracking-widest">Verser</span>
        </button>
      </DialogTrigger>
      
      <DialogContent className="p-0 border-none bg-primary max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden z-[900]">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              x: [0, 50, 0],
              y: [0, 30, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute -top-[10%] -right-[10%] w-[400px] h-[400px] bg-white/10 rounded-full blur-[100px]" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.3, 1],
              x: [0, -40, 0],
              y: [0, -60, 0]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute -bottom-[20%] -left-[10%] w-[500px] h-[500px] bg-white/5 rounded-full blur-[120px]" 
          />
        </div>

        <div className="relative z-10 flex flex-1 flex-col h-full pt-[calc(env(safe-area-inset-top)+1rem)]">
          <header className="flex flex-col items-center text-center px-6 mb-2">
            {step === 'select' ? (
              <h2 className="text-[14px] font-bold text-white uppercase tracking-widest">
                Destination
              </h2>
            ) : (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/10 backdrop-blur-md"
              >
                <Target size={12} className="text-accent" />
                <span className="text-[10px] font-bold text-white uppercase tracking-widest">
                  {selectedGoal?.name}
                </span>
              </motion.div>
            )}
          </header>

          <AnimatePresence mode="wait">
            {step === 'select' ? (
              <motion.div 
                key="select-step"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="flex-1 flex flex-col px-6 mt-4 pb-[calc(env(safe-area-inset-bottom)+5rem)]"
              >
                <div className="flex-1 overflow-y-auto hide-scrollbar space-y-3">
                  {goals.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                      <div className="h-20 w-20 rounded-[32px] bg-white/10 border border-white/10 flex items-center justify-center text-white/40">
                        <Target size={40} />
                      </div>
                      <p className="text-white/60 font-bold uppercase tracking-widest text-xs">Aucun projet actif</p>
                    </div>
                  ) : (
                    goals.map((goal) => (
                      <button
                        key={goal.id}
                        onClick={() => handleSelectGoal(goal.id)}
                        className="w-full flex items-center justify-between p-5 rounded-[28px] bg-white/10 border border-white/10 active:scale-[0.98] active:bg-white/20 transition-all group relative overflow-hidden"
                      >
                        <div className="flex items-center gap-4 relative z-10">
                          <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center text-white shadow-sm border border-white/20">
                            <Target size={22} />
                          </div>
                          <div className="text-left">
                            <p className="text-[14px] font-black tracking-tight text-white">{goal.name}</p>
                            <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest">
                              {Math.round((goal.currentAmount / goal.targetAmount) * 100)}% atteint
                            </p>
                          </div>
                        </div>
                        <div className="h-8 w-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 group-active:text-white transition-colors">
                          <ChevronRight size={18} />
                        </div>
                        <div className="absolute bottom-0 left-0 h-1 bg-white/10 w-full">
                           <div 
                             className="h-full bg-accent" 
                             style={{ width: `${Math.min(100, (goal.currentAmount / goal.targetAmount) * 100)}%` }} 
                           />
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="amount-step"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="flex-1 flex flex-col w-full"
              >
                {/* Zone Haute: Affichage Montant */}
                <div className="h-[35%] flex flex-col justify-center items-center px-6">
                  <div className="flex items-baseline justify-center gap-2 drop-shadow-2xl">
                    <span className="text-7xl font-[1000] tracking-tighter text-white tabular-nums">
                      {displayValue}
                    </span>
                    <span className="text-xl font-black text-accent uppercase tracking-widest">{currency}</span>
                  </div>
                  
                  <button 
                    onClick={() => setStep('select')}
                    className="mt-4 text-[9px] font-black text-white/30 uppercase tracking-[0.3em] py-2 active:text-white transition-colors"
                  >
                    Changer de coffre
                  </button>
                </div>

                {/* Zone Basse: Couche Blanche avec Clavier */}
                <motion.div 
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ type: "spring", damping: 25, stiffness: 200 }}
                  className="flex-1 w-full bg-white rounded-t-[48px] shadow-[0_-20px_60px_rgba(0,0,0,0.1)] p-8 flex flex-col items-center"
                >
                  <div className="w-full max-w-[280px] grid grid-cols-3 gap-y-4 gap-x-6 justify-items-center">
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                      <button
                        key={num}
                        onClick={() => handleKeyPress(num.toString())}
                        className="h-16 w-16 rounded-full flex items-center justify-center text-2xl font-bold text-neutral-900 active:bg-neutral-100 transition-colors"
                      >
                        {num}
                      </button>
                    ))}
                    <div className="h-16 w-16" /> {/* Spacer */}
                    <button
                      onClick={() => handleKeyPress('0')}
                      className="h-16 w-16 rounded-full flex items-center justify-center text-2xl font-bold text-neutral-900 active:bg-neutral-100 transition-colors"
                    >
                      0
                    </button>
                    <button
                      onClick={() => handleKeyPress('DEL')}
                      className="h-16 w-16 rounded-full flex items-center justify-center text-neutral-400 active:bg-rose-50 active:text-rose-500 transition-colors"
                    >
                      <Delete size={24} />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-col items-center gap-6">
                    <button
                      onClick={handleConfirm}
                      disabled={displayValue === '0'}
                      className="h-20 w-20 rounded-full bg-accent text-neutral-900 flex items-center justify-center shadow-[0_20px_50px_rgba(255,238,0,0.4)] active:scale-90 transition-all disabled:opacity-30 disabled:grayscale"
                    >
                      <Check size={32} strokeWidth={3} />
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Navigation Basse Intégrée */}
          {step === 'select' && (
            <div className="absolute bottom-0 left-0 right-0 py-10 flex flex-col items-center gap-6">
              <DialogClose asChild>
                <button className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center text-white active:scale-90 transition-all border border-white/10 shadow-xl backdrop-blur-xl">
                  <X size={22} strokeWidth={2.5} />
                </button>
              </DialogClose>

              <div className="flex items-center gap-2">
                <div className={cn(
                  "h-1 rounded-full transition-all duration-300",
                  step === 'select' ? "w-6 bg-accent" : "w-1.5 bg-white/20"
                )} />
                <div className={cn(
                  "h-1 rounded-full transition-all duration-300",
                  step === 'amount' ? "w-6 bg-accent" : "w-1.5 bg-white/20"
                )} />
              </div>
            </div>
          )}

          {step === 'amount' && (
            <div className="absolute bottom-6 flex items-center justify-center w-full pointer-events-none">
               <div className="flex items-center gap-2">
                <div className="h-1 w-1.5 rounded-full bg-neutral-100" />
                <div className="h-1 w-6 rounded-full bg-primary" />
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}