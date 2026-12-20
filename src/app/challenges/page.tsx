
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Zap, Flame, ShieldCheck, Medal, ChevronRight, Lock, Target, Calendar } from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavBar, LargeTitle, Group, useScrolled, IOS_FONT, SECONDARY, haptic } from '@/components/ios-ui';
import { Progress } from '@/components/ui/progress';
import { NavigationDock } from '@/components/NavigationDock';

const BADGES = [
  { id: 'first_deposit', name: 'Éclaireur', icon: Zap, color: '#FFD700', desc: 'Premier versement effectué' },
  { id: 'week_streak', name: 'Régularité', icon: Flame, color: '#FF4500', desc: '7 jours de versement consécutifs' },
  { id: 'goal_reached', name: 'Vainqueur', icon: Trophy, color: '#C0C0C0', desc: 'Premier objectif atteint' },
  { id: 'privacy_pro', name: 'Gardien', icon: ShieldCheck, color: '#4169E1', desc: 'Utilisation du mode discret' },
];

const AVAILABLE_CHALLENGES = [
  { id: '30days', name: 'Marathon 30 Jours', icon: Calendar, target: 30, xp: 500, desc: 'Épargnez chaque jour pendant un mois.' },
  { id: 'noWithdraw', name: 'Forteresse', icon: Lock, target: 30, xp: 1000, desc: 'Aucun retrait pendant 30 jours.' },
  { id: '52weeks', name: 'Elite Annuel', icon: Target, target: 52, xp: 2000, desc: 'Un versement par semaine pendant un an.' },
];

