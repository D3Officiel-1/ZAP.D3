'use client';

import React, { useLayoutEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  History,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  LayoutGrid,
  Search,
  ArrowLeftRight,
  User,
  ChevronDown,
  CreditCard
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { AddGoalDialog } from '@/components/AddGoalDialog';

export default function DashboardPage() {
  const { totalSaved, transactions, currency, isLoaded, addGoal } = useSavingsGoals();
  const [searchQuery, setSearchQuery] = useState('');
  const router = useRouter();

  // Effet d'immersion identique à la page Welcome
  useLayoutEffect(() => {
    const originalBodyBg = document.body.style.backgroundColor;
    const originalHtmlBg = document.documentElement.style.backgroundColor;
    
    // On force le bleu pour que la status bar et le notch soient immergés
    document.body.style.backgroundColor = '#168FFF';
    document.documentElement.style.backgroundColor = '#168FFF';
    
    return () => {
      document.body.style.backgroundColor = originalBodyBg;
      document.documentElement.style.backgroundColor = originalHtmlBg;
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
    <div className="relative min-h-dvh w-full bg-[#F8FAFC] font-sans flex flex-col text-neutral-900 pb-32 overflow-y-auto ios-scroll">
      
      {/* HEADER SECTION (BLUE) - IMMERSIF */}
      <header className="bg-primary pt-[calc(env(safe-area-inset-top)+1.5rem)] pb-14 px-6 rounded-b-[48px] shadow-2xl shadow-primary/20 relative overflow-hidden shrink-0">
        <div className="absolute top-[-20%] right-[-10%] w-[300px] h-[300px] bg-white/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-1.5">
          <p className="text-white/60 text-[11px] font-black uppercase tracking-[0.2em]">Votre Solde Global</p>
          <h1 className="text-white text-5xl font-[1000] tracking-tighter tabular-nums">
            {Math.round(totalSaved).toLocaleString()}<span className="text-2xl ml-1 opacity-40">{currency}</span>
          </h1>
        </div>

        {/* QUICK ACTIONS BAR */}
        <div className="mt-10 bg-white/10 backdrop-blur-2xl border border-white/10 rounded-[32px] p-2 flex items-center justify-between">
          <button onClick={() => router.push('/projects')} className="flex-1 flex flex-col items-center gap-2 py-3 active:scale-90 transition-transform">
            <div className="h-11 w-11 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10">
              <ArrowUpRight size={20} />
            </div>
            <span className="text-white text-[10px] font-black uppercase tracking-widest">Verser</span>
          </button>
          
          <button onClick={() => router.push('/projects')} className="flex-1 flex flex-col items-center gap-2 py-3 active:scale-90 transition-transform">
            <div className="h-11 w-11 rounded-full bg-white/15 flex items-center justify-center text-white border border-white/10">
              <ArrowDownRight size={20} />
            </div>
            <span className="text-white text-[10px] font-black uppercase tracking-widest">Retirer</span>
          </button>

          <button className="flex-1 flex flex-col items-center gap-2 py-3 active:scale-90 transition-transform">
            <div className="h-11 w-11 rounded-full bg-accent flex items-center justify-center text-neutral-900 shadow-xl shadow-accent/30">
              <ArrowLeftRight size={20} strokeWidth={2.5} />
            </div>
            <span className="text-white text-[10px] font-black uppercase tracking-widest">Transfert</span>
          </button>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="px-6 -mt-7 relative z-20 space-y-8">
        
        {/* SEARCH BAR */}
        <div className="bg-white rounded-[28px] shadow-xl shadow-black/5 p-1.5 flex items-center gap-3 border border-neutral-100/50 backdrop-blur-md">
          <div className="h-11 w-11 flex items-center justify-center text-neutral-300">
            <Search size={20} />
          </div>
          <input 
            type="text"
            placeholder="Rechercher un mouvement..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="flex-1 bg-transparent border-none outline-none text-[15px] font-bold placeholder:text-neutral-200 text-neutral-900"
          />
        </div>

        {/* TRANSACTIONS SECTION */}
        <section className="space-y-5">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-black uppercase tracking-[0.15em] text-neutral-400">Derniers Mouvements</h2>
            <button className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-primary bg-primary/5 px-4 py-2 rounded-full active:scale-95 transition-all">
              Ce mois <ChevronDown size={14} strokeWidth={2.5} />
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
                  className="bg-white p-4 rounded-[30px] border border-neutral-100 shadow-sm flex items-center justify-between active:scale-[0.97] transition-all cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "h-12 w-12 rounded-[18px] flex items-center justify-center text-[15px] font-black uppercase shrink-0",
                      t.amount > 0 ? "bg-emerald-50 text-emerald-500" : "bg-neutral-50 text-neutral-300"
                    )}>
                      {t.goalName.charAt(0)}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[14px] font-black tracking-tight text-neutral-900 truncate max-w-[150px]">
                        {t.goalName}
                      </p>
                      <p className="text-[10px] font-bold text-neutral-300 uppercase tracking-widest">
                        {t.amount > 0 ? 'Dépôt' : 'Retrait'} • {format(t.timestamp, 'dd MMM', { locale: fr })}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className={cn(
                      "text-[16px] font-[1000] tabular-nums tracking-tighter leading-none",
                      t.amount > 0 ? "text-emerald-500" : "text-neutral-900"
                    )}>
                      {t.amount > 0 ? '+' : ''}{Math.round(t.amount).toLocaleString()}
                    </p>
                    <p className="text-[8px] font-black text-neutral-200 uppercase tracking-[0.2em] mt-1.5">
                      {currency}
                    </p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-24 text-center flex flex-col items-center gap-4">
                <div className="h-20 w-20 rounded-[30px] bg-neutral-50 flex items-center justify-center text-neutral-100">
                  <History size={32} />
                </div>
                <p className="text-[11px] font-black text-neutral-200 uppercase tracking-[0.3em]">Aucun historique</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* BOTTOM NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-0 right-0 z-[100] bg-white/90 backdrop-blur-2xl border-t border-neutral-100 pt-4 pb-[calc(env(safe-area-inset-bottom)+0.8rem)] px-8">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button className="flex flex-col items-center gap-1.5 text-primary">
            <LayoutGrid size={24} strokeWidth={2.5} />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">Accueil</span>
          </button>
          
          <button onClick={() => router.push('/stats')} className="flex flex-col items-center gap-1.5 text-neutral-300 active:text-primary transition-all">
            <PieChart size={24} strokeWidth={2} />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">Analyses</span>
          </button>

          {/* FLOATING ACTION BUTTON */}
          <div className="-mt-14">
            <AddGoalDialog onAddGoal={addGoal} variant="minimal" />
          </div>

          <button onClick={() => router.push('/history')} className="flex flex-col items-center gap-1.5 text-neutral-300 active:text-primary transition-all">
            <CreditCard size={24} strokeWidth={2} />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">Archives</span>
          </button>

          <button onClick={() => router.push('/settings')} className="flex flex-col items-center gap-1.5 text-neutral-300 active:text-primary transition-all">
            <User size={24} strokeWidth={2} />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">Profil</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
