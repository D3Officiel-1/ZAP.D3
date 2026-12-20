'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  ArrowLeftRight,
  CalendarClock,
  CalendarCheck,
} from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  isSameMonth,
  addMonths,
  subMonths,
  isToday,
  startOfToday,
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals, type Transaction, type SavingsGoal, type AutoDeposit } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';
import { IOS_FONT, haptic, NavBar, EmptyState, useScrolled } from '@/components/ios-ui';

/* =========================================================
   CALENDRIER FINANCIER — iOS 27
   Versements, retraits, échéances et versements programmés.
   ========================================================= */

const DAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

type CalEvent =
  | { kind: 'transaction'; id: string; data: Transaction }
  | { kind: 'deadline'; id: string; data: SavingsGoal }
  | { kind: 'scheduled'; id: string; data: AutoDeposit };

const DOT = {
  deposit: '#34C759',
  withdraw: '#FF9500',
  deadline: '#FF3B30',
  scheduled: '#168FFF',
} as const;

const fmt = (n: number) => Math.round(n).toLocaleString('fr-FR');

const dotOf = (ev: CalEvent): keyof typeof DOT =>
  ev.kind === 'deadline'
    ? 'deadline'
    : ev.kind === 'scheduled'
    ? 'scheduled'
    : ev.data.amount < 0
    ? 'withdraw'
    : 'deposit';

