'use client';

import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  Trophy,
  Star,
  Zap,
  Flame,
  ShieldCheck,
  Medal,
  ChevronRight,
  Lock,
  Target,
  Calendar,
  Check,
  Plus,
} from 'lucide-react';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  IOS_FONT,
  haptic,
  NavBar,
  LargeTitle,
  SegmentedControl,
  EmptyState,
  useScrolled,
} from '@/components/ios-ui';
import { NavigationDock } from '@/components/NavigationDock';

/* =========================================================
   DÉFIS & BADGES — iOS 27
   ========================================================= */

const BADGES = [
  { id: 'first_deposit', name: 'Éclaireur', icon: Zap, color: '#FFCC00', desc: 'Premier versement effectué' },
  { id: 'week_streak', name: 'Régularité', icon: Flame, color: '#FF9500', desc: '7 jours de versement consécutifs' },
  { id: 'goal_reached', name: 'Vainqueur', icon: Trophy, color: '#8E8E93', desc: 'Premier objectif atteint' },
  { id: 'privacy_pro', name: 'Gardien', icon: ShieldCheck, color: '#5856D6', desc: 'Utilisation du mode discret' },
];

const AVAILABLE_CHALLENGES = [
  { id: '30days', name: 'Marathon 30 jours', icon: Calendar, target: 30, xp: 500, desc: 'Épargnez chaque jour pendant un mois.' },
  { id: 'noWithdraw', name: 'Forteresse', icon: Lock, target: 30, xp: 1000, desc: 'Aucun retrait pendant 30 jours.' },
  { id: '100days', name: 'Cent jours', icon: Flame, target: 100, xp: 2000, desc: 'Un versement par jour pendant 100 jours.' },
  { id: '52weeks', name: 'Élite annuel', icon: Target, target: 52, xp: 2000, desc: 'Un versement par semaine pendant un an.' },
  { id: '365days', name: 'Année parfaite', icon: Trophy, target: 365, xp: 10000, desc: 'Un versement par jour pendant un an.' },
] as const;

const TAB_OPTIONS = [
  { value: 'defis', label: 'Défis' },
  { value: 'badges', label: 'Badges & XP' },
] as const;

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');
const challengeInfo = (type: string) => AVAILABLE_CHALLENGES.find((c) => c.id === type);

