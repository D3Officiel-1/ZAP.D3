
'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Plus, 
  Calendar, 
  Target, 
  Trash2, 
  Clock, 
  ChevronRight, 
  X, 
  Check, 
  AlertCircle 
} from 'lucide-react';
import { useSavingsGoals, type AutoDeposit } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { 
  NavBar, 
  LargeTitle, 
  Group, 
  SettingsRow, 
  IOSSwitch, 
  useScrolled,
  IOS_FONT,
  SECONDARY,
  RED,
  GREEN
} from '@/components/ios-ui';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function AutoDepositsPage() {
  const router = useRouter();
  const scrolled = useScrolled();
  const { goals, autoDeposits, addAutoDeposit, toggleAutoDeposit, deleteAutoDeposit, currency, isLoaded } = useSavingsGoals();
  const [isAddOpen, setIsAddOpen] = useState(false);

  if (!isLoaded) return null;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-32 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: IOS_FONT }}>
      <NavBar 
        title="Automatisations" 
        backLabel="Profil" 
        onBack={() => router.back()} 
        scrolled={scrolled} 
      />

      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)]">
        <div className="flex items-baseline justify-between pt-1">
          <LargeTitle>Programmés</LargeTitle>
          <button 
            onClick={() => setIsAddOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-lg active:scale-90 transition-transform"
          >
            <Plus size={20} strokeWidth={2.5} />
          </button>
        </div>

        <div className="mt-8 space-y-8">
          {autoDeposits.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center px-8">
              <div className="h-16 w-16 rounded-3xl bg-white flex items-center justify-center text-neutral-300 shadow-apple mb-4">
                <Clock size={32} strokeWidth={1.5} />
              </div>
              <h3 className="text-[17px] font-bold">Aucun virement programmé</h3>
              <p className="text-[15px] mt-1" style={{ color: SECONDARY }}>
                Automatisez votre épargne pour atteindre vos objectifs sans y penser.
              </p>
              <Button 
                onClick={() => setIsAddOpen(true)}
                className="mt-6 rounded-full px-6 bg-primary text-white font-bold"
              >
                Créer mon premier programme
              </Button>
            </div>
          ) : (
            <Group title="Mes virements automatiques" footer="Les versements s'exécutent au démarrage de l'application si l'échéance est passée.">
              {autoDeposits.map((ad, idx) => (
                <AutoDepositRow 
                  key={ad.id} 
                  ad={ad} 
                  currency={currency} 
                  isLast={idx === autoDeposits.length - 1}
                  onToggle={toggleAutoDeposit}
                  onDelete={deleteAutoDeposit}
                />
              ))}
            </Group>
          )}
        </div>
      </main>

      <AddAutoDepositDialog 
        isOpen={isAddOpen} 
        onClose={() => setIsAddOpen(false)} 
        goals={goals}
        currency={currency}
        onAdd={addAutoDeposit}
      />
    </div>
  );
}

function AutoDepositRow({ ad, currency, isLast, onToggle, onDelete }: { 
  ad: AutoDeposit, 
  currency: string, 
  isLast: boolean,
  onToggle: (id: string, active: boolean) => void,
  onDelete: (id: string) => void
}) {
  const [showDelete, setShowDelete] = useState(false);

  const freqLabel = {
    daily: 'Chaque jour',
    weekly: 'Chaque semaine',
    monthly: 'Chaque mois'
  }[ad.frequency];

  return (
    <div className="relative overflow-hidden">
      <motion.div 
        animate={{ x: showDelete ? -70 : 0 }}
        className="relative flex items-center gap-3 px-4 py-3 bg-white"
      >
        <div className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-white",
          ad.isActive ? "bg-emerald-500" : "bg-neutral-200"
        )}>
          <Calendar size={18} strokeWidth={2.4} />
        </div>
        
        <div className="flex-1 min-w-0" onClick={() => setShowDelete(!showDelete)}>
          <div className="flex items-baseline gap-1.5">
            <span className="text-[17px] font-bold tabular-nums">
              {Math.round(ad.amount).toLocaleString('fr-FR')} {currency}
            </span>
            <span className="text-[12px] font-medium uppercase tracking-wider" style={{ color: SECONDARY }}>
              {freqLabel}
            </span>
          </div>
          <p className="text-[14px] truncate" style={{ color: SECONDARY }}>
            Vers « {ad.goalName} »
          </p>
        </div>

        <IOSSwitch 
          checked={ad.isActive} 
          onChange={(val) => onToggle(ad.id, val)} 
          label="Activer" 
        />

        {!isLast && <span className="absolute bottom-0 left-[58px] right-0 h-[0.5px] bg-black/[0.12]" />}
      </motion.div>

      <button 
        onClick={() => onDelete(ad.id)}
        className="absolute right-0 top-0 bottom-0 w-[70px] bg-red-500 text-white flex items-center justify-center"
      >
        <Trash2 size={22} />
      </button>
    </div>
  );
}

