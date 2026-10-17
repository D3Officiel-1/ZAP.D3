'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PiggyBank, 
  Wallet, 
  ChevronRight, 
  Trash2,
  TrendingUp,
  Target,
  ArrowUpRight,
  ArrowDownLeft,
  Calendar,
  User,
  Bell,
  ShieldCheck,
  ChevronLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useSavingsGoals, SavingsGoal, Transaction } from '@/lib/savings-store';
import { useToast } from '@/hooks/use-toast';
import { NavigationDock } from '@/components/NavigationDock';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export default function IPhone12SavingsApp() {
  const { 
    goals, 
    transactions,
    addGoal, 
    updateAmount, 
    deleteGoal, 
    totalSaved, 
    totalTarget, 
    isLoaded 
  } = useSavingsGoals();
  
  const [activeTab, setActiveTab] = useState('home');
  const [greeting, setGreeting] = useState('Bonjour');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Bonjour');
    else if (hour < 18) setGreeting('Bon après-midi');
    else setGreeting('Bonsoir');
  }, []);

  if (!isLoaded) return null;

  return (
    <div className="flex flex-col min-h-screen text-neutral-900 portrait:pb-28 landscape:pr-28 safe-area-all bg-background selection:bg-orange-100 overflow-x-hidden">
      
      {/* Background Animé */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden opacity-40">
        <div className="absolute top-[-5%] right-[-5%] w-[50%] h-[50%] bg-orange-500/10 blur-[80px] rounded-full animate-float" />
        <div className="absolute bottom-[-5%] left-[-5%] w-[40%] h-[40%] bg-orange-400/10 blur-[70px] rounded-full animate-float" style={{ animationDelay: '2s' }} />
      </div>

      {/* Header Centralisé */}
      <header className="px-5 pt-8 pb-4">
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-between items-center"
        >
          <div className="space-y-0.5">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-orange-500/70">
              {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}
            </p>
            <h1 className="text-2xl font-[1000] tracking-tighter leading-none">
              {activeTab === 'home' ? `${greeting}.` : 
               activeTab === 'history' ? 'Archives.' : 
               activeTab === 'stats' ? 'Analyses.' : 'Réglages.'}
            </h1>
          </div>
          
          <div className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center border border-neutral-200">
             <User className="h-4 w-4 text-neutral-500" />
          </div>
        </motion.div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-5 pb-4 overflow-y-auto hide-scrollbar">
        <AnimatePresence mode="wait">
          {activeTab === 'home' && (
            <HomeView 
              goals={goals} 
              totalSaved={totalSaved} 
              totalTarget={totalTarget} 
              updateAmount={updateAmount} 
              deleteGoal={deleteGoal} 
            />
          )}
          {activeTab === 'history' && (
            <HistoryView transactions={transactions} />
          )}
          {activeTab === 'stats' && (
            <StatsView goals={goals} totalSaved={totalSaved} totalTarget={totalTarget} />
          )}
          {activeTab === 'settings' && (
            <SettingsView />
          )}
        </AnimatePresence>
      </main>

      {/* Navigation Dock */}
      <NavigationDock 
        activeTab={activeTab} 
        onTabChange={setActiveTab} 
        onAddGoal={addGoal}
      />
    </div>
  );
}

// --- VUES ---

function HomeView({ goals, totalSaved, totalTarget, updateAmount, deleteGoal }: any) {
  const overallProgress = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return (
    <motion.div 
      key="home"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="space-y-5"
    >
      <div className="orange-gradient rounded-[28px] p-5 text-white shadow-xl relative border border-white/20">
        <div className="relative z-10 flex justify-between items-start mb-4">
          <div className="space-y-0.5">
            <p className="text-[8px] font-black uppercase tracking-[0.2em] text-white/60">Épargne Totale</p>
            <div className="flex items-baseline gap-1.5">
              <h2 className="text-3xl font-[1000] tracking-tighter tabular-nums leading-none">
                {totalSaved.toLocaleString()}
              </h2>
              <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">FCFA</span>
            </div>
          </div>
          <div className="h-8 w-8 ios-glass rounded-lg flex items-center justify-center border-white/30 shadow-lg">
            <Wallet className="h-4 w-4 text-white" />
          </div>
        </div>
        <div className="relative z-10 ios-glass rounded-xl p-3 border-white/20">
          <div className="flex justify-between items-end mb-1.5">
            <span className="text-[11px] font-black tracking-tight">{Math.round(overallProgress)}% de l'objectif</span>
          </div>
          <div className="relative h-1.5 w-full bg-white/15 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, overallProgress)}%` }}
              className="h-full bg-white rounded-full"
            />
          </div>
        </div>
      </div>

      <section className="space-y-2.5">
        {goals.length === 0 ? (
          <div className="py-10 text-center ios-glass rounded-[28px] border border-dashed border-neutral-200">
            <PiggyBank className="h-6 w-6 text-neutral-200 mx-auto mb-2" />
            <p className="text-[10px] font-bold text-neutral-400">Aucun projet actif</p>
          </div>
        ) : (
          goals.map((goal: SavingsGoal) => (
            <GoalCompactCard 
              key={goal.id} 
              goal={goal} 
              onUpdate={updateAmount}
              onDelete={deleteGoal}
            />
          ))
        )}
      </section>
    </motion.div>
  );
}