export default function ChallengesPage() {
  const { userStats, challenges, startChallenge, isLoaded } = useSavingsGoals();
  const scrolled = useScrolled();
  const [activeTab, setActiveTab] = useState<'defis' | 'academie'>('defis');

  if (!isLoaded) return null;

  const currentLevelProgress = ((userStats.xp % 100) / 100) * 100;

  return (
    <div className="relative min-h-screen w-full bg-[#F2F2F7] pb-40 text-[#1C1C1E] antialiased ios-scroll" style={{ fontFamily: IOS_FONT }}>
      <NavBar title="Elite Academy" scrolled={scrolled} />
      
      <main className="mx-auto w-full max-w-[640px] px-4 pt-[calc(env(safe-area-inset-top)+44px)] space-y-8">
        
        {/* PROGRESSION LEVEL */}
        <section className="bg-white rounded-[32px] p-6 shadow-apple border border-neutral-100/50 mt-4 overflow-hidden relative">
          <div className="absolute top-0 right-0 -mr-8 -mt-8 h-32 w-32 bg-primary/5 rounded-full blur-3xl" />
          <div className="flex items-center gap-4 relative z-10">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg">
               <span className="text-2xl font-black">{userStats.level}</span>
            </div>
            <div className="flex-1">
              <p className="text-[11px] font-black uppercase tracking-widest text-primary">Niveau Elite</p>
              <h2 className="text-xl font-bold tracking-tight">Membre de rang {userStats.level}</h2>
              <div className="mt-2 space-y-1.5">
                 <Progress value={currentLevelProgress} className="h-1.5" />
                 <p className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest">
                    {userStats.xp} XP au total · Suivant au niveau {userStats.level + 1}
                 </p>
              </div>
            </div>
          </div>
        </section>

        {/* STREAK COUNTER */}
        <section className="grid grid-cols-2 gap-3">
          <div className="bg-white rounded-[24px] p-5 shadow-apple flex items-center gap-4">
             <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-500">
                <Flame size={22} fill="currentColor" />
             </div>
             <div>
                <p className="text-[20px] font-black leading-none">{userStats.streak}</p>
                <p className="text-[10px] font-bold uppercase text-neutral-400 tracking-wider">Jours de suite</p>
             </div>
          </div>
          <div className="bg-white rounded-[24px] p-5 shadow-apple flex items-center gap-4">
             <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-primary">
                <Medal size={22} />
             </div>
             <div>
                <p className="text-[20px] font-black leading-none">{userStats.badges.length}</p>
                <p className="text-[10px] font-bold uppercase text-neutral-400 tracking-wider">Badges acquis</p>
             </div>
          </div>
        </section>

        {/* TABS */}
        <div className="flex bg-neutral-200/50 p-1 rounded-2xl mx-1">
          <button 
            onClick={() => { haptic('selection'); setActiveTab('defis'); }}
            className={cn("flex-1 py-2.5 rounded-xl text-[13px] font-black uppercase tracking-widest transition-all", activeTab === 'defis' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400")}
          >
            Défis Actifs
          </button>
          <button 
            onClick={() => { haptic('selection'); setActiveTab('academie'); }}
            className={cn("flex-1 py-2.5 rounded-xl text-[13px] font-black uppercase tracking-widest transition-all", activeTab === 'academie' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400")}
          >
            Badges & XP
          </button>
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'defis' ? (
            <motion.div key="tab-defis" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              {challenges.length > 0 && (
                <div className="space-y-3">
                   <h3 className="px-1 text-[13px] font-black uppercase tracking-widest text-neutral-400">En cours</h3>
                   <div className="grid gap-3">
                      {challenges.map(c => (
                        <div key={c.id} className="bg-white rounded-[28px] p-5 shadow-apple border border-neutral-100/50">
                           <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-2xl bg-neutral-50 flex items-center justify-center text-neutral-900">
                                 {AVAILABLE_CHALLENGES.find(ac => ac.id === c.type)?.icon && React.createElement(AVAILABLE_CHALLENGES.find(ac => ac.id === c.type)!.icon, { size: 24 })}
                              </div>
                              <div className="flex-1">
                                 <h4 className="font-bold">{AVAILABLE_CHALLENGES.find(ac => ac.id === c.type)?.name}</h4>
                                 <p className="text-[11px] text-neutral-400">Progression : {c.progress} / {c.target}</p>
                                 <Progress value={(c.progress / c.target) * 100} className="mt-2 h-1.5" />
                              </div>
                           </div>
                        </div>
                      ))}
                   </div>
                </div>
              )}

              <div className="space-y-3">
                 <h3 className="px-1 text-[13px] font-black uppercase tracking-widest text-neutral-400">Nouveaux Défis</h3>
                 <div className="grid gap-3">
                    {AVAILABLE_CHALLENGES.filter(ac => !challenges.find(c => c.type === ac.id)).map(ac => (
                      <button 
                        key={ac.id} 
                        onClick={() => { haptic('medium'); startChallenge(ac.id as any); }}
                        className="bg-white rounded-[28px] p-5 shadow-apple border border-neutral-100/50 flex items-center gap-4 text-left active:scale-[0.98] transition-all"
                      >
                         <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                            <ac.icon size={24} />
                         </div>
                         <div className="flex-1">
                            <h4 className="font-bold">{ac.name}</h4>
                            <p className="text-[11px] text-neutral-400 leading-tight">{ac.desc}</p>
                         </div>
                         <div className="text-right">
                            <p className="text-[11px] font-black text-emerald-500">+{ac.xp} XP</p>
                            <ChevronRight size={16} className="text-neutral-200 mt-1" />
                         </div>
                      </button>
                    ))}
                 </div>
              </div>
            </motion.div>
          ) : (
            <motion.div key="tab-badges" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
              <div className="grid grid-cols-2 gap-3">
                {BADGES.map(b => {
                  const isLocked = !userStats.badges.includes(b.id);
                  return (
                    <div key={b.id} className={cn("bg-white rounded-[28px] p-5 shadow-apple border border-neutral-100/50 flex flex-col items-center text-center gap-3", isLocked && "opacity-40 grayscale")}>
                       <div className="h-16 w-16 rounded-3xl bg-neutral-50 flex items-center justify-center relative">
                          <b.icon size={32} style={{ color: isLocked ? '#C7C7CC' : b.color }} />
                          {isLocked && <Lock size={12} className="absolute bottom-2 right-2 text-neutral-400" />}
                       </div>
                       <div>
                          <h4 className="font-bold text-[15px]">{b.name}</h4>
                          <p className="text-[10px] text-neutral-400 uppercase tracking-widest mt-0.5">{b.desc}</p>
                       </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-[#1C1C1E] rounded-[32px] p-6 text-white overflow-hidden relative">
                 <div className="absolute top-0 right-0 h-40 w-40 bg-accent/10 rounded-full blur-3xl" />
                 <h3 className="text-lg font-black uppercase tracking-tighter flex items-center gap-2">
                    <Star size={20} className="text-accent" fill="currentColor" /> Guide Elite Academy
                 </h3>
                 <p className="mt-3 text-[13px] text-white/50 leading-relaxed">
                    Accumulez de l'XP à chaque versement. Gagnez 1 XP par tranche de 100 FCFA versés. Maintenez une série de jours consécutifs pour multiplier vos gains. Atteindre le niveau 10 débloque le statut de "Vénérable Elite".
                 </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      <NavigationDock />
    </div>
  );
}

    