function AddAutoDepositDialog({ isOpen, onClose, goals, currency, onAdd }: { 
  isOpen: boolean, 
  onClose: () => void, 
  goals: any[],
  currency: string,
  onAdd: any
}) {
  const [selectedGoalId, setSelectedGoalId] = useState(goals[0]?.id || '');
  const [amount, setAmount] = useState('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedGoalId || !amount || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await onAdd(selectedGoalId, Number(amount), frequency);
      onClose();
    } catch {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="p-0 border-none bg-white max-w-none w-screen h-dvh flex flex-col rounded-none overflow-hidden [&>button]:hidden z-[200]">
        <form onSubmit={handleSubmit} className="flex-1 flex flex-col pt-[calc(env(safe-area-inset-top)+1rem)] px-6 pb-[calc(env(safe-area-inset-bottom)+1.5rem)]">
          <div className="flex justify-between items-center mb-8">
            <div className="space-y-0.5">
              <h2 className="text-2xl font-[1000] tracking-tighter text-neutral-900">Programmer</h2>
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-300">Épargne automatique</p>
            </div>
            <DialogClose asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 bg-neutral-50 active:scale-90">
                <X size={16} className="text-neutral-400" />
              </Button>
            </DialogClose>
          </div>

          <div className="space-y-7 flex-1 overflow-y-auto hide-scrollbar">
            <div className="space-y-3">
              <label className="text-[11px] font-black uppercase tracking-widest text-neutral-400 ml-1">Coffre de destination</label>
              <div className="grid grid-cols-1 gap-2">
                {goals.map((goal) => (
                  <button 
                    key={goal.id} 
                    type="button" 
                    onClick={() => setSelectedGoalId(goal.id)}
                    className={cn(
                      "flex items-center gap-3 p-4 rounded-2xl border transition-all text-left",
                      selectedGoalId === goal.id ? "bg-primary/5 border-primary" : "bg-neutral-50 border-transparent"
                    )}
                  >
                    <div className={cn(
                      "h-8 w-8 rounded-lg flex items-center justify-center transition-colors",
                      selectedGoalId === goal.id ? "bg-primary text-white" : "bg-neutral-200 text-neutral-400"
                    )}>
                      <Target size={16} />
                    </div>
                    <span className={cn("text-[15px] font-bold", selectedGoalId === goal.id ? "text-primary" : "text-neutral-600")}>
                      {goal.name}
                    </span>
                    {selectedGoalId === goal.id && <Check size={18} className="ml-auto text-primary" />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[11px] font-black uppercase tracking-widest text-neutral-400 ml-1">Montant récurrent</label>
              <div className="relative">
                <Input 
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={amount}
                  onChange={e => setAmount(e.target.value.replace(/\D/g, ''))}
                  required
                  className="h-16 text-3xl font-[1000] tracking-tighter bg-neutral-50 border-none rounded-[24px] px-6 tabular-nums"
                />
                <div className="absolute right-6 top-1/2 -translate-y-1/2 text-sm font-black text-neutral-300 uppercase">{currency}</div>
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-[11px] font-black uppercase tracking-widest text-neutral-400 ml-1">Fréquence</label>
              <div className="grid grid-cols-3 gap-2">
                {(['daily', 'weekly', 'monthly'] as const).map((f) => (
                  <button 
                    key={f} 
                    type="button" 
                    onClick={() => setFrequency(f)}
                    className={cn(
                      "py-3 rounded-xl border font-bold text-[13px] transition-all",
                      frequency === f ? "bg-primary text-white border-primary shadow-lg shadow-primary/20" : "bg-neutral-50 border-transparent text-neutral-400"
                    )}
                  >
                    {f === 'daily' ? 'Jour' : f === 'weekly' ? 'Semaine' : 'Mois'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-6">
            <Button 
              type="submit" 
              disabled={isSubmitting || !selectedGoalId || !amount}
              className="w-full h-16 rounded-[24px] text-[13px] font-black uppercase tracking-[0.2em] shadow-2xl shadow-primary/20 bg-primary text-white active:scale-95 transition-transform"
            >
              {isSubmitting ? 'Activation...' : 'Activer le programme'} <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