function HistoryView({ transactions }: { transactions: Transaction[] }) {
  return (
    <motion.div 
      key="history"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="space-y-3"
    >
      {transactions.length === 0 ? (
        <div className="py-20 text-center text-neutral-400">
          <Calendar className="h-8 w-8 mx-auto mb-2 opacity-20" />
          <p className="text-xs font-bold">Aucune transaction récente</p>
        </div>
      ) : (
        transactions.map((t) => (
          <div key={t.id} className="ios-glass p-4 rounded-2xl flex items-center justify-between border-white/60">
            <div className="flex items-center gap-3">
              <div className={`h-8 w-8 rounded-full flex items-center justify-center ${t.amount > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                {t.amount > 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownLeft className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-xs font-black tracking-tight leading-none">{t.goalName}</p>
                <p className="text-[8px] text-neutral-400 font-bold uppercase mt-1">
                  {new Date(t.timestamp).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
            <p className={`text-sm font-[1000] tracking-tighter ${t.amount > 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
              {t.amount > 0 ? '+' : ''}{t.amount.toLocaleString()} F
            </p>
          </div>
        ))
      )}
    </motion.div>
  );
}

function StatsView({ goals, totalSaved, totalTarget }: any) {
  const data = goals.map((g: any) => ({
    name: g.name.length > 8 ? g.name.substring(0, 8) + '..' : g.name,
    amount: g.currentAmount,
    color: '#FF9500'
  }));

  return (
    <motion.div 
      key="stats"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="space-y-4"
    >
      <Card variant="glass" className="p-4 border-none shadow-none">
        <CardHeader className="p-0 mb-4">
          <CardTitle className="text-sm font-black tracking-tight">Répartition</CardTitle>
          <CardDescription className="text-[10px]">Tes économies par projet</CardDescription>
        </CardHeader>
        <div className="h-48 w-full mt-2">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 8, fontWeight: 800 }} />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="ios-glass-strong p-2 rounded-xl border-none shadow-xl">
                        <p className="text-[10px] font-black">{payload[0].value.toLocaleString()} F</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                {data.map((entry: any, index: number) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
         <div className="ios-glass p-4 rounded-2xl border-white/60">
            <p className="text-[8px] font-black text-neutral-400 uppercase tracking-widest mb-1">Cible Moyenne</p>
            <p className="text-sm font-[1000] tracking-tighter">
              {goals.length > 0 ? Math.round(totalTarget / goals.length).toLocaleString() : 0} F
            </p>
         </div>
         <div className="ios-glass p-4 rounded-2xl border-white/60">
            <p className="text-[8px] font-black text-neutral-400 uppercase tracking-widest mb-1">Taux Global</p>
            <p className="text-sm font-[1000] tracking-tighter text-orange-500">
              {totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0}%
            </p>
         </div>
      </div>
    </motion.div>
  );
}

function SettingsView() {
  return (
    <motion.div 
      key="settings"
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className="space-y-6"
    >
      <div className="space-y-2">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 px-1">Général</p>
        <div className="ios-glass rounded-2xl divide-y divide-neutral-100 border-white/60 overflow-hidden">
          <SettingsItem icon={Bell} label="Notifications" value="Activées" />
          <SettingsItem icon={ShieldCheck} label="Sécurité" value="Face ID" />
          <SettingsItem icon={Calendar} label="Rappels" value="Mensuels" />
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-[9px] font-black uppercase tracking-[0.2em] text-neutral-400 px-1">Support</p>
        <div className="ios-glass rounded-2xl divide-y divide-neutral-100 border-white/60 overflow-hidden">
          <SettingsItem icon={ChevronRight} label="Centre d'aide" />
          <SettingsItem icon={ChevronRight} label="À propos" />
        </div>
      </div>
      
      <p className="text-center text-[8px] font-bold text-neutral-300 uppercase tracking-widest py-4">
        Version 2.4.0 • Made for iPhone 12
      </p>
    </motion.div>
  );
}

function SettingsItem({ icon: Icon, label, value }: any) {
  return (
    <div className="flex items-center justify-between px-4 py-3.5 active:bg-neutral-50 transition-colors">
      <div className="flex items-center gap-3">
        <div className="h-7 w-7 rounded-lg bg-neutral-50 flex items-center justify-center">
          <Icon className="h-3.5 w-3.5 text-neutral-400" />
        </div>
        <span className="text-xs font-bold tracking-tight">{label}</span>
      </div>
      {value ? (
        <span className="text-[10px] font-black text-orange-500 bg-orange-50 px-2 py-1 rounded-md">{value}</span>
      ) : (
        <ChevronRight className="h-3 w-3 text-neutral-200" />
      )}
    </div>
  );
}

// --- SOUS-COMPOSANTS EXISTANTS MODIFIÉS ---

function GoalCompactCard({ 
  goal, 
  onUpdate, 
  onDelete 
}: { 
  goal: SavingsGoal; 
  onUpdate: (id: string, amt: number) => void;
  onDelete: (id: string) => void;
}) {
  const [updateVal, setUpdateVal] = useState('');
  const progress = (goal.currentAmount / goal.targetAmount) * 100;
  const { toast } = useToast();

  return (
    <motion.div
      layout
      className="ios-glass rounded-2xl p-4 border-white/60 shadow-sm relative overflow-hidden group active:bg-orange-500/[0.02] transition-colors"
    >
      <div className="flex justify-between items-center mb-3">
        <div className="flex gap-2.5 items-center">
          <div className="h-8 w-8 rounded-lg bg-orange-500/5 flex items-center justify-center border border-orange-500/10">
            <Target className="h-4 w-4 text-orange-500" />
          </div>
          <div>
            <h4 className="font-black text-sm tracking-tight leading-none">{goal.name}</h4>
            <span className="text-[7px] font-black uppercase tracking-widest text-neutral-400">
              {goal.category}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-md font-[1000] tracking-tighter leading-none">
            {goal.currentAmount.toLocaleString()} <span className="text-[9px] font-medium opacity-30">F</span>
          </p>
        </div>
      </div>

      <div className="space-y-3">
        <div className="relative h-1 w-full bg-neutral-100/50 rounded-full overflow-hidden">
           <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, progress)}%` }}
            className="h-full bg-orange-500 rounded-full"
           />
        </div>

        <div className="flex justify-between items-center">
          <div className="flex gap-1.5">
            {[5000, 10000].map(amt => (
              <button 
                key={amt}
                onClick={() => {
                  onUpdate(goal.id, amt);
                  toast({ title: `+${amt.toLocaleString()} F` });
                }}
                className="h-6 px-2.5 rounded-lg bg-orange-500/10 text-orange-600 text-[8px] font-black active:scale-95 transition-transform"
              >
                +{amt/1000}k
              </button>
            ))}
          </div>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="icon" variant="ghost" className="h-6 w-6 rounded-lg ios-glass border-neutral-100">
                <ChevronRight className="h-3 w-3 text-neutral-400" />
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-[32px] p-6 max-w-[85vw] border-none shadow-2xl">
              <DialogHeader className="mb-4">
                 <DialogTitle className="text-lg font-[1000] tracking-tighter flex items-center gap-2">
                    <div className="h-6 w-6 rounded-full bg-orange-500/10 flex items-center justify-center">
                       <Target className="h-3 w-3 text-orange-500" />
                    </div>
                    {goal.name}
                 </DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-2">
                <Input 
                  type="number" 
                  placeholder="Montant (FCFA)" 
                  value={updateVal}
                  onChange={e => setUpdateVal(e.target.value)}
                  className="rounded-xl h-12 px-4 text-md font-bold bg-neutral-50/50 border-none shadow-none focus-visible:ring-orange-500/20"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    className="rounded-xl font-black h-12 shadow-lg shadow-orange-500/20"
                    onClick={() => {
                      onUpdate(goal.id, parseFloat(updateVal));
                      setUpdateVal('');
                    }}
                  >
                    Verser
                  </Button>
                  <Button 
                    variant="outline"
                    className="rounded-xl font-black h-12 bg-neutral-50/50 border-none"
                    onClick={() => {
                      onUpdate(goal.id, -parseFloat(updateVal));
                      setUpdateVal('');
                    }}
                  >
                    Retirer
                  </Button>
                </div>
                <Button 
                  variant="ghost" 
                  className="w-full text-rose-500 font-black h-10 rounded-xl mt-2 hover:bg-rose-50"
                  onClick={() => onDelete(goal.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 mr-2" /> Supprimer ce projet
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </motion.div>
  );
}
