'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Target,
  Check,
  ChevronRight,
  ArrowUpRight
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
      // Wait for exit animation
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
        {/* Animated Background Elements */}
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

        <div className="relative z-10 flex flex-1 flex-col pt-[calc(env(safe-area-inset-top)+1rem)] pb-[calc(env(safe-area-inset-bottom)+1rem)]">
          
          {/* Header Dynamic Content */}
          <header className="flex flex-col items-center text-center px-6 mb-2">
            {step === 'select' ? (
              <h2 className="text-[10px] font-semibold text-white/50 uppercase tracking-[0.25em]">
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
                className="flex-1 flex flex-col px-6 mt-4"
              >
                <div className="flex-1 overflow-y-auto hide-scrollbar space-y-3 pb-8">
                  {goals.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                      <div className="h-20 w-20 rounded-[32px] bg-white/10 border border-white/10 flex items-center justify-center text-white/40">
                        <Target size={40} />
                      </div>
                      <p className="text-white/60 font-bold uppercase tracking-widest text-xs">Aucun projet actif</p>
                      <Button variant="outline" className="rounded-2xl border-white/20 bg-white/10 text-white" onClick={() => setIsOpen(false)}>
                        Commencer un projet
                      </Button>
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
                              {Math.round((goal.currentAmount / goal.targetAmount) * 100)}% de l'objectif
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
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="flex-1 flex flex-col justify-center items-center"
              >
                <div className="px-6 text-center space-y-8 w-full flex flex-col items-center">
                  <div className="flex items-baseline justify-center gap-2 relative w-full">
                    <input
                      type="number"
                      value={displayValue === '0' ? '' : displayValue}
                      onChange={(e) => setDisplayValue(e.target.value || '0')}
                      placeholder="0"
                      autoFocus
                      className="bg-transparent border-none text-7xl font-[1000] tracking-tighter text-white tabular-nums leading-none drop-shadow-2xl text-center focus:ring-0 outline-none w-full max-w-[280px] placeholder:text-white/10"
                    />
                    <span className="text-xl font-black text-accent uppercase tracking-widest">{currency}</span>
                  </div>

                  <button 
                    onClick={() => setStep('select')}
                    className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em] py-2 hover:text-white transition-colors"
                  >
                    Changer de destination
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Controls Section with FAB Transformation */}
          <div className="mt-auto py-8 flex flex-col items-center gap-6 shrink-0 relative">
            <AnimatePresence mode="wait">
              {step === 'select' ? (
                <motion.div 
                  key="close-btn" 
                  initial={{ scale: 0, opacity: 0 }} 
                  animate={{ scale: 1, opacity: 1 }} 
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", damping: 20 }}
                >
                  <DialogClose asChild>
                    <button className="h-12 w-12 rounded-full bg-white/10 flex items-center justify-center text-white active:scale-90 transition-all border border-white/10 shadow-xl backdrop-blur-xl">
                      <X size={22} strokeWidth={2.5} />
                    </button>
                  </DialogClose>
                </motion.div>
              ) : (
                <motion.button
                  key="confirm-fab"
                  initial={{ scale: 0, y: 50 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0, y: 50 }}
                  transition={{ type: "spring", stiffness: 260, damping: 20 }}
                  onClick={handleConfirm}
                  className="h-20 w-20 rounded-full bg-accent text-neutral-900 flex items-center justify-center shadow-[0_20px_50px_rgba(255,238,0,0.3)] active:scale-90 transition-all"
                >
                  <Check size={32} strokeWidth={3} />
                </motion.button>
              )}
            </AnimatePresence>

            {/* Subtle Step Indicator */}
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
        </div>
      </DialogContent>
    </Dialog>
  );
}
