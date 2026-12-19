'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronLeft,
  ArrowRight,
  Delete,
  Target,
  ChevronDown
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSavingsGoals, generateTransactionId } from '@/lib/savings-store';
import { Button } from '@/components/ui/button';
import { TransactionSuccess } from '@/components/TransactionSuccess';

export default function DepositPage() {
  const router = useRouter();
  const [selectedGoalId, setSelectedGoalId] = useState<string | null>(null);
  const [displayValue, setDisplayValue] = useState('0');
  const [isSuccess, setIsSuccess] = useState(false);
  const [txId, setTxId] = useState('');
  
  const { goals, updateAmount, currency, isLoaded } = useSavingsGoals();

  if (!isLoaded) return null;

  const handleKeyPress = (val: string) => {
    if (val === 'DEL') {
      setDisplayValue(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    } else {
      setDisplayValue(prev => {
        if (prev === '0') return val;
        if (prev.length >= 9) return prev; 
        return prev + val;
      });
    }
  };

  const selectedGoal = goals.find(g => g.id === selectedGoalId);
  const currentVal = parseFloat(displayValue);
  const remainingLimit = selectedGoal ? Math.max(0, selectedGoal.targetAmount - selectedGoal.currentAmount) : 0;
  const isInvalid = currentVal > remainingLimit && remainingLimit > 0;

  const handleConfirm = async () => {
    if (!selectedGoalId || displayValue === '0' || isInvalid) return;
    
    const newTxId = generateTransactionId();
    setTxId(newTxId);
    
    await updateAmount(selectedGoalId, currentVal, newTxId);
    setIsSuccess(true);
  };

  return (
    <div className="min-h-screen w-full bg-white flex flex-col antialiased overflow-hidden">
      <TransactionSuccess 
        show={isSuccess}
        type="deposit"
        amount={currentVal}
        currency={currency}
        goalName={selectedGoal?.name || ''}
        transactionId={txId}
      />

      {/* HEADER TRANSLUCIDE */}
      <header className="fixed top-0 inset-x-0 z-30 glass-header pt-safe">
        <div className="flex items-center justify-between h-14 px-4">
          <button 
            onClick={() => router.back()} 
            className="p-2 -ml-2 text-primary active:opacity-40 transition-opacity flex items-center gap-1"
          >
            <ChevronLeft size={22} strokeWidth={2.5} />
            <span className="text-[17px]">Annuler</span>
          </button>
          
          <h1 className="text-[17px] font-semibold tracking-tight">Verser</h1>
          
          <div className="w-[70px]" /> {/* Spacer pour l'équilibre */}
        </div>
      </header>

      <main className="flex-1 flex flex-col pt-24 pb-safe px-6">
        {/* SÉLECTEUR DE PROJET */}
        <section className="flex flex-col items-center gap-6 mb-12">
          <div className="relative group">
            <div className={cn(
              "flex items-center gap-2 px-5 py-2.5 rounded-full transition-all duration-300",
              selectedGoal ? "bg-primary/10 text-primary shadow-sm" : "bg-neutral-100 text-neutral-400"
            )}>
              <Target size={16} strokeWidth={2.5} />
              <span className="text-[15px] font-semibold">
                {selectedGoal ? selectedGoal.name : "Choisir un projet"}
              </span>
              <ChevronDown size={14} strokeWidth={3} className="opacity-40" />
            </div>
            
            <select 
              value={selectedGoalId || ''}
              onChange={(e) => setSelectedGoalId(e.target.value)}
              className="absolute inset-0 opacity-0 w-full h-full cursor-pointer appearance-none"
              aria-label="Sélectionner un projet"
            >
              <option value="" disabled>Choisir un projet</option>
              {goals.map((goal) => (
                <option key={goal.id} value={goal.id}>
                  {goal.name}
                </option>
              ))}
            </select>
          </div>

          {/* AFFICHAGE DU MONTANT */}
          <div className="text-center">
            <div className="flex flex-col items-center justify-center">
              <span className={cn(
                "text-7xl font-extralight tracking-tighter tabular-nums transition-colors duration-300",
                isInvalid ? "text-ios-red" : "text-neutral-900"
              )}>
                {displayValue}
              </span>
              <div className="mt-2">
                <span className="text-[13px] font-bold text-neutral-300 uppercase tracking-[0.2em]">{currency}</span>
              </div>
            </div>

            {/* LIMITE & INFO */}
            <div className="h-6 mt-4">
              <AnimatePresence mode="wait">
                {isInvalid ? (
                  <motion.p 
                    key="error"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-[12px] font-semibold text-ios-red"
                  >
                    Dépasse la cible ({Math.round(remainingLimit).toLocaleString()} {currency})
                  </motion.p>
                ) : selectedGoal && (
                  <motion.p 
                    key="info"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    className="text-[12px] font-medium text-neutral-400"
                  >
                    Cible : {Math.round(selectedGoal.targetAmount).toLocaleString()} {currency}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* PAVÉ NUMÉRIQUE iOS STYLE */}
        <section className="mt-auto grid grid-cols-3 gap-y-4 gap-x-8 items-center justify-items-center w-full max-w-[320px] mx-auto pb-12">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <KeyButton key={num} label={num.toString()} onClick={() => handleKeyPress(num.toString())} />
          ))}
          <div className="w-16 h-16" />
          <KeyButton label="0" onClick={() => handleKeyPress('0')} />
          <button 
            onClick={() => handleKeyPress('DEL')} 
            className="w-16 h-16 flex items-center justify-center text-neutral-300 active:text-primary transition-colors active:scale-90"
          >
            <Delete size={28} strokeWidth={1.5} />
          </button>
        </section>

        {/* BOUTON CONFIRMATION */}
        <div className="pb-8">
          <Button 
            onClick={handleConfirm}
            disabled={!selectedGoalId || displayValue === '0' || isInvalid}
            className="w-full h-14 rounded-[18px] bg-primary text-white text-[17px] font-semibold shadow-xl shadow-primary/20 flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
          >
            Continuer
            <ArrowRight size={18} strokeWidth={2.5} />
          </Button>
        </div>
      </main>
    </div>
  );
}

function KeyButton({ label, onClick }: { label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick} 
      className="w-16 h-16 rounded-full flex items-center justify-center text-[28px] font-medium text-neutral-900 active:bg-neutral-100 transition-colors duration-100 select-none touch-manipulation active:scale-90"
    >
      {label}
    </button>
  );
}
