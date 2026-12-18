'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings,
  History,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  LayoutGrid,
  Plus,
  Search,
  ArrowLeftRight,
  Wallet,
  CreditCard,
  User,
  ChevronDown
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Input } from '@/components/ui/input';
import { AddGoalDialog } from '@/components/AddGoalDialog';

export default function DashboardPage() {
  const { totalSaved, transactions, currency, isLoaded, addGoal } = useSavingsGoals();
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    document.body.style.backgroundColor = '#F8FAFC';
    return () => {
      document.body.style.backgroundColor = '#ffffff';
    };
  }, []);

  const filteredTransactions = useMemo(() => {
    if (!searchQuery) return transactions.slice(0, 15);
    return transactions.filter(t => 
      t.goalName.toLowerCase().includes(searchQuery.toLowerCase())
    ).slice(0, 15);
  }, [transactions, searchQuery]);

  if (!isLoaded) return null;

  return (
    <div className="relative min-h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 pb-32">
      
      {/* HEADER SECTION (BLUE) */}
      <header className="bg-primary pt-[calc(env(safe-area-inset-top)+1rem)] pb-12 px-6 rounded-b-[40px] shadow-2xl shadow-primary/20 relative overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-2">
          <p className="text-white/70 text-[13px] font-medium">Votre Solde</p>
          <h1 className="text-white text-5xl font-[1000] tracking-tighter tabular-nums">
            {Math.round(totalSaved).toLocaleString()}<span className="text-2xl ml-1 opacity-60">{currency}</span>
          </h1>
        </div>

        {/* QUICK ACTIONS BAR */}
        <div className="mt-10 bg-white/15 backdrop-blur-xl border border-white/10 rounded-[32px] p-2 flex items-center justify-between">
          <button onClick={() => router.push('/projects')} className="flex-1 flex flex-col items-center gap-2 py-3 active:scale-95 transition-transform">
            <div className="h-11 w-11 rounded-full bg-white/20 flex items-center justify-center text-white">
              <ArrowUpRight size={20} />
            </div>
            <span className="text-white text-[11px] font-bold">Verser</span>
          </button>
          
          <button onClick={() => router.push('/projects')} className="flex-1 flex flex-col items-center gap-2 py-3 active:scale-95 transition-transform">
            <div className="h-11 w-11 rounded-full bg-white/20 flex items-center justify-center text-white">
              <ArrowDownRight size={20} />
            </div>
            <span className="text-white text-[11px] font-bold">Retirer</span>
          </button>

          <button className="flex-1 flex flex-col items-center gap-2 py-3 active:scale-95 transition-transform">
            <div className="h-11 w-11 rounded-full bg-accent flex items-center justify-center text-neutral-900 shadow-lg shadow-accent/20">
              <ArrowLeftRight size={20} strokeWidth={2.5} />
            </div>
            <span className="text-white text-[11px] font-bold">Transférer</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="px-6 -mt-6 relative z-20 space-y-8">
        
        {/* SEARCH BAR */}
        <div className="bg-white rounded-3xl shadow-xl shadow-black/5 p-2 flex items-center gap-3 border border-neutral-100">
          <div className="h-12 w-12 flex items-center justify-center text-neutral-300">
            <Search size={20} />
          </div>
          <input 
            type="text"
            placeholder="Rechercher 'Voyage'..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-[15px] font-medium placeholder:text-neutral-300"
          />
        </div>

        {/* TRANSACTIONS SECTION */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-neutral-900">Mouvements Récents</h2>
            <button className="flex items-center gap-1 text-[12px] font-bold text-neutral-400 bg-white px-3 py-1.5 rounded-full border border-neutral-100 shadow-sm active:bg-neutral-50 transition-colors">
              Ce mois <ChevronDown size={14} />
            </button>
          </div>

          <div className="space-y-3">
            {filteredTransactions.length > 0 ? (
              filteredTransactions.map((t) => (
                <motion.div 
                  key={t.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={() => router.push(`/goal/${t.goalId}`)}
                  className="bg-white p-4 rounded-[28px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-12 w-12 rounded-2xl flex items-center justify-center text-[15px] font-black uppercase shrink-0",
                      t.amount > 0 ? "bg-emerald-50 text-emerald-500" : "bg-neutral-100 text-neutral-400"
                    )}>
                      {t.goalName.charAt(0)}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[14px] font-bold text-neutral-900 truncate max-w-[150px]">
                        {t.goalName}
                      </p>
                      <p className="text-[11px] font-medium text-neutral-400">
                        {t.amount > 0 ? 'Dépôt' : 'Retrait'} • {format(t.timestamp, 'dd MMM', { locale: fr })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className={cn(
                      "text-[15px] font-[1000] tabular-nums tracking-tighter leading-none",
                      t.amount > 0 ? "text-emerald-500" : "text-neutral-900"
                    )}>
                      {t.amount > 0 ? '+' : ''}{Math.round(t.amount).toLocaleString()}
                    </p>
                    <p className="text-[9px] font-bold text-neutral-300 uppercase tracking-widest mt-1">
                      {t.amount > 0 ? 'Revenu' : 'Dépense'}
                    </p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-20 text-center flex flex-col items-center gap-3">
                <div className="h-16 w-16 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-300">
                  <History size={24} />
                </div>
                <p className="text-[13px] font-bold text-neutral-300 uppercase tracking-widest">Aucune donnée</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* BOTTOM NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 right-0 z-[100] bg-white/80 backdrop-blur-2xl border-t border-neutral-100 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.5rem)] px-6">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button className="flex flex-col items-center gap-1.5 text-primary">
            <LayoutGrid size={22} strokeWidth={2.5} />
            <span className="text-[9px] font-black uppercase tracking-widest">Home</span>
          </button>
          
          <button onClick={() => router.push('/stats')} className="flex flex-col items-center gap-1.5 text-neutral-300 active:text-primary transition-colors">
            <PieChart size={22} strokeWidth={2} />
            <span className="text-[9px] font-black uppercase tracking-widest">Stats</span>
          </button>

          {/* FLOATING ACTION BUTTON */}
          <div className="-mt-12">
            <AddGoalDialog onAddGoal={addGoal} variant="minimal" />
          </div>

          <button onClick={() => router.push('/history')} className="flex flex-col items-center gap-1.5 text-neutral-300 active:text-primary transition-colors">
            <CreditCard size={22} strokeWidth={2} />
            <span className="text-[9px] font-black uppercase tracking-widest">Cards</span>
          </button>

          <button onClick={() => router.push('/settings')} className="flex flex-col items-center gap-1.5 text-neutral-300 active:text-primary transition-colors">
            <User size={22} strokeWidth={2} />
            <span className="text-[9px] font-black uppercase tracking-widest">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