export default function ChallengesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const scrolled = useScrolled();
  const { userStats, challenges, startChallenge, isLoaded } = useSavingsGoals();
  const [tab, setTab] = useState<'defis' | 'badges'>('defis');
  const [startingId, setStartingId] = useState<string | null>(null);

  /* Niveau = floor(sqrt(xp / 100)) + 1  →  seuil du niveau N = (N - 1)² × 100 */
  const level = useMemo(() => {
    const { level: lvl, xp } = userStats;
    const floor = Math.pow(lvl - 1, 2) * 100;
    const ceil = Math.pow(lvl, 2) * 100;
    return {
      pct: Math.max(0, Math.min(100, ((xp - floor) / Math.max(1, ceil - floor)) * 100)),
      toNext: Math.max(0, ceil - xp),
    };
  }, [userStats]);

  const active = challenges.filter((c) => !c.isCompleted);
  const completed = challenges.filter((c) => c.isCompleted);
  const available = AVAILABLE_CHALLENGES.filter((ac) => !challenges.some((c) => c.type === ac.id && !c.isCompleted));

  if (!isLoaded) return null;

  const handleStart = async (id: string) => {
    haptic('medium');
    setStartingId(id);
    try {
      await startChallenge(id as any);
      toast({ title: 'Défi lancé', description: 'Bonne chance !' });
    } catch {
      toast({ variant: 'destructive', title: 'Impossible de lancer le défi' });
    } finally {
      setStartingId(null);
    }
  };

  return (
    <div
      className="pb-tabbar relative min-h-[100dvh] w-full bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar title="Défis" backLabel="Profil" onBack={() => router.back()} scrolled={scrolled} />

      <main className="stagger mx-auto w-full max-w-[640px] space-y-6 px-4 pt-[calc(env(safe-area-inset-top,0px)+60px)]">
        <LargeTitle subtitle="Elite Academy">Défis</LargeTitle>

        {/* ---------- NIVEAU ---------- */}
        <section className="hero-card">
          <div className="relative z-10 space-y-4">
            <div className="flex items-center gap-4">
              <span className="flex h-16 w-16 items-center justify-center rounded-[20px] bg-white/20 text-[30px] font-bold tabular-nums">
                {userStats.level}
              </span>
              <div>
                <p className="text-[13px] text-white/70">Niveau Elite</p>
                <p className="text-[22px] font-bold leading-tight tracking-[-0.018em]">
                  Rang {userStats.level}
                </p>
                <p className="text-[13px] tabular-nums text-white/70">{fmt(userStats.xp)} XP au total</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/20">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${level.pct}%` }}
                  transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full rounded-full bg-accent"
                />
              </div>
              <p className="text-[12px] text-white/70">
                Encore {fmt(level.toNext)} XP pour le niveau {userStats.level + 1}
              </p>
            </div>
          </div>
        </section>

        {/* ---------- CHIFFRES ---------- */}
        <section className="card-apple grid grid-cols-3 py-4">
          {[
            { label: 'Série', value: `${userStats.streak} j`, icon: Flame, color: '#FF9500', fill: true },
            { label: 'Badges', value: `${userStats.badges.length}/${BADGES.length}`, icon: Medal, color: '#168FFF', fill: false },
            { label: 'Défis finis', value: String(completed.length), icon: Star, color: '#FFCC00', fill: true },
          ].map(({ label, value, icon: Icon, color, fill }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <Icon size={20} style={{ color }} fill={fill ? 'currentColor' : 'none'} />
              <span className="text-[17px] font-semibold tabular-nums tracking-[-0.01em]">{value}</span>
              <span className="text-[12px] text-muted-foreground">{label}</span>
            </div>
          ))}
        </section>

        <SegmentedControl label="Section" options={TAB_OPTIONS} value={tab} onChange={setTab} />

        {/* ---------- DÉFIS ---------- */}
        {tab === 'defis' && (
          <div className="space-y-6">
            {active.length > 0 && (
              <Section title="En cours">
                {active.map((c, i) => {
                  const info = challengeInfo(c.type);
                  const Icon = info?.icon ?? Trophy;
                  const pct = c.target > 0 ? Math.min(100, (c.progress / c.target) * 100) : 0;
                  return (
                    <Row key={c.id} isLast={i === active.length - 1}>
                      <IconTile icon={Icon} color="#168FFF" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="truncate text-[17px] leading-tight tracking-[-0.01em]">
                            {info?.name ?? c.type}
                          </p>
                          <p className="text-[15px] font-semibold tabular-nums">
                            {c.progress}/{c.target}
                          </p>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--fill)]">
                          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </Row>
                  );
                })}
              </Section>
            )}

            {available.length > 0 && (
              <Section title="Nouveaux défis">
                {available.map((ac, i) => (
                  <Row
                    key={ac.id}
                    isLast={i === available.length - 1}
                    onClick={() => handleStart(ac.id)}
                    disabled={startingId !== null}
                  >
                    <IconTile icon={ac.icon} color="#34C759" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[17px] leading-tight tracking-[-0.01em]">{ac.name}</p>
                      <p className="text-[13px] leading-snug text-muted-foreground">{ac.desc}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-0.5">
                      <span className="text-[13px] font-semibold text-[#34C759]">+{fmt(ac.xp)} XP</span>
                      {startingId === ac.id ? (
                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                      ) : (
                        <Plus size={16} strokeWidth={2.6} className="text-primary" />
                      )}
                    </div>
                  </Row>
                ))}
              </Section>
            )}

            {completed.length > 0 && (
              <Section title="Terminés">
                {completed.map((c, i) => {
                  const info = challengeInfo(c.type);
                  return (
                    <Row key={c.id} isLast={i === completed.length - 1}>
                      <span className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-[#34C759] text-white">
                        <Check size={18} strokeWidth={3} />
                      </span>
                      <p className="flex-1 truncate text-[17px] tracking-[-0.01em]">{info?.name ?? c.type}</p>
                      <span className="text-[13px] font-semibold text-[#34C759]">+{fmt(c.rewardXp)} XP</span>
                    </Row>
                  );
                })}
              </Section>
            )}

            {active.length === 0 && available.length === 0 && completed.length === 0 && (
              <div className="card-apple">
                <EmptyState icon={Trophy} title="Aucun défi" description="Lancez votre premier défi d'épargne." />
              </div>
            )}
          </div>
        )}

        {/* ---------- BADGES ---------- */}
        {tab === 'badges' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-3">
              {BADGES.map((b) => {
                const locked = !userStats.badges.includes(b.id);
                const Icon = b.icon;
                return (
                  <div
                    key={b.id}
                    className={cn(
                      'card-apple flex flex-col items-center gap-3 px-4 py-5 text-center transition-opacity',
                      locked && 'opacity-50'
                    )}
                  >
                    <span
                      className="relative flex h-14 w-14 items-center justify-center rounded-[18px]"
                      style={{ backgroundColor: locked ? 'var(--fill)' : `${b.color}26` }}
                    >
                      <Icon size={28} style={{ color: locked ? '#8E8E93' : b.color }} />
                      {locked && <Lock size={11} className="absolute bottom-1.5 right-1.5 text-muted-foreground" />}
                    </span>
                    <div>
                      <p className="text-[15px] font-semibold tracking-[-0.01em]">{b.name}</p>
                      <p className="mt-0.5 text-[12px] leading-snug text-muted-foreground">{b.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <section className="card-apple space-y-3 p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-accent text-accent-foreground">
                  <Star size={16} fill="currentColor" />
                </span>
                <h3 className="text-[17px] font-semibold tracking-[-0.01em]">Comment gagner de l'XP</h3>
              </div>
              <p className="text-[14px] leading-relaxed text-muted-foreground">
                Chaque versement rapporte 1 XP par tranche de 100 FCFA, plus un bonus de 5 XP multiplié par votre
                série de jours consécutifs. Terminer un défi offre une récompense supplémentaire.
              </p>
            </section>
          </div>
        )}
      </main>

      <NavigationDock />
    </div>
  );
}

/* =========================================================
   COMPOSANTS
   ========================================================= */

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="px-4 text-[13px] uppercase tracking-[0.02em] text-muted-foreground">{title}</h2>
      <div className="card-apple">{children}</div>
    </section>
  );
}

function IconTile({
  icon: Icon,
  color,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  color: string;
}) {
  return (
    <span
      className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] text-white"
      style={{ backgroundColor: color }}
    >
      <Icon size={18} strokeWidth={2.2} />
    </span>
  );
}

function Row({
  children,
  isLast,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  isLast: boolean;
  onClick?: () => void;
  disabled?: boolean;
}) {
  const className = 'relative flex w-full items-center gap-3 px-4 py-3 text-left';
  const separator = !isLast && (
    <span aria-hidden className="absolute bottom-0 left-[62px] right-0 h-[0.5px] bg-[var(--separator)]" />
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} disabled={disabled} className={cn(className, 'row-press disabled:opacity-60')}>
        {children}
        <ChevronRight size={15} strokeWidth={2.6} className="hidden" />
        {separator}
      </button>
    );
  }
  return (
    <div className={className}>
      {children}
      {separator}
    </div>
  );
}