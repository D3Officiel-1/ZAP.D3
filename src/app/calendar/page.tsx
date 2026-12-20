'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ChevronLeft, 
  ChevronRight, 
  Target, 
  ArrowUpRight, 
  ArrowDownRight, 
  Calendar as CalendarIcon,
  Search,
  Bell
} from 'lucide-react';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameDay, 
  addMonths, 
  subMonths,
  isToday,
  startOfToday
} from 'date-fns';
import { fr } from 'date-fns/locale';
import { useSavingsGoals } from '@/lib/savings-store';
import { cn } from '@/lib/utils';
import { NavigationDock } from '@/components/NavigationDock';

const SF_FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", Inter, system-ui, sans-serif';
const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

export default function FinancialCalendarPage() {
  const router = useRouter();
  const { transactions, goals, currency, isLoaded } = useSavingsGoals();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(startOfToday());

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Ajustement pour que la semaine commence le Lundi (1)
  const prefixDaysCount = (monthStart.getDay() + 6) % 7;
  const prefixDays = Array.from({ length: prefixDaysCount });

  const dayEvents = useMemo(() => {
    const map = new Map<string, any[]>();
    transactions.forEach(t => {
      const key = format(t.timestamp, 'yyyy-MM-dd');
      const list = map.get(key) || [];
      list.push({ type: 'transaction', data: t });
      map.set(key, list);
    });
    goals.forEach(g => {
      if (g.targetDate) {
        const key = format(g.targetDate, 'yyyy-MM-dd');
        const list = map.get(key) || [];
        list.push({ type: 'deadline', data: g });
        map.set(key, list);
      }
    });
    return map;
  }, [transactions, goals]);

  const selectedEvents = useMemo(() => {
    const key = format(selectedDate, 'yyyy-MM-dd');
    return dayEvents.get(key) || [];
  }, [selectedDate, dayEvents]);

  if (!isLoaded) return null;

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  return (
    <div className="min-h-screen bg-[#F2F2F7] text-[#1C1C1E] antialiased pb-40" style={{ fontFamily: SF_FONT }}>
      <header className="fixed inset-x-0 top-0 z-40 bg-[#F2F2F7]/80 backdrop-blur-2xl border-b border-black/[0.05] pt-safe">
        <div className="mx-auto flex h-12 max-w-xl items-center justify-between px-4">
          <button onClick={() => router.back()} className="text-primary font-semibold flex items-center">
            <ChevronLeft size={22} className="-ml-1" /> Retour
          </button>
          <h1 className="text-[17px] font-bold">Calendrier</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-4 pt-[calc(env(safe-area-inset-top)+64px)] space-y-6">
        
        {/* CALENDAR VIEW */}
        <section className="bg-white rounded-[32px] p-6 shadow-apple border border-neutral-100 overflow-hidden">
          <div className="flex items-center justify-between mb-8">
             <h2 className="text-xl font-[1000] tracking-tight capitalize">{format(currentDate, 'MMMM yyyy', { locale: fr })}</h2>
             <div className="flex gap-1">
                <button onClick={prevMonth} className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 active:scale-90 transition-all"><ChevronLeft size={18} /></button>
                <button onClick={nextMonth} className="h-8 w-8 rounded-full bg-neutral-100 flex items-center justify-center text-neutral-400 active:scale-90 transition-all"><ChevronRight size={18} /></button>
             </div>
          </div>

          <div className="grid grid-cols-7 gap-y-4 mb-2">
            {DAYS.map(d => (
              <div key={d} className="text-center text-[11px] font-black uppercase text-neutral-300 tracking-widest">{d}</div>
            ))}
            {prefixDays.map((_, i) => <div key={`pre-${i}`} />)}
            {days.map((date, i) => {
              const key = format(date, 'yyyy-MM-dd');
              const events = dayEvents.get(key) || [];
              const isSel = isSameDay(date, selectedDate);
              const isTod = isToday(date);
              
              return (
                <button 
                  key={i} 
                  onClick={() => setSelectedDate(date)}
                  className="relative flex flex-col items-center group"
                >
                   <div className={cn(
                     "h-10 w-10 rounded-full flex items-center justify-center text-[15px] font-bold transition-all",
                     isSel ? "bg-primary text-white shadow-lg" : isTod ? "bg-primary/10 text-primary" : "text-neutral-900 group-active:bg-neutral-50"
                   )}>
                     {format(date, 'd')}
                   </div>
                   <div className="absolute bottom-0 flex gap-0.5 mt-1">
                      {events.filter(e => e.type === 'transaction').length > 0 && <div className="h-1 w-1 rounded-full bg-emerald-500" />}
                      {events.filter(e => e.type === 'deadline').length > 0 && <div className="h-1 w-1 rounded-full bg-rose-500" />}
                   </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* EVENTS LIST */}
        <section className="space-y-3">
           <div className="flex items-center gap-2 px-1">
              <CalendarIcon size={16} className="text-primary" />
              <h3 className="text-[13px] font-black uppercase tracking-widest text-neutral-400">Événements du {format(selectedDate, 'd MMMM', { locale: fr })}</h3>
           </div>

           <div className="space-y-3">
              {selectedEvents.length === 0 ? (
                <div className="bg-white rounded-[28px] p-8 text-center border border-neutral-100/50 opacity-40">
                   <p className="text-sm font-bold uppercase tracking-widest">Rien à signaler</p>
                </div>
              ) : (
                selectedEvents.map((ev, i) => (
                  <div key={i} className="bg-white rounded-[28px] p-4 flex items-center gap-4 shadow-apple border border-neutral-100/50">
                     <div className={cn(
                       "h-11 w-11 rounded-2xl flex items-center justify-center text-white",
                       ev.type === 'deadline' ? "bg-rose-500" : (ev.data.amount > 0 ? "bg-emerald-500" : "bg-primary")
                     )}>
                        {ev.type === 'deadline' ? <Target size={20} /> : (ev.data.amount > 0 ? <ArrowUpRight size={20} /> : <ArrowDownRight size={20} />)}
                     </div>
                     <div className="flex-1 min-w-0">
                        <p className="text-[15px] font-bold truncate">
                          {ev.type === 'deadline' ? `Échéance : ${ev.data.name}` : ev.data.goalName}
                        </p>
                        <p className="text-[11px] font-black text-neutral-300 uppercase mt-0.5 tracking-wider">
                           {ev.type === 'deadline' ? 'Objectif de capital' : (ev.data.type === 'auto' ? 'Automatique' : 'Manuel')}
                        </p>
                     </div>
                     <div className="text-right">
                        <p className={cn("text-[15px] font-black tabular-nums", ev.type === 'deadline' ? "text-neutral-900" : (ev.data.amount > 0 ? "text-emerald-500" : "text-neutral-900"))}>
                           {ev.type === 'deadline' ? Math.round(ev.data.targetAmount).toLocaleString() : Math.round(Math.abs(ev.data.amount)).toLocaleString()}
                        </p>
                        <span className="text-[10px] font-bold text-neutral-300 uppercase">{currency}</span>
                     </div>
                  </div>
                ))
              )}
           </div>
        </section>

      </main>
      <NavigationDock />
    </div>
  );
}