export default function FinancialCalendarPage() {
  const router = useRouter();
  const scrolled = useScrolled();
  const { transactions, goals, autoDeposits, currency, isLoaded } = useSavingsGoals();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(startOfToday());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // La semaine commence le lundi
  const prefixDaysCount = (monthStart.getDay() + 6) % 7;

  const dayEvents = useMemo(() => {
    const map = new Map<string, CalEvent[]>();
    const push = (key: string, ev: CalEvent) => {
      const list = map.get(key) || [];
      list.push(ev);
      map.set(key, list);
    };

    transactions.forEach((t) =>
      push(format(t.timestamp, 'yyyy-MM-dd'), { kind: 'transaction', id: t.id, data: t })
    );
    goals.forEach((g) => {
      if (g.targetDate) {
        push(format(g.targetDate, 'yyyy-MM-dd'), { kind: 'deadline', id: `deadline-${g.id}`, data: g });
      }
    });
    autoDeposits.forEach((ad) => {
      if (ad.isActive) {
        push(format(ad.nextRun, 'yyyy-MM-dd'), { kind: 'scheduled', id: `auto-${ad.id}`, data: ad });
      }
    });
    return map;
  }, [transactions, goals, autoDeposits]);

  const selectedEvents = useMemo(
    () => dayEvents.get(format(selectedDate, 'yyyy-MM-dd')) || [],
    [selectedDate, dayEvents]
  );

  /* Résumé du mois affiché */
  const monthSummary = useMemo(() => {
    let deposits = 0;
    let withdrawals = 0;
    transactions.forEach((t) => {
      if (!isSameMonth(new Date(t.timestamp), currentDate) || t.type === 'transfer') return;
      if (t.amount > 0) deposits += t.amount;
      else withdrawals += Math.abs(t.amount);
    });
    return { deposits, withdrawals };
  }, [transactions, currentDate]);

  if (!isLoaded) return null;

  const goToMonth = (date: Date) => {
    haptic('selection');
    setCurrentDate(date);
  };

  const goToday = () => {
    haptic('light');
    setCurrentDate(new Date());
    setSelectedDate(startOfToday());
  };

  const selectedLabel = format(selectedDate, 'EEEE d MMMM', { locale: fr });

  return (
    <div
      className="pb-tabbar min-h-[100dvh] bg-background text-foreground"
      style={{ fontFamily: IOS_FONT }}
    >
      <NavBar
        title="Calendrier"
        backLabel="Retour"
        onBack={() => router.back()}
        scrolled={scrolled}
        rightItem={
          <button
            type="button"
            onClick={goToday}
            className="text-[17px] font-medium text-primary transition-opacity active:opacity-40"
          >
            Aujourd’hui
          </button>
        }
      />

      <main className="stagger mx-auto w-full max-w-xl space-y-6 px-4 pt-[calc(env(safe-area-inset-top,0px)+64px)]">
        {/* ---------- MOIS ---------- */}
        <section className="card-apple p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[22px] font-bold capitalize tracking-[-0.018em]">
              {format(currentDate, 'MMMM yyyy', { locale: fr })}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Mois précédent"
                onClick={() => goToMonth(subMonths(currentDate, 1))}
                className="press flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fill)] text-primary"
              >
                <ChevronLeft size={18} strokeWidth={2.4} />
              </button>
              <button
                type="button"
                aria-label="Mois suivant"
                onClick={() => goToMonth(addMonths(currentDate, 1))}
                className="press flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fill)] text-primary"
              >
                <ChevronRight size={18} strokeWidth={2.4} />
              </button>
            </div>
          </div>

          <div className="mt-3 flex gap-5 text-[13px]">
            <p className="text-muted-foreground">
              Versé{' '}
              <span className="font-semibold tabular-nums text-[#34C759]">
                +{fmt(monthSummary.deposits)}
              </span>
            </p>
            <p className="text-muted-foreground">
              Retiré{' '}
              <span className="font-semibold tabular-nums text-foreground">
                {monthSummary.withdrawals > 0 ? '−' : ''}
                {fmt(monthSummary.withdrawals)}
              </span>{' '}
              {currency}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-y-2">
            {DAYS.map((d, i) => (
              <div key={i} className="pb-1 text-center text-[12px] font-medium text-muted-foreground">
                {d}
              </div>
            ))}

            {Array.from({ length: prefixDaysCount }).map((_, i) => (
              <div key={`pre-${i}`} />
            ))}

            {days.map((date) => {
              const key = format(date, 'yyyy-MM-dd');
              const kinds = Array.from(new Set((dayEvents.get(key) || []).map(dotOf)));
              const isSel = isSameDay(date, selectedDate);
              const isTod = isToday(date);

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    haptic('selection');
                    setSelectedDate(date);
                  }}
                  aria-pressed={isSel}
                  aria-label={format(date, 'EEEE d MMMM', { locale: fr })}
                  className="flex flex-col items-center gap-0.5 py-0.5"
                >
                  <span
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full text-[17px] tabular-nums transition-colors duration-200',
                      isSel
                        ? 'bg-primary font-semibold text-primary-foreground'
                        : isTod
                        ? 'font-semibold text-primary'
                        : 'text-foreground active:bg-[var(--fill)]'
                    )}
                  >
                    {format(date, 'd')}
                  </span>
                  <span className="flex h-1 gap-[3px]">
                    {kinds.slice(0, 3).map((k) => (
                      <span key={k} className="h-1 w-1 rounded-full" style={{ backgroundColor: DOT[k] }} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Légende */}
          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-[var(--separator)] pt-3 text-[12px] text-muted-foreground">
            {[
              ['Versement', DOT.deposit],
              ['Retrait', DOT.withdraw],
              ['Échéance', DOT.deadline],
              ['Programmé', DOT.scheduled],
            ].map(([label, color]) => (
              <span key={label} className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                {label}
              </span>
            ))}
          </div>
        </section>

        {/* ---------- ÉVÉNEMENTS DU JOUR ---------- */}
        <section className="space-y-2">
          <h3 className="px-1 text-[22px] font-bold capitalize tracking-[-0.018em]">{selectedLabel}</h3>

          <div className="card-apple">
            {selectedEvents.length === 0 ? (
              <EmptyState
                icon={CalendarCheck}
                title="Rien à signaler"
                description="Aucun mouvement ni échéance ce jour-là."
              />
            ) : (
              selectedEvents.map((ev, i, arr) => {
                const isDeadline = ev.kind === 'deadline';
                const isScheduled = ev.kind === 'scheduled';
                const tx = ev.kind === 'transaction' ? ev.data : null;
                const isTransfer = tx?.type === 'transfer';
                const isPos = tx ? tx.amount > 0 : false;

                const bg = isDeadline
                  ? DOT.deadline
                  : isScheduled
                  ? DOT.scheduled
                  : isTransfer
                  ? '#168FFF'
                  : isPos
                  ? DOT.deposit
                  : DOT.withdraw;

                const title = isDeadline
                  ? `Échéance : ${(ev.data as SavingsGoal).name}`
                  : isScheduled
                  ? (ev.data as AutoDeposit).goalName
                  : (ev.data as Transaction).goalName;

                const subtitle = isDeadline
                  ? 'Objectif de capital'
                  : isScheduled
                  ? 'Versement programmé'
                  : isTransfer
                  ? 'Transfert'
                  : tx?.type === 'auto'
                  ? 'Automatique'
                  : isPos
                  ? 'Versement'
                  : 'Retrait';

                const amount = isDeadline
                  ? (ev.data as SavingsGoal).targetAmount
                  : isScheduled
                  ? (ev.data as AutoDeposit).amount
                  : Math.abs((ev.data as Transaction).amount);

                return (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => {
                      haptic('light');
                      if (isDeadline) router.push(`/goal/${(ev.data as SavingsGoal).id}`);
                      else if (isScheduled) router.push('/settings/auto-deposits');
                      else router.push(`/goal/${(ev.data as Transaction).goalId}`);
                    }}
                    className="row-press relative flex w-full items-center gap-3 px-4 py-3 text-left"
                  >
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] text-white"
                      style={{ backgroundColor: bg }}
                    >
                      {isDeadline ? (
                        <Target size={16} strokeWidth={2.2} />
                      ) : isScheduled ? (
                        <CalendarClock size={16} strokeWidth={2.2} />
                      ) : isTransfer ? (
                        <ArrowLeftRight size={16} strokeWidth={2.2} />
                      ) : isPos ? (
                        <ArrowUpRight size={16} strokeWidth={2.2} />
                      ) : (
                        <ArrowDownRight size={16} strokeWidth={2.2} />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[17px] leading-tight tracking-[-0.01em]">
                        {title}
                      </span>
                      <span className="block text-[13px] text-muted-foreground">{subtitle}</span>
                    </span>

                    <span className="text-right">
                      <span
                        className={cn(
                          'block text-[17px] font-semibold tabular-nums tracking-[-0.01em]',
                          isPos && !isTransfer && 'text-[#34C759]'
                        )}
                      >
                        {fmt(amount)}
                      </span>
                      <span className="block text-[12px] text-muted-foreground">{currency}</span>
                    </span>

                    {i < arr.length - 1 && (
                      <span
                        aria-hidden
                        className="absolute bottom-0 left-[60px] right-0 h-[0.5px] bg-[var(--separator)]"
                      />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </section>
      </main>

      <NavigationDock />
    </div>
  );
}